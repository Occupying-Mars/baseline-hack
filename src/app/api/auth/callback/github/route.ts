import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.json({ error: 'No code provided' }, { status: 400 });
  }

  try {
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return NextResponse.json(
        { error: 'Server misconfiguration: GITHUB_CLIENT_ID/GITHUB_CLIENT_SECRET missing' },
        { status: 500 }
      );
    }
    // Use the exact same redirect URI as used during authorization to prevent "incorrect or expired code" errors due to mismatch
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const redirectUri = `${appUrl}/api/auth/callback/github`;
    // Exchange code for access token
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      const text = await tokenResponse.text();
      return NextResponse.json({ error: `Token exchange failed: ${text}` }, { status: 400 });
    }

    const tokenData = await tokenResponse.json();

    if (tokenData.error || !tokenData.access_token) {
      const hint = tokenData.error_description || 'No access token returned';
      return NextResponse.json({ 
        error: hint,
        tips: [
          'Ensure NEXT_PUBLIC_GITHUB_CLIENT_ID matches GITHUB_CLIENT_ID (same OAuth app).',
          `Ensure OAuth app callback URL is exactly ${redirectUri}.`,
          'Do not refresh the callback URL; the code is single-use.',
        ]
      }, { status: 400 });
    }

    // Get user info from GitHub
    const userResponse = await fetch('https://api.github.com/user', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
        'Accept': 'application/vnd.github.v3+json',
      },
    });

    const userData = await userResponse.json();

    // Create user session data
    const sessionData = {
      user: {
        id: userData.id.toString(),
        name: userData.name || userData.login,
        email: userData.email,
        image: userData.avatar_url,
        githubUsername: userData.login,
        githubAccessToken: tokenData.access_token,
      },
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };

    // Redirect to dashboard with session data
    const redirectUrl = new URL('/dashboard', request.url);
    redirectUrl.searchParams.set('session', JSON.stringify(sessionData));
    
    return NextResponse.redirect(redirectUrl);

  } catch (error) {
    console.error('GitHub auth error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
