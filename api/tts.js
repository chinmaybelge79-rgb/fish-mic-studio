export default async function handler(req, res) {
  // Handle pre-flight CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key, model');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use POST.' });
  }

  // Extract Fish Audio API key from client header or Vercel Environment Variable
  let rawAuth = req.headers['authorization'] || req.headers['x-api-key'];
  if (!rawAuth && process.env.FISH_AUDIO_API_KEY) {
    rawAuth = `Bearer ${process.env.FISH_AUDIO_API_KEY}`;
  }

  if (!rawAuth) {
    return res.status(401).json({
      ok: false,
      error: 'Fish Audio API Key required. Configure it in Settings (Gear icon) or set FISH_AUDIO_API_KEY in Vercel.'
    });
  }

  // Clean and sanitize auth header: remove accidental surrounding quotes, trim whitespace
  let cleanKey = String(rawAuth).trim().replace(/^["']|["']$/g, '').trim();
  if (!cleanKey.toLowerCase().startsWith('bearer ')) {
    cleanKey = `Bearer ${cleanKey}`;
  }

  try {
    const rawPayload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;

    if (!rawPayload || !rawPayload.text) {
      return res.status(400).json({ ok: false, error: 'Text prompt is required.' });
    }

    // Clean payload strictly for Fish Audio Cloud API:
    // Strip client-only or local engine parameters that cause 422 Unprocessable Entity
    const fishPayload = {
      text: String(rawPayload.text),
      format: rawPayload.format || 'wav'
    };

    if (rawPayload.reference_id && typeof rawPayload.reference_id === 'string' && rawPayload.reference_id.trim()) {
      fishPayload.reference_id = rawPayload.reference_id.trim();
    }

    if (Array.isArray(rawPayload.references) && rawPayload.references.length > 0) {
      fishPayload.references = rawPayload.references;
    }

    if (rawPayload.sample_rate) {
      fishPayload.sample_rate = Number(rawPayload.sample_rate);
    }

    // Default to 's2.1-pro-free' so users can synthesize voice for free without paid developer billing credits
    let modelHeader = req.headers['model'] || 's2.1-pro-free';

    let fishResponse = await fetch('https://api.fish.audio/v1/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': cleanKey,
        'model': modelHeader
      },
      body: JSON.stringify(fishPayload)
    });

    // Auto-fallback: If 402 (Insufficient API developer credit) on a paid model, automatically fallback to s2.1-pro-free
    if (fishResponse.status === 402 && modelHeader !== 's2.1-pro-free') {
      console.log(`Model ${modelHeader} returned 402; auto-falling back to s2.1-pro-free`);
      fishResponse = await fetch('https://api.fish.audio/v1/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': cleanKey,
          'model': 's2.1-pro-free'
        },
        body: JSON.stringify(fishPayload)
      });
    }

    if (!fishResponse.ok) {
      const errorText = await fishResponse.text();
      let parsedMsg = errorText;
      try {
        const j = JSON.parse(errorText);
        parsedMsg = j.message || j.detail || errorText;
        if (typeof parsedMsg === 'object') parsedMsg = JSON.stringify(parsedMsg);
      } catch (e) {}

      console.error(`Fish Audio API returned ${fishResponse.status}:`, errorText);
      return res.status(fishResponse.status).json({
        ok: false,
        status: fishResponse.status,
        error: parsedMsg,
        raw: errorText
      });
    }

    const contentType = fishResponse.headers.get('content-type') || 'audio/wav';
    res.setHeader('Content-Type', contentType);

    const arrayBuffer = await fishResponse.arrayBuffer();
    return res.status(200).send(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error('Vercel Fish Audio Proxy Error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Internal proxy error' });
  }
}
