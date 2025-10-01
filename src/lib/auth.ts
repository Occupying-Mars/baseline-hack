// Simple auth setup - we'll implement this step by step
export const auth = {
  signIn: {
    social: (provider: string) => {
      if (provider === 'github') {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const redirectUri = `${appUrl}/api/auth/callback/github`;
        // Request minimal scopes for identity only; repo access is via GitHub App installation tokens
        const scopes = 'read:user,user:email';
        const clientId = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID || process.env.NEXT_PUBLIC_GITHUB_APP_ID;
        if (!clientId) {
          console.error('Missing NEXT_PUBLIC_GITHUB_CLIENT_ID');
          return;
        }
        // Guard against using numeric App ID instead of Client ID (Client ID usually starts with 'Iv')
        if (/^\d+$/.test(clientId)) {
          alert('Invalid GitHub Client ID configured. Use the GitHub App Client ID (starts with Iv...), not the numeric App ID.');
          return;
        }
        const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scopes}`;
        window.location.href = githubAuthUrl;
      }
    }
  },
  signOut: () => {
    // Simple sign out
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user');
      localStorage.removeItem('userId');
      window.location.href = '/';
    }
  }
};

export type Session = any;
export type User = any;
