import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Undo2, Volume2 } from 'lucide-react';
import type { JpKanji } from '../../types/japanese';
import { speakJapanese } from '../../lib/japaneseTts';

interface KanjiCanvasProps {
  kanjiList: JpKanji[];
}

export const KanjiCanvas: React.FC<KanjiCanvasProps> = ({ kanjiList }) => {
  const [selectedId, setSelectedId] = useState<string>(kanjiList[0]?.id || '');
  const [showGhost, setShowGhost] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const historyRef = useRef<ImageData[]>([]);
  const [hasStrokes, setHasStrokes] = useState(false);

  const selected = kanjiList.find((k) => k.id === selectedId) || kanjiList[0];

  useEffect(() => {
    if (kanjiList.length > 0 && !kanjiList.some((k) => k.id === selectedId)) {
      setSelectedId(kanjiList[0].id);
    }
  }, [kanjiList, selectedId]);

  const drawGrid = (ctx: CanvasRenderingContext2D, size: number) => {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    // Genkouyoushi quadrant guide lines
    ctx.save();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    // Subtle diagonals
    ctx.strokeStyle = '#F1F5F9';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size, size);
    ctx.moveTo(size, 0);
    ctx.lineTo(0, size);
    ctx.stroke();
    ctx.restore();

    if (showGhost && selected) {
      ctx.save();
      ctx.fillStyle = 'rgba(55, 48, 163, 0.11)';
      ctx.font = `600 ${Math.round(size * 0.72)}px "Noto Sans JP", "Hiragino Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(selected.character, size / 2, size / 2 + 8);
      ctx.restore();
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current = [];
    setHasStrokes(false);
    drawGrid(ctx, canvas.width);
  }, [selected?.id, showGhost]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyRef.current.length > 25) historyRef.current.shift();

    isDrawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStrokes(true);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const prev = historyRef.current.pop();
    if (prev) ctx.putImageData(prev, 0, 0);
    setHasStrokes(historyRef.current.length > 0);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current = [];
    setHasStrokes(false);
    drawGrid(ctx, canvas.width);
  };

  if (!selected) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-sm">
        Chưa có thẻ Hán tự nào. Hãy bấm &ldquo;Nạp bộ mẫu N5–N2&rdquo; hoặc nạp từ vựng mới để tự động tách Hán tự.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Kanji selector list */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Kho Hán tự ({kanjiList.length})</h3>
          <span className="text-xs text-slate-500">Chọn để luyện viết</span>
        </div>
        <div className="grid grid-cols-4 gap-2 max-h-[380px] overflow-y-auto pr-1">
          {kanjiList.map((k) => {
            const active = k.id === selected.id;
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => setSelectedId(k.id)}
                className={`flex flex-col items-center justify-center p-2.5 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-900'
                    : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 text-slate-800'
                }`}
              >
                <span className="text-2xl font-semibold leading-none">{k.character}</span>
                <span className="text-[10px] font-medium mt-1.5 text-slate-600 truncate max-w-full">
                  {k.hanViet || k.jlptLevel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Canvas + Detailed Kanji Card */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Ô luyện viết · <span className="tabular-nums">{selected.strokeCount}</span> nét
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showGhost}
                onChange={(e) => setShowGhost(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Hiện chữ mờ
            </label>
          </div>
          <div className="aspect-square w-full max-w-[300px] mx-auto rounded-xl overflow-hidden border-2 border-slate-300 bg-white touch-none shadow-inner">
            <canvas
              ref={canvasRef}
              width={320}
              height={320}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full cursor-crosshair block"
            />
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!hasStrokes}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Hoàn tác
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" />
              Xóa nét
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {selected.jlptLevel} · Bộ {selected.radicals}
              </p>
              <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                {selected.character} — {selected.hanViet}
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">{selected.meaning}</p>
            </div>
            <button
              type="button"
              onClick={() => speakJapanese(selected.compounds[0]?.word || selected.character)}
              className="p-2 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 cursor-pointer"
              title="Nghe từ ghép tiêu biểu"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-slate-50 rounded-lg p-2.5">
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">On&apos;yomi</p>
              <p className="text-slate-900 font-semibold mt-0.5">
                {selected.onyomi.length > 0 ? selected.onyomi.join('、') : '—'}
              </p>
            </div>
            <div className="bg-slate-50 rounded-lg p-2.5">
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">Kun&apos;yomi</p>
              <p className="text-slate-900 font-semibold mt-0.5">
                {selected.kunyomi.length > 0 ? selected.kunyomi.join('、') : '—'}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 mb-1">Mẹo ghi nhớ</p>
            <p className="text-sm text-slate-600 leading-relaxed">{selected.mnemonic}</p>
          </div>

          {selected.compounds && selected.compounds.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">Từ ghép đời sống</p>
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg">
                {selected.compounds.map((c, idx) => (
                  <div key={`${c.word}-${idx}`} className="flex items-center justify-between px-3 py-2 text-sm">
                    <div>
                      <span className="font-semibold text-slate-900">{c.word}</span>
                      <span className="text-xs text-indigo-700 ml-2">{c.reading}</span>
                      <span className="text-xs text-slate-500 ml-2">· {c.meaning}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(c.word)}
                      className="text-slate-400 hover:text-indigo-700 cursor-pointer p-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
