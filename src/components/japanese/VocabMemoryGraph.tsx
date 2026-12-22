import React, { useMemo, useState } from 'react';
import { Loader2, Network, Plus, Sparkles, Volume2 } from 'lucide-react';
import type {
  JpMemoryAgentResult,
  JpRelationType,
  JpVocabulary,
  JpWordLink,
} from '../../types/japanese';
import { speakJapanese } from '../../lib/japaneseTts';

interface VocabMemoryGraphProps {
  vocab: JpVocabulary[];
  links: JpWordLink[];
  onRunAgent: (word: JpVocabulary) => Promise<JpMemoryAgentResult | null>;
  onQuickAddWord: (wordText: string, level: JpVocabulary['jlptLevel']) => void;
}

const RELATION_META: Record<JpRelationType, { color: string; label: string }> = {
  shared_kanji: { color: '#3730A3', label: 'Chung chữ Hán' },
  shared_hanviet: { color: '#0369A1', label: 'Chung Hán-Việt' },
  transitivity_pair: { color: '#C2410C', label: 'Cặp Tự / Tha động từ' },
  antonym: { color: '#BE123C', label: 'Trái nghĩa' },
  synonym: { color: '#047857', label: 'Đồng nghĩa' },
  topic_cluster: { color: '#64748B', label: 'Cùng chủ đề' },
  collocation: { color: '#7C3AED', label: 'Cụm từ hay đi kèm' },
};

const LEVEL_COLORS: Record<JpVocabulary['jlptLevel'], string> = {
  N5: '#047857',
  N4: '#0369A1',
  N3: '#4338CA',
  N2: '#9A3412',
};

