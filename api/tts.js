export default async function handler(req, res) {
  // Handle pre-flight CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  // Extract Fish Audio API key from client header or Vercel Environment Variable
  let authHeader = req.headers['authorization'] || req.headers['x-api-key'];
  if (!authHeader && process.env.FISH_AUDIO_API_KEY) {
    authHeader = `Bearer ${process.env.FISH_AUDIO_API_KEY}`;
  }

  if (!authHeader) {
    return res.status(401).json({
      error: 'Fish Audio API Key required. Configure it in Fish Mic Settings or set FISH_AUDIO_API_KEY in your Vercel Project Settings.'
    });
  }

  if (!authHeader.startsWith('Bearer ')) {
    authHeader = `Bearer ${authHeader}`;
  }

  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;

    const fishResponse = await fetch('https://api.fish.audio/v1/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader
      },
      body: JSON.stringify(payload)
    });

    if (!fishResponse.ok) {
      const errorText = await fishResponse.text();
      return res.status(fishResponse.status).send(errorText);
    }

    const contentType = fishResponse.headers.get('content-type') || 'audio/wav';
    res.setHeader('Content-Type', contentType);

    const arrayBuffer = await fishResponse.arrayBuffer();
    return res.status(200).send(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error('Vercel Fish Audio Proxy Error:', err);
    return res.status(500).json({ error: err.message || 'Internal proxy error' });
  }
}
