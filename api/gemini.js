export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-gemini-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = req.headers['x-gemini-key'] || process.env.GEMINI_API_KEY;
  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const { text } = body || {};

  if (!text) {
    return res.status(400).json({ error: 'No text provided to polish' });
  }

  if (!apiKey) {
    return res.status(400).json({ 
      error: 'Gemini API key not configured. Add it in Fish Mic Settings or set GEMINI_API_KEY in Vercel.' 
    });
  }

  try {
    const prompt = `You are an elite voice director and executive speech producer.
Optimize the following script for high-fidelity speech synthesis.
Rules:
1. Strip all raw Markdown markup (e.g. ###, ##, **, _, bullets, dashes).
2. Insert natural human speech punctuation: commas for micro-breaths (~180ms), periods for full cadence reset (~500ms), and em-dashes (—) for dramatic breaks.
3. Incorporate natural acoustic bracket cues when appropriate: [whisper], [deliberate], [pause], [calm].
4. Maintain 100% of all technical terms, numbers, formulas, and domain insights without loss.
Output ONLY the clean refined spoken script.

Raw Script:
${text}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    const gResp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!gResp.ok) {
      const errText = await gResp.text();
      return res.status(gResp.status).send(errText);
    }

    const data = await gResp.json();
    const polished = data.candidates?.[0]?.content?.parts?.[0]?.text || text;
    return res.status(200).json({ polished_text: polished.trim() });
  } catch (err) {
    console.error('Gemini Polish Error:', err);
    return res.status(500).json({ error: err.message });
  }
}
