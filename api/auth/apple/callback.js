import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
  try {
    const code = req.method === 'POST' ? req.body?.code : req.query?.code;
    if (!code) return res.status(400).send('Missing code');

    const now = Math.floor(Date.now() / 1000);
    const clientSecret = jwt.sign(
      {
        iss: process.env.APPLE_TEAM_ID,
        iat: now,
        exp: now + 300,
        aud: 'https://appleid.apple.com',
        sub: process.env.APPLE_SERVICE_ID,
      },
      (process.env.APPLE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
      {
        algorithm: 'ES256',
        keyid: process.env.APPLE_KEY_ID,
        header: { alg: 'ES256', kid: process.env.APPLE_KEY_ID },
      }
    );

    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: process.env.APPLE_REDIRECT_URI,
      client_id: process.env.APPLE_SERVICE_ID,
      client_secret: clientSecret,
    });

    const tokenRes = await fetch('https://appleid.apple.com/auth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });
    const tokens = await tokenRes.json();
    if (!tokenRes.ok) return res.status(400).json(tokens);

    // TODO: verify id_token (e.g., using jose/jwk) and create/login user session
    // For now, just redirect back to app with success flag
    const redirect = new URL('https://wealthgenerator.app');
    redirect.searchParams.set('login', 'apple');
    return res.redirect(302, redirect.toString());
  } catch (e) {
    console.error(e);
    return res.status(500).send('Server error');
  }
}
