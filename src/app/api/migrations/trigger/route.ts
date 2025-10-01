import { NextRequest, NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import { DocumentationEngine } from "@/lib/documentation";
import { CodeAnalysisEngine } from "@/lib/code-analysis";
import { PRGenerator } from "@/lib/pr-generator";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const accessToken = request.headers.get("authorization")?.replace("Bearer ", "");
    
    if (!accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { repositoryId, fullName, packageName, oldVersion, newVersion } = body;

    if (!repositoryId || !fullName || !packageName || !oldVersion || !newVersion) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const [owner, repo] = fullName.split("/");
    const octokit = new Octokit({ auth: accessToken });

    console.log(`Starting migration: ${packageName} ${oldVersion} → ${newVersion}`);

    // Step 1: Find and scrape documentation
    console.log("Step 1: Finding documentation...");
    const docEngine = new DocumentationEngine();
    const docUrls = await docEngine.findDocumentationUrls(packageName, oldVersion, newVersion);
    console.log(`Found ${docUrls.length} documentation URLs`);

    const documentation = await Promise.all(
      docUrls.slice(0, 3).map(url => docEngine.scrapeDocumentation(url)) // Limit to 3 for speed
    );
    console.log("Documentation scraped successfully");

    // Step 2: Extract breaking changes
    console.log("Step 2: Extracting breaking changes...");
    const { breakingChanges, deprecations } = await docEngine.extractBreakingChanges(
      packageName,
      oldVersion,
      newVersion,
      documentation
    );
    console.log(`Found ${breakingChanges.length} breaking changes`);

    // Step 3: Analyze codebase
    console.log("Step 3: Analyzing codebase...");
    const codeAnalyzer = new CodeAnalysisEngine(accessToken);
    const { affectedFiles, confidenceScore } = await codeAnalyzer.analyzeRepository(
      owner,
      repo,
      breakingChanges
    );
    console.log(`Found ${affectedFiles.length} affected files`);

    // Step 4: Create migration PR
    console.log("Step 4: Creating pull request...");
    const prGenerator = new PRGenerator(accessToken);
    const { prNumber, prUrl, branchName } = await prGenerator.createMigrationPR(
      owner,
      repo,
      {
        packageName,
        oldVersion,
        newVersion,
        breakingChanges,
        affectedFiles,
        documentation,
        confidenceScore,
      }
    );

    console.log(`PR created: ${prUrl}`);

    // Step 5: Create migration record in database
    const migrationId = await convex.mutation(api.migrations.create, {
      userId: body.userId as any,
      repoId: repositoryId as any,
      packageName,
      oldVersion,
      newVersion,
      semverChange: determineSemverChange(oldVersion, newVersion),
      status: "analyzing",
    });

    // Step 6: Update with PR details
    await convex.mutation(api.migrations.update, {
      migrationId: migrationId as any,
      updates: {
        status: "pr_created",
        confidenceScore,
        affectedFilesCount: affectedFiles.length,
        breakingChangesCount: breakingChanges.length,
        prNumber,
        prUrl,
        updatedAt: Date.now(),
      },
    });

    return NextResponse.json({
      success: true,
      prUrl,
      prNumber,
      branchName,
      stats: {
        breakingChanges: breakingChanges.length,
        affectedFiles: affectedFiles.length,
        confidenceScore,
        documentation: documentation.length,
      },
    });
  } catch (error: any) {
    console.error("Migration error:", error);
    return NextResponse.json(
      { error: error.message || "Migration failed" },
      { status: 500 }
    );
  }
}

function determineSemverChange(oldVersion: string, newVersion: string): string {
  const oldParts = oldVersion.split('.').map(Number);
  const newParts = newVersion.split('.').map(Number);
  
  if (newParts[0] > oldParts[0]) return "major";
  if (newParts[1] > oldParts[1]) return "minor";
  return "patch";
}

