import React from 'react';
import { Volume2 } from 'lucide-react';
import type { JpFuriganaToken } from '../../types/japanese';
import { speakJapanese } from '../../lib/japaneseTts';

interface FuriganaTextProps {
  text: string;
  tokens?: JpFuriganaToken[];
  showFurigana?: boolean;
  showRomaji?: boolean;
  romaji?: string;
  className?: string;
  rubyClassName?: string;
  speakable?: boolean;
  speakRate?: number;
}

export const FuriganaText: React.FC<FuriganaTextProps> = ({
  text,
  tokens,
  showFurigana = true,
  showRomaji = false,
  romaji,
  className = '',
  rubyClassName = 'text-[10px] font-medium text-indigo-700',
  speakable = false,
  speakRate = 1.0,
}) => {
  const hasTokens = Array.isArray(tokens) && tokens.length > 0;

  return (
    <span className="inline-flex flex-col gap-0.5 align-middle">
      <span className={`inline-flex items-center gap-1.5 flex-wrap ${className}`}>
        <span>
          {hasTokens && showFurigana
            ? tokens.map((tok, idx) =>
                tok.reading ? (
                  <ruby key={`${tok.surface}-${idx}`} className="mx-[0.5px]">
                    {tok.surface}
                    <rp>(</rp>
                    <rt className={rubyClassName}>{tok.reading}</rt>
                    <rp>)</rp>
                  </ruby>
                ) : (
                  <span key={`${tok.surface}-${idx}`}>{tok.surface}</span>
                )
              )
            : text}
        </span>
        {speakable && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              speakJapanese(text, { rate: speakRate });
            }}
            title={speakRate < 1 ? 'Nghe chậm 0.75x' : 'Nghe phát âm tiếng Nhật'}
            className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer shrink-0"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        )}
      </span>
      {showRomaji && romaji && (
        <span className="text-xs text-slate-500 font-normal tracking-wide">{romaji}</span>
      )}
    </span>
  );
};
