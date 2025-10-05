# Baseline Hack - Automated Deprecated Web Features Detection

Baseline Hack monitors your repositories for deprecated web features using Google's Baseline tooling and automatically creates comprehensive GitHub issues with detailed analysis, modern alternatives, and actionable recommendations.

## Features

- 🔍 **Automatic Detection**: Scans repositories for deprecated web features using Baseline data
- 📚 **Baseline Integration**: Leverages Google's Baseline tooling for accurate feature detection
- 🤖 **Smart Analysis**: Identifies deprecated patterns and suggests modern alternatives
- 🚀 **Automated Issues**: Creates comprehensive GitHub issues with detailed remediation guides
- 📧 **Smart Notifications**: Email alerts for scan results and issue creation
- 📊 **Real-time Dashboard**: Live updates on scan progress and repository health
- 🔐 **Secure Authentication**: GitHub OAuth integration with minimal permissions

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Convex (real-time database and functions)
- **Authentication**: BetterAuth with GitHub OAuth
- **Baseline Detection**: Custom Baseline detector with web-features package integration
- **Issue Management**: Automated GitHub issue creation and management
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

### 3. Baseline Scan Process
- Baseline Hack scans repositories for deprecated web features
- Uses Google's Baseline data for accurate detection
- Analyzes code patterns and identifies issues
- Creates comprehensive GitHub issues with remediation guides
- Sends email notifications for scan results

### 4. Dashboard
- View scan history and statistics
- Monitor repository health and modern web standards compliance
- Track confidence scores and issue resolution rates
- Access detailed scan reports and feature analysis

## API Reference

### Core Components

#### BaselineDetector
```typescript
const detector = new BaselineDetector(githubToken);
const scanResult = await detector.scanRepository("owner", "repo", {
  fileExtensions: ['.js', '.ts', '.jsx', '.tsx'],
  excludePatterns: ['node_modules', '.git']
});
```

#### IssueGenerator
```typescript
const generator = new IssueGenerator(githubToken);
const issue = await generator.createDeprecatedFeaturesIssue(scanResult);
```

#### CodeAnalysisEngine
```typescript
const analyzer = new CodeAnalysisEngine(githubToken);
const files = await analyzer.fetchRepositoryFiles("owner", "repo");
const affected = await analyzer.analyzeRepository("owner", "repo", deprecatedFeatures);
```

## Database Schema

The application uses Convex with the following main tables:

- **users**: User accounts and GitHub integration
- **repositories**: Monitored repositories and webhook configuration
- **scans**: Baseline scan jobs and their results
- **deprecatedFeatures**: Detected deprecated features and remediation
- **issues**: Created GitHub issues and their status
- **notifications**: User notifications and alerts

## Webhook Configuration

Baseline Hack listens for the following GitHub webhook events:

- **push**: Detects code changes that may introduce deprecated features
- **issues**: Tracks issue status and resolution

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
