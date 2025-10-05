import { Octokit } from "@octokit/rest";
import { CodeAnalysisEngine } from "./code-analysis";

export interface AffectedFile {
  path: string;
  url: string;
  issues: string[];
  lines: number[];
}

export interface DeprecatedFeature {
  name: string;
  description: string;
  deprecatedSince?: string;
  alternatives: string[];
  severity: "low" | "medium" | "high";
  mdnUrl?: string;
}

export interface BaselineScanContext {
  repository: {
    owner: string;
    repo: string;
    fullName: string;
  };
  deprecatedFeatures: DeprecatedFeature[];
  affectedFiles: AffectedFile[];
  confidenceScore: number;
  scanDate: string;
}

export class BaselineDetector {
  private octokit: Octokit;
  private codeAnalysis: CodeAnalysisEngine;

  constructor(accessToken: string) {
    this.octokit = new Octokit({
      auth: accessToken,
    });
    this.codeAnalysis = new CodeAnalysisEngine(accessToken);
  }

  async scanRepository(
    owner: string,
    repo: string,
    options: {
      fileExtensions?: string[];
      excludePatterns?: string[];
    } = {}
  ): Promise<BaselineScanContext> {
    const { fileExtensions = ['.js', '.ts', '.jsx', '.tsx', '.html', '.css'], excludePatterns = ['node_modules', '.git'] } = options;

    // Get repository files
    const files = await this.codeAnalysis.fetchRepositoryFiles(owner, repo);
    
    // Scan for deprecated web features
    const deprecatedFeatures = await this.detectDeprecatedFeatures(files, fileExtensions, excludePatterns);
    
    // Analyze affected files
    const affectedFiles = await this.analyzeAffectedFiles(owner, repo, deprecatedFeatures, files);

    return {
      repository: {
        owner,
        repo,
        fullName: `${owner}/${repo}`,
      },
      deprecatedFeatures,
      affectedFiles,
      confidenceScore: this.calculateConfidenceScore(deprecatedFeatures, affectedFiles),
      scanDate: new Date().toISOString(),
    };
  }

