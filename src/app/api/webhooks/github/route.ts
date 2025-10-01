import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const signature = request.headers.get("x-hub-signature-256");
    
    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 401 });
    }

    // Verify webhook signature
    const webhookSecret = process.env.GITHUB_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
    }

    // TODO: Implement signature verification using crypto.createHmac
    
    const { action, repository, pull_request, ref, commits } = payload;
    
    // Handle different webhook events
    switch (request.headers.get("x-github-event")) {
      case "push":
        await handlePushEvent(repository, ref, commits);
        break;
      case "pull_request":
        await handlePullRequestEvent(action, repository, pull_request);
        break;
      default:
        console.log(`Unhandled webhook event: ${request.headers.get("x-github-event")}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

async function handlePushEvent(repository: any, ref: string, commits: any[]) {
  // Check if push is to main branch
  if (ref !== "refs/heads/main" && ref !== "refs/heads/master") {
    return;
  }

  // Check if any dependency files were changed
  const dependencyFiles = ["package.json", "package-lock.json", "yarn.lock", "pnpm-lock.yaml", "requirements.txt", "Pipfile", "go.mod", "Cargo.toml"];
  
  const hasDependencyChanges = commits.some(commit => 
    commit.modified?.some((file: string) => dependencyFiles.includes(file)) ||
    commit.added?.some((file: string) => dependencyFiles.includes(file))
  );

  if (!hasDependencyChanges) {
    return;
  }

  // Store webhook event for processing
  await convex.mutation(api.webhookEvents.create, {
    repoId: repository.id,
    eventType: "push",
    payload: {
      repository,
      ref,
      commits
    },
    processed: false
  });

  // Trigger dependency analysis
  console.log(`Dependency changes detected in ${repository.full_name}`);
}

async function handlePullRequestEvent(action: string, repository: any, pull_request: any) {
  // Handle PR events (merged, closed, etc.)
  if (action === "closed" && pull_request.merged) {
    // Check if this is one of our migration PRs
    const isMigrationPR = pull_request.labels?.some((label: any) => 
      label.name === "depsync" || label.name === "dependency-update"
    );

    if (isMigrationPR) {
      // Update migration status
      console.log(`Migration PR merged: ${pull_request.number} in ${repository.full_name}`);
      // TODO: Update migration status in database
    }
  }
}
