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
    const { repositoryId, fullName, webhookId } = body;

    if (!repositoryId || !fullName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const octokit = new Octokit({ auth: accessToken });
    const [owner, repo] = fullName.split("/");

    // Delete webhook if it exists
    if (webhookId) {
      try {
        await octokit.repos.deleteWebhook({
          owner,
          repo,
          hook_id: parseInt(webhookId),
        });
      } catch (error) {
        console.error("Error deleting webhook:", error);
        // Continue even if webhook deletion fails
      }
    }

    // Delete repository from Convex
    await convex.mutation(api.repositories.deleteRepo, {
      repoId: repositoryId as any,
    });

    return NextResponse.json({
      success: true,
      message: "Repository disconnected successfully",
    });
  } catch (error: any) {
    console.error("Error disconnecting repository:", error);
    return NextResponse.json(
      { error: error.message || "Failed to disconnect repository" },
      { status: 500 }
    );
  }
}

