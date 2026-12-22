import { runGrammarReviewAgent } from '../../src/lib/japanese-server-agents';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  try {
    const { mode, sentence, grammarPattern, jlptLevel, recentMistakes } = req.body || {};
    if (mode !== 'drill' && (!sentence || typeof sentence !== 'string' || !sentence.trim())) {
      return res.status(400).json({ error: 'Vui lòng nhập câu tiếng Nhật cần review ngữ pháp.' });
    }
    const data = await runGrammarReviewAgent({
      mode: mode === 'drill' ? 'drill' : 'review',
      sentence,
      grammarPattern,
      jlptLevel,
      recentMistakes: Array.isArray(recentMistakes) ? recentMistakes : [],
    });
    return res.status(200).json(data);
  } catch (err: any) {
    console.error('[japanese/grammar-agent error]:', err);
    return res.status(500).json({ error: err?.message || 'Không thể chạy Agent review ngữ pháp.' });
  }
}
