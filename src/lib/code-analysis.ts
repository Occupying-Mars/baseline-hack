import OpenAI from "openai";
import { Octokit } from "@octokit/rest";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface CodeFile {
  path: string;
  content: string;
  sha: string;
}

export interface CodeChange {
  lineNumber: number;
  oldCode: string;
  newCode: string;
  reason: string;
  confidence: "high" | "medium" | "low";
}

export interface AffectedFile {
  filePath: string;
  isAffected: boolean;
  affectedLines: Array<{
    lineNumber: number;
    currentCode: string;
    issue: string;
    suggestedFix: string;
    confidence: "high" | "medium" | "low";
  }>;
  imports: string[];
  reasoning: string;
}

export interface BreakingChange {
  category: string;
  severity: string;
  oldPattern: string;
  newPattern: string;
  explanation: string;
  affectedAPIs: string[];
  migrationSteps: string[];
  codeExample?: {
    before: string;
    after: string;
  };
}

export class CodeAnalysisEngine {
  private octokit: Octokit;

  constructor(accessToken: string) {
    this.octokit = new Octokit({
      auth: accessToken,
    });
  }

  async fetchRepositoryFiles(
    owner: string,
    repo: string,
    ref: string = "main"
  ): Promise<CodeFile[]> {
    try {
      const { data: tree } = await this.octokit.git.getTree({
        owner,
        repo,
        tree_sha: ref,
        recursive: "true",
      });

      const codeExtensions = [".js", ".ts", ".tsx", ".jsx", ".py", ".go", ".rs", ".java", ".cs", ".php", ".html", ".css", ".vue", ".svelte"];
      
      const codeFiles = tree.tree
        ?.filter((item) => 
          item.type === "blob" && 
          codeExtensions.some(ext => item.path?.endsWith(ext)) &&
          !item.path?.includes("node_modules") &&
          !item.path?.includes(".git") &&
          !item.path?.includes("dist") &&
          !item.path?.includes("build")
        )
        .slice(0, 50) || []; // Limit to 50 files for performance

      const files: CodeFile[] = [];

      for (const file of codeFiles) {
        if (file.path && file.sha) {
          try {
            const { data: blob } = await this.octokit.git.getBlob({
              owner,
              repo,
              file_sha: file.sha,
            });

            files.push({
              path: file.path,
              content: Buffer.from(blob.content, blob.encoding as BufferEncoding).toString(),
              sha: file.sha,
            });
          } catch (error) {
            console.warn(`Failed to fetch file ${file.path}:`, error);
          }
        }
      }

      return files;
    } catch (error) {
      console.error("Failed to fetch repository files:", error);
      return [];
    }
  }

  async analyzeFileForBreakingChanges(
    file: CodeFile,
    breakingChange: BreakingChange
  ): Promise<AffectedFile> {
    // Quick string search for potential matches
    const hasPotentialMatch = breakingChange.affectedAPIs.some(api => 
      file.content.includes(api)
    );

    if (!hasPotentialMatch) {
      return {
        filePath: file.path,
        isAffected: false,
        affectedLines: [],
        imports: this.extractImports(file.content),
        reasoning: "No potential matches found for affected APIs"
      };
    }

    // Deep analysis with OpenAI gpt-5-nano (faster, structured outputs)
    const response = await openai.chat.completions.create({
      model: "gpt-5-nano",
      messages: [{
        role: "system",
        content: `You are a code analysis expert. Analyze if this file is affected by the breaking change.

Return JSON:
{
  "isAffected": boolean,
  "affectedLines": [
    {
      "lineNumber": number,
      "currentCode": "exact line of code",
      "issue": "why this is broken",
      "suggestedFix": "replacement code",
      "confidence": "high" | "medium" | "low"
    }
  ],
  "imports": ["list of imports from this package"],
  "reasoning": "explanation of analysis"
}`
      }, {
        role: "user",
        content: `File: ${file.path}

Breaking Change:
${JSON.stringify(breakingChange, null, 2)}

Code:
${file.content}

Analyze if this file is affected and suggest fixes.`
      }],
      response_format: { type: "json_object" }
    });

    const analysis = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      filePath: file.path,
      isAffected: analysis.isAffected || false,
      affectedLines: analysis.affectedLines || [],
      imports: analysis.imports || this.extractImports(file.content),
      reasoning: analysis.reasoning || "Analysis completed"
    };
  }

  async analyzeRepository(
    owner: string,
    repo: string,
    breakingChanges: BreakingChange[]
  ): Promise<{ affectedFiles: AffectedFile[]; confidenceScore: number }> {
    const files = await this.fetchRepositoryFiles(owner, repo);
    const allAffectedFiles: AffectedFile[] = [];
    
    for (const breakingChange of breakingChanges) {
      const affectedFiles = await Promise.all(
        files.map(file => this.analyzeFileForBreakingChanges(file, breakingChange))
      );
      
      const trulyAffected = affectedFiles.filter(f => f.isAffected);
      allAffectedFiles.push(...trulyAffected);
    }

    // Calculate confidence score based on affected files and breaking changes
    const confidenceScore = this.calculateConfidenceScore(allAffectedFiles, breakingChanges);

    return {
      affectedFiles: allAffectedFiles,
      confidenceScore
    };
  }

  private extractImports(content: string): string[] {
    const imports: string[] = [];
    
    // Extract various import patterns
    const importPatterns = [
      /import\s+.*?\s+from\s+['"]([^'"]+)['"]/g,
      /require\(['"]([^'"]+)['"]\)/g,
      /from\s+['"]([^'"]+)['"]/g,
    ];

    for (const pattern of importPatterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        imports.push(match[1]);
      }
    }

    return Array.from(new Set(imports)); // Remove duplicates
  }

  private calculateConfidenceScore(affectedFiles: AffectedFile[], breakingChanges: BreakingChange[]): number {
    if (affectedFiles.length === 0) return 100;
    
    const highConfidenceChanges = affectedFiles.filter(f => 
      f.affectedLines.some(line => line.confidence === "high")
    ).length;
    
    const mediumConfidenceChanges = affectedFiles.filter(f => 
      f.affectedLines.some(line => line.confidence === "medium")
    ).length;
    
    const lowConfidenceChanges = affectedFiles.filter(f => 
      f.affectedLines.some(line => line.confidence === "low")
    ).length;

    // Weighted confidence calculation
    const totalWeightedScore = (highConfidenceChanges * 0.9) + (mediumConfidenceChanges * 0.7) + (lowConfidenceChanges * 0.4);
    const totalChanges = affectedFiles.length;
    
    return Math.round((totalWeightedScore / totalChanges) * 100);
  }
}
