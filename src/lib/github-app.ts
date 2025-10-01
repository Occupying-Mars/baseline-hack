import { Octokit } from "@octokit/rest";
import crypto from "crypto";

export class GitHubApp {
  private appId: string;
  private privateKey: string;

  constructor() {
    this.appId = process.env.GITHUB_APP_ID!;
    this.privateKey = process.env.GITHUB_APP_PRIVATE_KEY!.replace(/\\n/g, '\n');
  }

  private createAppJwt(): string {
    const now = Math.floor(Date.now() / 1000);
    const payload = {
      iat: now - 60,
      exp: now + 9 * 60,
      iss: this.appId,
    } as Record<string, number | string>;

    const header = { alg: "RS256", typ: "JWT" };

    function base64url(input: Buffer | string) {
      return Buffer.from(typeof input === "string" ? input : input)
        .toString("base64")
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");
    }

    const encodedHeader = base64url(JSON.stringify(header));
    const encodedPayload = base64url(JSON.stringify(payload));
    const data = `${encodedHeader}.${encodedPayload}`;
    const signer = crypto.createSign("RSA-SHA256");
    signer.update(data);
    const signature = signer.sign(this.privateKey);
    const encodedSignature = base64url(signature);
    return `${data}.${encodedSignature}`;
  }

  async getRepoInstallationId(owner: string, repo: string): Promise<number> {
    const jwt = this.createAppJwt();
    const octokit = new Octokit({ auth: jwt });
    const { data } = await octokit.request("GET /repos/{owner}/{repo}/installation", {
      owner,
      repo,
    });
    return data.id;
  }

  async createInstallationAccessToken(installationId: number): Promise<string> {
    const jwt = this.createAppJwt();
    const octokit = new Octokit({ auth: jwt });
    const { data } = await octokit.request(
      "POST /app/installations/{installation_id}/access_tokens",
      { installation_id: installationId }
    );
    return data.token as string;
  }
}
