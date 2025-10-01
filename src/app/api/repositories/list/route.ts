import { NextRequest, NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.headers.get("authorization")?.replace("Bearer ", "");
    if (!accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userOctokit = new Octokit({ auth: accessToken });
    // Get the user's installations
    const { data: installsData } = await userOctokit.request(
      "GET /user/installations",
      { per_page: 100 }
    );

    const allRepos: any[] = [];
    for (const inst of installsData.installations) {
      // For each installation, list accessible repos for the user
      const { data: reposData } = await userOctokit.request(
        "GET /user/installations/{installation_id}/repositories",
        { installation_id: inst.id, per_page: 100 }
      );
      for (const repo of reposData.repositories) {
        allRepos.push({
          id: repo.id,
          fullName: repo.full_name,
          name: repo.name,
          owner: repo.owner.login,
          description: repo.description,
          language: repo.language,
          defaultBranch: repo.default_branch,
          updatedAt: repo.updated_at,
          stargazersCount: repo.stargazers_count,
          private: repo.private,
          installationId: inst.id,
        });
      }
    }

    return NextResponse.json({ repositories: allRepos });
  } catch (error: any) {
    console.error("Error fetching repositories:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch repositories" },
      { status: 500 }
    );
  }
}

