import { NextRequest, NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import crypto from "crypto";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const accessToken = request.headers.get("authorization")?.replace("Bearer ", "");
    
    if (!accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { repositoryId, userId, fullName, defaultBranch } = body;

    if (!repositoryId || !userId || !fullName || !defaultBranch) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const octokit = new Octokit({ auth: accessToken });
    const [owner, repo] = fullName.split("/");

    // Detect package manager for this specific repo
    let packageManager = "unknown";
    const packageFiles = [
      { file: "package.json", manager: "npm" },
      { file: "requirements.txt", manager: "pip" },
      { file: "Pipfile", manager: "pipenv" },
      { file: "go.mod", manager: "go" },
      { file: "Cargo.toml", manager: "cargo" },
      { file: "pom.xml", manager: "maven" },
      { file: "build.gradle", manager: "gradle" },
      { file: "Gemfile", manager: "bundler" },
      { file: "composer.json", manager: "composer" },
    ];

    for (const { file, manager } of packageFiles) {
      try {
        await octokit.repos.getContent({
          owner,
          repo,
          path: file,
        });
        packageManager = manager;
        break;
      } catch (error: any) {
        // File doesn't exist, continue checking
        if (error.status !== 404) {
          console.error(`Error checking ${file}:`, error.message);
        }
      }
    }

    if (packageManager === "unknown") {
      return NextResponse.json(
        { error: "No supported package manager file found in this repository" },
        { status: 400 }
      );
    }

    // Generate webhook secret
    const webhookSecret = crypto.randomBytes(32).toString("hex");

    // Install webhook
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const webhookUrl = `${appUrl}/api/webhooks/github`;
    const isLocalhost = webhookUrl.includes("localhost") || webhookUrl.includes("127.0.0.1");

    let webhookId = "local-dev-skip"; // Default for local development
    
    // Skip webhook creation for localhost (GitHub can't reach it)
    if (!isLocalhost) {
      try {
        const { data: webhook } = await octokit.repos.createWebhook({
          owner,
          repo,
          config: {
            url: webhookUrl,
            content_type: "json",
            secret: webhookSecret,
            insecure_ssl: "0",
          },
          events: ["push", "pull_request"],
          active: true,
        });

        webhookId = webhook.id.toString();
      } catch (error: any) {
        console.error("Error creating webhook:", error);
        
        // Check if webhook already exists
        if (error.status === 422) {
          const { data: hooks } = await octokit.repos.listWebhooks({
            owner,
            repo,
          });
          
          const existingHook = hooks.find(h => h.config.url === webhookUrl);
          if (existingHook) {
            webhookId = existingHook.id.toString();
          } else {
            throw error;
          }
        } else {
          throw error;
        }
      }
    } else {
      console.log(`Skipping webhook creation for ${fullName} (localhost mode)`);
    }

    // Store repository in Convex
    const repoId = await convex.mutation(api.repositories.create, {
      userId: userId as any,
      githubRepoId: repositoryId,
      fullName,
      defaultBranch,
      packageManager,
      monitoredDependencies: [], // Can be configured later
      webhookId,
      webhookSecret,
    });

    return NextResponse.json({
      success: true,
      repositoryId: repoId,
      webhookId,
      isLocalDevelopment: isLocalhost,
      message: isLocalhost 
        ? "Repository connected (webhooks disabled in local development)" 
        : "Repository connected successfully",
    });
  } catch (error: any) {
    console.error("Error connecting repository:", error);
    return NextResponse.json(
      { error: error.message || "Failed to connect repository" },
      { status: 500 }
    );
  }
}

