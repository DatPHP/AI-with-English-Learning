import { runMemoryLinkingAgent } from '../../src/lib/japanese-server-agents';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  try {
    const { targetWord, existingVocab, weakWords } = req.body || {};
    if (!targetWord || !targetWord.word) {
      return res.status(400).json({ error: 'Thiếu targetWord hợp lệ.' });
    }
    const data = await runMemoryLinkingAgent({
      targetWord,
      existingVocab: Array.isArray(existingVocab) ? existingVocab : [],
      weakWords: Array.isArray(weakWords) ? weakWords : [],
    });
    return res.status(200).json(data);
  } catch (err: any) {
    console.error('[japanese/memory-agent error]:', err);
    return res.status(500).json({ error: err?.message || 'Không thể chạy Agent liên kết từ vựng.' });
  }
}