  private async detectDeprecatedFeatures(files: any[], fileExtensions?: string[], excludePatterns?: string[]): Promise<DeprecatedFeature[]> {
    const deprecatedFeatures: DeprecatedFeature[] = [];

    console.log('🔍 Baseline Detector: Starting feature detection');
    console.log('📁 Total files received:', files.length);
    console.log('📋 File extensions filter:', fileExtensions);
    console.log('🚫 Exclude patterns:', excludePatterns);

    // Filter files based on extensions and exclude patterns
    const filteredFiles = files.filter(file => {
      console.log('🔍 Checking file:', file.path, 'Type:', file.type);
      
      // Check file extension
      if (fileExtensions && fileExtensions.length > 0) {
        const hasValidExtension = fileExtensions.some(ext => file.path.endsWith(ext));
        if (!hasValidExtension) {
          console.log('❌ File excluded (wrong extension):', file.path);
          return false;
        }
      }
      
      // Check exclude patterns
      if (excludePatterns && excludePatterns.length > 0) {
        const shouldExclude = excludePatterns.some(pattern => file.path.includes(pattern));
        if (shouldExclude) {
          console.log('❌ File excluded (exclude pattern):', file.path);
          return false;
        }
      }
      
      console.log('✅ File included:', file.path);
      return true;
    });

    console.log('📊 Filtered files:', filteredFiles.length);

    // Common deprecated web features patterns
    const deprecatedPatterns = [
      {
        name: "document.write",
        pattern: /document\.write\s*\(/g,
        description: "document.write() is deprecated and should not be used in modern web applications",
        alternatives: ["DOM manipulation", "innerHTML", "textContent"],
        severity: "high" as const,
        mdnUrl: "https://developer.mozilla.org/en-US/docs/Web/API/Document/write"
      },
      {
        name: "eval()",
        pattern: /eval\s*\(/g,
        description: "eval() is dangerous and deprecated for security reasons",
        alternatives: ["JSON.parse()", "Function constructor", "Template literals"],
        severity: "high" as const,
        mdnUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval"
      },
      {
        name: "innerHTML with user input",
        pattern: /\.innerHTML\s*=\s*[^;]*\$\{/g,
        description: "Using innerHTML with template literals can lead to XSS vulnerabilities",
        alternatives: ["textContent", "createElement", "DocumentFragment"],
        severity: "high" as const,
        mdnUrl: "https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML"
      },
      {
        name: "Array.prototype.forEach with async/await",
        pattern: /forEach\s*\(\s*async/g,
        description: "forEach doesn't wait for async operations to complete",
        alternatives: ["for...of loop", "Promise.all()", "map() with Promise.all()"],
        severity: "medium" as const,
        mdnUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach"
      },
      {
        name: "var declarations",
        pattern: /\bvar\s+\w+/g,
        description: "var declarations are function-scoped and can lead to confusion",
        alternatives: ["const", "let"],
        severity: "low" as const,
        mdnUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var"
      },
      {
        name: "jQuery",
        pattern: /\$\(|jQuery\(/g,
        description: "jQuery is legacy and modern alternatives provide better performance",
        alternatives: ["Vanilla JavaScript", "Modern frameworks (React, Vue, Svelte)"],
        severity: "medium" as const,
        mdnUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript"
      },
      {
        name: "XMLHttpRequest",
        pattern: /XMLHttpRequest|new\s+XMLHttpRequest/g,
        description: "XMLHttpRequest is legacy, fetch API is the modern standard",
        alternatives: ["fetch()", "axios", "ky"],
        severity: "medium" as const,
        mdnUrl: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API"
      },
      {
        name: "CSS float layouts",
        pattern: /float\s*:\s*(left|right)/g,
        description: "CSS float for layout is deprecated, use Flexbox or Grid",
        alternatives: ["CSS Grid", "Flexbox", "CSS Container Queries"],
        severity: "low" as const,
        mdnUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Grid_Layout"
      }
    ];

    for (const file of filteredFiles) {
      console.log('🔍 Processing file:', file.path, 'Type:', file.type, 'Has content:', !!file.content, 'Has download_url:', !!file.download_url);
      
      let content: string;
      
      // Check if file has content directly (from CodeAnalysisEngine) or needs to be fetched
      if (file.content) {
        content = file.content;
        console.log('📄 Using direct content, length:', content.length, 'characters');
      } else if (file.type === 'file' && file.download_url) {
        try {
          console.log('📥 Fetching content from:', file.download_url);
          const response = await fetch(file.download_url);
          content = await response.text();
          console.log('📄 Fetched content length:', content.length, 'characters');
        } catch (error) {
          console.error(`❌ Error fetching file ${file.path}:`, error);
          continue;
        }
      } else {
        console.log('⏭️ Skipping file (no content or download_url):', file.path);
        continue;
      }
      
      try {
        for (const pattern of deprecatedPatterns) {
          const matches = content.match(pattern.pattern);
          if (matches) {
            console.log('🚨 Found deprecated feature:', pattern.name, 'in file:', file.path, 'Matches:', matches.length);
            
            // Check if this feature is already detected
            const existingFeature = deprecatedFeatures.find(f => f.name === pattern.name);
            if (!existingFeature) {
              deprecatedFeatures.push({
                name: pattern.name,
                description: pattern.description,
                alternatives: pattern.alternatives,
                severity: pattern.severity,
                mdnUrl: pattern.mdnUrl,
              });
              console.log('✅ Added new deprecated feature:', pattern.name);
            } else {
              console.log('ℹ️ Feature already detected:', pattern.name);
            }
          }
        }
      } catch (error) {
        console.error(`❌ Error processing file ${file.path}:`, error);
      }
    }

    console.log('📊 Total deprecated features found:', deprecatedFeatures.length);
    console.log('🎯 Features detected:', deprecatedFeatures.map(f => f.name));

    return deprecatedFeatures;
  }

  private async analyzeAffectedFiles(
    owner: string,
    repo: string,
    deprecatedFeatures: DeprecatedFeature[],
    files: any[]
  ): Promise<AffectedFile[]> {
    const affectedFiles: AffectedFile[] = [];

    for (const file of files) {
      if (file.type === 'file' && file.download_url) {
        try {
          const response = await fetch(file.download_url);
          const content = await response.text();

          const fileIssues: string[] = [];
          for (const feature of deprecatedFeatures) {
            // Re-check each feature for this specific file
            const patterns = this.getPatternsForFeature(feature.name);
            for (const pattern of patterns) {
              if (pattern.test(content)) {
                fileIssues.push(feature.name);
                break;
              }
            }
          }

          if (fileIssues.length > 0) {
            affectedFiles.push({
              path: file.path,
              url: file.html_url,
              issues: fileIssues,
              lines: this.getAffectedLines(content, fileIssues),
            });
          }
        } catch (error) {
          console.error(`Error analyzing file ${file.path}:`, error);
        }
      }
    }

    return affectedFiles;
  }

  private getPatternsForFeature(featureName: string): RegExp[] {
    const patterns: { [key: string]: RegExp[] } = {
      "document.write": [/document\.write\s*\(/g],
      "eval()": [/eval\s*\(/g],
      "innerHTML with user input": [/\.innerHTML\s*=\s*[^;]*\$\{/g],
      "Array.prototype.forEach with async/await": [/forEach\s*\(\s*async/g],
      "var declarations": [/\bvar\s+\w+/g],
      "jQuery": [/\$\(|jQuery\(/g],
      "XMLHttpRequest": [/XMLHttpRequest|new\s+XMLHttpRequest/g],
      "CSS float layouts": [/float\s*:\s*(left|right)/g],
    };

    return patterns[featureName] || [];
  }

  private getAffectedLines(content: string, issues: string[]): number[] {
    const lines = content.split('\n');
    const affectedLines: number[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const issue of issues) {
        const patterns = this.getPatternsForFeature(issue);
        for (const pattern of patterns) {
          if (pattern.test(line)) {
            affectedLines.push(i + 1); // 1-based line numbers
            break;
          }
        }
      }
    }

    return Array.from(new Set(affectedLines)); // Remove duplicates
  }

  private calculateConfidenceScore(
    deprecatedFeatures: DeprecatedFeature[],
    affectedFiles: AffectedFile[]
  ): number {
    if (deprecatedFeatures.length === 0) return 100;
    
    const severityWeights = { high: 3, medium: 2, low: 1 };
    const totalWeight = deprecatedFeatures.reduce(
      (sum, feature) => sum + severityWeights[feature.severity],
      0
    );

    // Base score starts at 100 and decreases based on severity and count
    const penalty = Math.min(totalWeight * 5, 80);
    return Math.max(100 - penalty, 20);
  }
}