export const VocabMemoryGraph: React.FC<VocabMemoryGraphProps> = ({
  vocab,
  links,
  onRunAgent,
  onQuickAddWord,
}) => {
  const [selectedId, setSelectedId] = useState<string>(vocab[0]?.id || '');
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentResult, setAgentResult] = useState<JpMemoryAgentResult | null>(null);
  const [agentError, setAgentError] = useState<string | null>(null);

  const selected = vocab.find((v) => v.id === selectedId) || vocab[0];

  // Clean deterministic radial layout grouped by JLPT level
  const graphLayout = useMemo(() => {
    const width = 760;
    const height = 420;
    const cx = width / 2;
    const cy = height / 2;
    const nodes = vocab.slice(0, 28);
    const n = Math.max(1, nodes.length);

    const positions = new Map<string, { x: number; y: number }>();
    nodes.forEach((word, i) => {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      const rx = nodes.length <= 6 ? 185 : 270;
      const ry = nodes.length <= 6 ? 130 : 155;
      const jitter = i % 2 === 0 ? 1 : 0.72;
      positions.set(word.id, {
        x: Math.round(cx + Math.cos(angle) * rx * jitter),
        y: Math.round(cy + Math.sin(angle) * ry * jitter),
      });
    });

    const visibleLinks = links.filter((l) => positions.has(l.sourceWordId) && positions.has(l.targetWordId));
    return { width, height, nodes, positions, visibleLinks };
  }, [vocab, links]);

  const connectedLinks = useMemo(() => {
    if (!selected) return [];
    return links.filter((l) => l.sourceWordId === selected.id || l.targetWordId === selected.id);
  }, [links, selected]);

  const handleAnalyze = async () => {
    if (!selected) return;
    setAgentLoading(true);
    setAgentError(null);
    setAgentResult(null);
    try {
      const res = await onRunAgent(selected);
      if (res) setAgentResult(res);
    } catch (err: any) {
      setAgentError(err?.message || 'Không thể chạy Agent ghi nhớ lúc này.');
    } finally {
      setAgentLoading(false);
    }
  };

  if (vocab.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-sm">
        Hãy nạp bộ từ mẫu N5–N2 hoặc thêm từ vựng mới để Agent xây dựng mạng lưới liên kết Kanji &amp; Hán-Việt.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Interactive Graph */}
      <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <Network className="w-4 h-4 text-indigo-700" />
              Mạng lưới liên kết từ vựng
            </h3>
            <p className="text-xs text-slate-500">
              {vocab.length} từ · <span className="tabular-nums">{links.length}</span> liên kết ngữ nghĩa &amp; chữ Hán
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
            {(['shared_kanji', 'shared_hanviet', 'transitivity_pair', 'antonym'] as JpRelationType[]).map((rel) => (
              <span key={rel} className="inline-flex items-center gap-1">
                <span className="w-2.5 h-0.5 inline-block rounded" style={{ backgroundColor: RELATION_META[rel].color }} />
                {RELATION_META[rel].label}
              </span>
            ))}
          </div>
        </div>

        <div className="w-full overflow-x-auto rounded-lg bg-slate-50 border border-slate-200/80">
          <svg
            viewBox={`0 0 ${graphLayout.width} ${graphLayout.height}`}
            className="w-full min-w-[540px] h-[380px] block"
          >
            {/* Edges */}
            {graphLayout.visibleLinks.map((edge) => {
              const a = graphLayout.positions.get(edge.sourceWordId)!;
              const b = graphLayout.positions.get(edge.targetWordId)!;
              const isHighlighted =
                selected && (edge.sourceWordId === selected.id || edge.targetWordId === selected.id);
              const color = RELATION_META[edge.relationType]?.color || '#64748B';
              return (
                <line
                  key={edge.id}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={color}
                  strokeWidth={isHighlighted ? 2.6 : 1.1}
                  opacity={isHighlighted ? 0.92 : 0.25}
                />
              );
            })}

            {/* Nodes */}
            {graphLayout.nodes.map((node) => {
              const pos = graphLayout.positions.get(node.id)!;
              const isSelected = selected?.id === node.id;
              const isNeighbor = connectedLinks.some(
                (l) => l.sourceWordId === node.id || l.targetWordId === node.id
              );
              const accent = LEVEL_COLORS[node.jlptLevel];
              const boxWidth = Math.max(76, node.word.length * 16 + 22);

              return (
                <g
                  key={node.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => {
                    setSelectedId(node.id);
                    setAgentResult(null);
                    setAgentError(null);
                  }}
                  className="cursor-pointer"
                >
                  <rect
                    x={-boxWidth / 2}
                    y={-21}
                    width={boxWidth}
                    height={42}
                    rx={10}
                    fill={isSelected ? accent : '#FFFFFF'}
                    stroke={isSelected || isNeighbor ? accent : '#CBD5E1'}
                    strokeWidth={isSelected ? 2.5 : isNeighbor ? 2 : 1.2}
                  />
                  <text
                    x="0"
                    y="-2"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill={isSelected ? '#FFFFFF' : '#0F172A'}
                  >
                    {node.word}
                  </text>
                  <text
                    x="0"
                    y="13"
                    textAnchor="middle"
                    fontSize="9.5"
                    fill={isSelected ? 'rgba(255,255,255,0.9)' : '#475569'}
                  >
                    {node.jlptLevel} · {node.reading.slice(0, 8)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Right Agent Inspector */}
      <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
        {selected && (
          <>
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {selected.jlptLevel} · {selected.hanViet || selected.category}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <h3 className="text-xl font-bold text-slate-900">{selected.word}</h3>
                  <span className="text-sm text-indigo-700 font-medium">{selected.reading}</span>
                  <button
                    type="button"
                    onClick={() => speakJapanese(selected.word)}
                    className="p-1 rounded-md text-slate-400 hover:text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-slate-600">{selected.meaning}</p>
              </div>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={agentLoading}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer shrink-0 whitespace-nowrap"
              >
                {agentLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Chạy Agent
              </button>
            </div>

            {/* Direct links */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                Liên kết trực tiếp ({connectedLinks.length})
              </p>
              {connectedLinks.length === 0 ? (
                <p className="text-xs text-slate-500">Chưa có liên kết trực tiếp. Hãy bấm &ldquo;Chạy Agent&rdquo; để AI tìm mối liên hệ sâu hơn.</p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {connectedLinks.map((l) => {
                    const otherId = l.sourceWordId === selected.id ? l.targetWordId : l.sourceWordId;
                    const otherWord = l.sourceWordId === selected.id ? l.targetWord : l.sourceWord;
                    const meta = RELATION_META[l.relationType];
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setSelectedId(otherId)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-100 hover:bg-slate-50 text-left transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="text-sm font-semibold text-slate-900">{otherWord}</span>
                          <span className="text-xs text-slate-500 ml-2">{l.label}</span>
                        </div>
                        <span
                          className="text-[11px] font-semibold shrink-0 ml-2"
                          style={{ color: meta?.color || '#475569' }}
                        >
                          {meta?.label || l.relationType}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {agentError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {agentError}
              </div>
            )}

            {/* Agent Output */}
            {agentResult && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="rounded-lg bg-indigo-50/70 border border-indigo-100 p-3 space-y-1">
                  <p className="text-[11px] font-semibold text-indigo-800 uppercase tracking-wide">
                    Cầu nối Hán-Việt &amp; Mẹo ghi nhớ
                  </p>
                  <p className="text-xs text-slate-800 leading-relaxed">{agentResult.hanVietBridge}</p>
                  <p className="text-xs text-slate-700 leading-relaxed">{agentResult.mnemonicStory}</p>
                </div>

                {agentResult.recommendedNextWords.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-700">Từ nên nạp tiếp để nhân đôi trí nhớ</p>
                    {agentResult.recommendedNextWords.map((rec, i) => (
                      <div key={`${rec.word}-${i}`} className="flex items-start justify-between gap-2 p-2.5 rounded-lg border border-slate-200/80 bg-slate-50/60">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">
                            {rec.word} <span className="text-xs font-normal text-indigo-700">{rec.reading}</span>
                            <span className="text-[11px] text-slate-500 ml-1.5">{rec.jlptLevel}</span>
                          </p>
                          <p className="text-xs text-slate-600">{rec.meaning} · {rec.reasonVi}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onQuickAddWord(rec.word, rec.jlptLevel)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-200 hover:border-indigo-400 text-[11px] font-semibold text-indigo-700 cursor-pointer shrink-0"
                        >
                          <Plus className="w-3 h-3" />
                          Nạp từ
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
                  Gợi ý ôn SM-2: {agentResult.studyPlanTip}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
