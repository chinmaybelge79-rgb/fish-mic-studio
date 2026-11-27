export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use GET.' });
  }

  let rawAuth = req.headers['authorization'] || req.headers['x-api-key'];
  if (!rawAuth && process.env.FISH_AUDIO_API_KEY) {
    rawAuth = `Bearer ${process.env.FISH_AUDIO_API_KEY}`;
  }

  if (!rawAuth) {
    return res.status(401).json({ ok: false, error: 'No Fish Audio API key provided.' });
  }

  // Strip quotes and trim
  let cleanKey = String(rawAuth).trim().replace(/^["']|["']$/g, '').trim();
  if (!cleanKey.toLowerCase().startsWith('bearer ')) {
    cleanKey = `Bearer ${cleanKey}`;
  }

  try {
    const r = await fetch('https://api.fish.audio/wallet/self/package', {
      method: 'GET',
      headers: {
        'Authorization': cleanKey
      }
    });

    const bodyText = await r.text();
    if (!r.ok) {
      let parsed = bodyText;
      try {
        const j = JSON.parse(bodyText);
        parsed = j.message || j.detail || bodyText;
      } catch (e) {}

      return res.status(r.status).json({
        ok: false,
        status: r.status,
        error: parsed || 'Failed to authenticate with Fish Audio API.'
      });
    }

    const data = JSON.parse(bodyText);
    return res.status(200).json({
      ok: true,
      balance: data.balance ?? 0,
      extra_balance: data.extra_balance ?? 0,
      type: data.type || 'standard',
      user_id: data.user_id || ''
    });
  } catch (err) {
    console.error('Fish Audio Wallet Check Error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Failed to check wallet balance' });
  }
}
