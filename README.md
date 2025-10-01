# DepSync - Automated Dependency Migration Assistant

DepSync monitors your repositories for dependency updates and automatically generates migration PRs with context-aware code changes, migration guides, and rollback instructions.

## Features

- 🔍 **Automatic Detection**: Monitors repositories for dependency changes via GitHub webhooks
- 📚 **Documentation Intelligence**: Scrapes and analyzes official documentation for breaking changes
- 🤖 **AI-Powered Analysis**: Uses OpenAI to analyze code and suggest migration fixes
- 🚀 **Automated PRs**: Generates comprehensive pull requests with detailed migration guides
- 📧 **Smart Notifications**: Email alerts for migration status updates
- 📊 **Real-time Dashboard**: Live updates on migration progress and repository health
- 🔐 **Secure Authentication**: GitHub OAuth integration with minimal permissions

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Convex (real-time database and functions)
- **Authentication**: BetterAuth with GitHub OAuth
- **AI**: OpenAI GPT-4 for code analysis and documentation processing
- **Email**: Resend for notifications
- **Package Manager**: pnpm for fast, efficient dependency management

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- GitHub account
- OpenAI API key
- Resend API key (for email notifications)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd depsync
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.template .env.local
   ```
   
   Fill in your environment variables in `.env.local`:
   ```env
   # Next.js
   NEXT_PUBLIC_APP_URL=http://localhost:3000

   # Convex
   CONVEX_DEPLOYMENT=your-convex-deployment-url
   NEXT_PUBLIC_CONVEX_URL=your-convex-url

   # BetterAuth
   BETTER_AUTH_SECRET=your-secret-key
   BETTER_AUTH_URL=http://localhost:3000

   # GitHub OAuth
   GITHUB_CLIENT_ID=your-github-client-id
   GITHUB_CLIENT_SECRET=your-github-client-secret

   # OpenAI
   OPENAI_API_KEY=your-openai-api-key

   # Resend
   RESEND_API_KEY=your-resend-api-key

   # GitHub Webhook
   GITHUB_WEBHOOK_SECRET=your-webhook-secret

   # Database encryption key
   DATABASE_ENCRYPTION_KEY=your-encryption-key

   # Email notifications
   FROM_EMAIL=notifications@depsync.dev
   ADMIN_EMAIL=admin@depsync.dev
   ```

4. **Set up Convex**
   ```bash
   pnpm convex dev
   ```

5. **Run the development server**
   ```bash
   pnpm dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### 1. Authentication
- Sign in with your GitHub account
- Grant minimal required permissions (repo access, webhooks)

### 2. Repository Setup
- Select repositories to monitor
- Configure package managers (npm, pnpm, yarn, pip, go)
- Set up webhooks automatically

### 3. Migration Process
- DepSync detects dependency changes via webhooks
- Analyzes documentation for breaking changes
- Scans your codebase for affected files
- Generates migration PRs with detailed guides
- Sends email notifications at each step

### 4. Dashboard
- View migration history and statistics
- Monitor repository health
- Track confidence scores and success rates
- Access detailed migration reports

## API Reference

### Core Components

#### DocumentationEngine
```typescript
const engine = new DocumentationEngine();
const urls = await engine.findDocumentationUrls("next", "13.0.0", "14.0.0");
const docs = await engine.scrapeDocumentation(urls[0]);
const changes = await engine.extractBreakingChanges("next", "13.0.0", "14.0.0", docs);
```

#### CodeAnalysisEngine
```typescript
const analyzer = new CodeAnalysisEngine(githubToken);
const files = await analyzer.fetchRepositoryFiles("owner", "repo");
const affected = await analyzer.analyzeRepository("owner", "repo", breakingChanges);
```

#### PRGenerator
```typescript
const generator = new PRGenerator(githubToken);
const pr = await generator.createMigrationPR("owner", "repo", {
  packageName: "next",
  oldVersion: "13.0.0",
  newVersion: "14.0.0",
  breakingChanges,
  affectedFiles,
  confidenceScore: 85
});
```

## Database Schema

The application uses Convex with the following main tables:

- **users**: User accounts and GitHub integration
- **repositories**: Monitored repositories and webhook configuration
- **migrations**: Migration jobs and their status
- **breakingChanges**: Detected breaking changes and fixes
- **documentation**: Scraped documentation and analysis
- **notifications**: User notifications and alerts

## Webhook Configuration

DepSync listens for the following GitHub webhook events:

- **push**: Detects dependency file changes
- **pull_request**: Tracks migration PR status

Configure webhook URL: `https://yourdomain.com/api/webhooks/github`

## Security

- GitHub OAuth with minimal scopes
- Encrypted storage of access tokens
- Webhook signature verification
- Environment variable protection
- HTTPS enforcement in production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

- GitHub Issues for bug reports
- Documentation for setup guides
- Email support for enterprise features

---

Built with ❤️ for the developer community
