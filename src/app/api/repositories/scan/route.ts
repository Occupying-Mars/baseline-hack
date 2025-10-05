import { NextRequest, NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import { BaselineDetector } from "../../../../lib/baseline-detector";
import { IssueGenerator } from "../../../../lib/issue-generator";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const accessToken = request.headers.get("authorization")?.replace("Bearer ", "");
    
    if (!accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { repositoryId, fullName } = body;

    if (!repositoryId || !fullName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const [owner, repo] = fullName.split("/");

    // Initialize Baseline detector and issue generator
    const baselineDetector = new BaselineDetector(accessToken);
    const issueGenerator = new IssueGenerator(accessToken);

    // Scan repository for deprecated web features
    const scanResult = await baselineDetector.scanRepository(owner, repo, {
      fileExtensions: ['.js', '.ts', '.jsx', '.tsx', '.html', '.css', '.vue', '.svelte'],
      excludePatterns: ['node_modules', '.git', 'dist', 'build', '.next']
    });

    // Update repository scan status
    await convex.mutation(api.repositories.update, {
      repoId: repositoryId as any,
      updates: {
        lastChecked: Date.now(),
      },
    });

    // Create issue if deprecated features are found
    let issueResult = null;
    if (scanResult.deprecatedFeatures.length > 0) {
      try {
        issueResult = await issueGenerator.createDeprecatedFeaturesIssue(scanResult);
      } catch (error) {
        console.error("Error creating issue:", error);
      }
    }

    return NextResponse.json({
      success: true,
      hasDeprecatedFeatures: scanResult.deprecatedFeatures.length > 0,
      deprecatedFeaturesCount: scanResult.deprecatedFeatures.length,
      affectedFilesCount: scanResult.affectedFiles.length,
      confidenceScore: scanResult.confidenceScore,
      issueCreated: !!issueResult,
      issueUrl: issueResult?.issueUrl,
      message: scanResult.deprecatedFeatures.length > 0 
        ? `Found ${scanResult.deprecatedFeatures.length} deprecated web features. Issue ${issueResult ? 'created' : 'creation failed'}.`
        : "No deprecated web features detected. Repository is using modern web standards."
    });

  } catch (error: any) {
    console.error("Baseline scan error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to scan repository for deprecated web features" },
      { status: 500 }
    );
  }
}