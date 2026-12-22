import { analyzeJapaneseInput } from '../../src/lib/japanese-server-agents';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  try {
    const { text, preferredLevel } = req.body || {};
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Vui lòng nhập từ vựng tiếng Nhật cần phân tích.' });
    }
    const data = await analyzeJapaneseInput(text, preferredLevel || 'N4');
    return res.status(200).json(data);
  } catch (err: any) {
    console.error('[japanese/analyze error]:', err);
    return res.status(500).json({ error: err?.message || 'Không thể phân tích từ vựng lúc này.' });
  }
}
