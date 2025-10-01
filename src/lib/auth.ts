// Simple auth setup - we'll implement this step by step
export const auth = {
  signIn: {
    social: (provider: string) => {
      if (provider === 'github') {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const redirectUri = `${appUrl}/api/auth/callback/github`;
        // Request scopes: repo (for code access), read:user (for user info), write:repo_hook (for webhooks)
        const scopes = 'repo,read:user,write:repo_hook';
        const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scopes}`;
        
        console.log('GitHub auth URL:', {
          clientId: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID ? 'present' : 'missing',
          appUrl,
          redirectUri,
          fullUrl: githubAuthUrl
        });
        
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
