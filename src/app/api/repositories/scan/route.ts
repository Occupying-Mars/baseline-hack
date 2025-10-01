import { NextRequest, NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";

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

    const octokit = new Octokit({ auth: accessToken });
    const [owner, repo] = fullName.split("/");

    // Check for package manager files
    const packageFiles = [
      { file: "package.json", manager: "npm" },
      { file: "requirements.txt", manager: "pip" },
      { file: "go.mod", manager: "go" },
      { file: "Cargo.toml", manager: "cargo" },
    ];

    let foundFiles: string[] = [];
    let hasChanges = false;

    for (const { file, manager } of packageFiles) {
      try {
        const { data } = await octokit.repos.getContent({
          owner,
          repo,
          path: file,
        });

        if ('content' in data) {
          foundFiles.push(file);
          // In a real implementation, you would:
          // 1. Compare with stored version
          // 2. Detect changes
          // 3. Trigger migration analysis
          hasChanges = true; // Simulated for now
        }
      } catch (error: any) {
        if (error.status !== 404) {
          console.error(`Error checking ${file}:`, error.message);
        }
      }
    }

    if (foundFiles.length === 0) {
      return NextResponse.json({
        success: false,
        message: "No package manager files found",
      });
    }

    // Update last checked timestamp
    await convex.mutation(api.repositories.update, {
      repoId: repositoryId as any,
      updates: {
        lastChecked: Date.now(),
      },
    });

    return NextResponse.json({
      success: true,
      filesFound: foundFiles,
      hasChanges,
      message: hasChanges 
        ? `Found ${foundFiles.join(", ")} - Ready for analysis!` 
        : `Scanned ${foundFiles.join(", ")} - No changes detected`,
    });
  } catch (error: any) {
    console.error("Error scanning repository:", error);
    return NextResponse.json(
      { error: error.message || "Failed to scan repository" },
      { status: 500 }
    );
  }
}

