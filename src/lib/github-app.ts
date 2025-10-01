import { Octokit } from "@octokit/rest";

export class GitHubApp {
  private appId: string;
  private privateKey: string;
  private installationId: string;

  constructor() {
    this.appId = process.env.GITHUB_APP_ID!;
    this.privateKey = process.env.GITHUB_APP_PRIVATE_KEY!.replace(/\\n/g, '\n');
    this.installationId = process.env.GITHUB_APP_INSTALLATION_ID!;
  }

  async getAuthenticatedOctokit(): Promise<Octokit> {
    return new Octokit({
      auth: {
        appId: this.appId,
        privateKey: this.privateKey,
        installationId: this.installationId,
      },
    });
  }

  async getInstallationToken(): Promise<string> {
    const octokit = await this.getAuthenticatedOctokit();
    const { data } = await octokit.apps.createInstallationAccessToken({
      installation_id: parseInt(this.installationId),
    });
    return data.token;
  }
}
