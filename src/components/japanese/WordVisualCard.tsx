import React, { useEffect, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import type { JpVisualMotif, JpVisualScene } from '../../types/japanese';
import { deleteWordImage, getWordImage, saveWordImage } from '../../lib/japaneseImageStore';

interface WordVisualCardProps {
  word: string;
  reading: string;
  meaning: string;
  jlptLevel: string;
  scene: JpVisualScene;
  imageUrl?: string;
  imageKey?: string;
  onImageKeyChange?: (newKey: string | undefined) => void;
  compact?: boolean;
  allowUpload?: boolean;
}

/**
 * Pure React JSX motif artwork rendered safely without dangerouslySetInnerHTML.
 */
const MotifArtwork: React.FC<{ motif: JpVisualMotif; accent: string; ink: string }> = ({ motif, accent, ink }) => {
  switch (motif) {
    case 'food':
      return (
        <g>
          {/* Rising steam */}
          <path d="M98 44 Q94 34 100 26" stroke={accent} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.65" />
          <path d="M114 42 Q110 32 116 24" stroke={accent} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.5" />
          {/* Ramen bowl */}
          <path d="M68 58 H148 A36 30 0 0 1 112 86 H104 A36 30 0 0 1 68 58 Z" fill={accent} opacity="0.9" />
          <rect x="92" y="84" width="32" height="6" rx="3" fill={ink} opacity="0.7" />
          {/* Chopsticks */}
          <line x1="126" y1="30" x2="158" y2="62" stroke={ink} strokeWidth="2.8" strokeLinecap="round" opacity="0.75" />
          <line x1="134" y1="26" x2="162" y2="54" stroke={ink} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
        </g>
      );
    case 'transit':
      return (
        <g>
          {/* Commuter train */}
          <rect x="58" y="34" width="100" height="44" rx="10" fill={accent} opacity="0.9" />
          <rect x="68" y="42" width="22" height="16" rx="3" fill="#FFFFFF" opacity="0.88" />
          <rect x="96" y="42" width="24" height="16" rx="3" fill="#FFFFFF" opacity="0.88" />
          <rect x="126" y="42" width="22" height="16" rx="3" fill="#FFFFFF" opacity="0.88" />
          <rect x="58" y="64" width="100" height="5" fill="#FFFFFF" opacity="0.75" />
          <line x1="42" y1="84" x2="174" y2="84" stroke={ink} strokeWidth="3" strokeLinecap="round" opacity="0.55" />
          <circle cx="80" cy="80" r="4" fill={ink} />
          <circle cx="136" cy="80" r="4" fill={ink} />
        </g>
      );
    case 'work':
      return (
        <g>
          {/* Desk & laptop */}
          <rect x="74" y="32" width="68" height="42" rx="5" fill={accent} opacity="0.9" />
          <rect x="80" y="38" width="56" height="30" rx="2" fill="#FFFFFF" opacity="0.9" />
          <line x1="88" y1="48" x2="118" y2="48" stroke={accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <line x1="88" y1="56" x2="128" y2="56" stroke={ink} strokeWidth="2" strokeLinecap="round" opacity="0.35" />
          <path d="M62 76 H154 L148 84 H68 Z" fill={ink} opacity="0.7" />
        </g>
      );
    case 'study':
      return (
        <g>
          {/* Open book */}
          <path d="M64 38 Q88 30 108 40 Q128 30 152 38 V78 Q128 70 108 80 Q88 70 64 78 Z" fill="#FFFFFF" stroke={accent} strokeWidth="2.5" />
          <line x1="108" y1="40" x2="108" y2="80" stroke={accent} strokeWidth="2" />
          <line x1="74" y1="50" x2="98" y2="52" stroke={ink} strokeWidth="2" opacity="0.4" />
          <line x1="74" y1="60" x2="98" y2="62" stroke={ink} strokeWidth="2" opacity="0.3" />
          <line x1="118" y1="52" x2="142" y2="50" stroke={accent} strokeWidth="2.2" opacity="0.65" />
          <line x1="118" y1="62" x2="138" y2="60" stroke={ink} strokeWidth="2" opacity="0.3" />
        </g>
      );
    case 'nature':
      return (
        <g>
          {/* Mt Fuji & sun */}
          <circle cx="144" cy="34" r="14" fill="#DC2626" opacity="0.78" />
          <path d="M48 84 L96 34 L120 34 L168 84 Z" fill={accent} opacity="0.88" />
          <path d="M84 46 L96 34 L120 34 L132 46 Q120 42 108 48 Q96 42 84 46 Z" fill="#FFFFFF" opacity="0.95" />
        </g>
      );
    case 'culture':
      return (
        <g>
          {/* Torii gate */}
          <path d="M58 34 Q108 26 158 34" stroke={accent} strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="70" y="44" width="76" height="5" rx="2" fill={accent} />
          <rect x="82" y="34" width="8" height="52" fill={accent} />
          <rect x="126" y="34" width="8" height="52" fill={accent} />
          <rect x="103" y="33" width="10" height="12" rx="1" fill={ink} opacity="0.8" />
        </g>
      );
    default:
      return (
        <g>
          {/* Minimalist rising sun + architectural horizon */}
          <circle cx="108" cy="48" r="24" fill={accent} opacity="0.82" />
          <path d="M50 74 Q84 62 118 72 T170 68 V88 H50 Z" fill={ink} opacity="0.16" />
          <line x1="56" y1="82" x2="160" y2="82" stroke={ink} strokeWidth="2.5" opacity="0.45" strokeLinecap="round" />
        </g>
      );
  }
};

export const WordVisualCard: React.FC<WordVisualCardProps> = ({
  word,
  reading,
  meaning,
  jlptLevel,
  scene,
  imageUrl,
  imageKey,
  onImageKeyChange,
  compact = false,
  allowUpload = false,
}) => {
  const [localUploadedUrl, setLocalUploadedUrl] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    if (imageKey) {
      getWordImage(imageKey).then((data) => {
        if (active) setLocalUploadedUrl(data);
      });
    } else {
      setLocalUploadedUrl(null);
    }
    return () => {
      active = false;
    };
  }, [imageKey]);

  const activePhoto = localUploadedUrl || (!imgFailed && imageUrl ? imageUrl : null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImageKeyChange) return;
    if (file.size > 2.5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      const key = `jpimg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      await saveWordImage(key, dataUrl);
      setLocalUploadedUrl(dataUrl);
      onImageKeyChange(key);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveUpload = async () => {
    if (!imageKey || !onImageKeyChange) return;
    await deleteWordImage(imageKey);
    setLocalUploadedUrl(null);
    onImageKeyChange(undefined);
  };

  const gradientId = `jp-grad-${word.length}-${scene.motif}`;

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-200/80 bg-white group">
      {activePhoto ? (
        <div className={`relative w-full ${compact ? 'h-36' : 'h-44'} bg-slate-100`}>
          <img
            src={activePhoto}
            alt={`Minh họa cho từ ${word} - ${meaning}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
          <div className="absolute bottom-2.5 left-3 right-3 text-white">
            <p className="text-[11px] font-medium text-white/80 tracking-wide">
              {jlptLevel} · {scene.setting}
            </p>
            <p className="text-sm font-semibold leading-snug line-clamp-1">{word} ({reading})</p>
          </div>
        </div>
      ) : (
        <div
          className={`relative w-full ${compact ? 'h-36' : 'h-44'} flex flex-col justify-between p-3`}
          style={{
            background: `linear-gradient(135deg, ${scene.palette.bgFrom} 0%, ${scene.palette.bgTo} 100%)`,
          }}
        >
          <div className="flex items-start justify-between gap-2 relative z-10">
            <span
              className="text-[11px] font-semibold tracking-wider uppercase"
              style={{ color: scene.palette.accent }}
            >
              {jlptLevel} · {scene.mood}
            </span>
            {scene.hanVietVisualCue && (
              <span
                className="text-[10px] font-medium opacity-75 text-right max-w-[55%] truncate"
                style={{ color: scene.palette.ink }}
              >
                {scene.hanVietVisualCue}
              </span>
            )}
          </div>

          <svg
            viewBox="0 0 216 96"
            className="w-full h-24 mx-auto my-auto pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={scene.palette.bgFrom} />
                <stop offset="100%" stopColor={scene.palette.bgTo} />
              </linearGradient>
            </defs>
            {/* Subtle Japanese watermark stamp */}
            <text
              x="16"
              y="72"
              fontSize="46"
              fontWeight="800"
              fill={scene.palette.accent}
              opacity="0.09"
            >
              {word.slice(0, 2)}
            </text>
            <MotifArtwork motif={scene.motif} accent={scene.palette.accent} ink={scene.palette.ink} />
          </svg>

          <div className="relative z-10">
            <p className="text-[11px] font-medium line-clamp-2 leading-snug" style={{ color: scene.palette.ink }}>
              {scene.captionVi}
            </p>
          </div>
        </div>
      )}

      {allowUpload && onImageKeyChange && (
        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity z-20">
          <label
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/95 hover:bg-white text-slate-700 text-[11px] font-medium shadow-sm cursor-pointer border border-slate-200"
            title="Tải ảnh minh họa riêng (lưu trên trình duyệt)"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>Đổi ảnh</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>
          {localUploadedUrl && (
            <button
              type="button"
              onClick={handleRemoveUpload}
              title="Gỡ ảnh tự tải lên"
              className="p-1 rounded-md bg-white/95 hover:bg-red-50 text-red-600 shadow-sm border border-slate-200 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
