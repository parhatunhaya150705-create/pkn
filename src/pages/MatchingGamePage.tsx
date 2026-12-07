import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Star, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import { BehaviorCardVisual } from '../components/illustrations/ConceptVisuals';

export const MatchingGamePage: React.FC = () => {
  const { content, markPageCompleted, replaySignal } = useApp();
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [draggedLeftId, setDraggedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Deterministic shuffled right column order so pairs aren't trivially aligned
  const rightItems = useMemo(() => {
    const arr = [...content.matchingPairs];
    return [arr[2], arr[0], arr[4], arr[1], arr[5], arr[3]].filter(Boolean);
  }, [content.matchingPairs]);

  const resetGame = () => {
    audioEngine.playClick();
    setSelectedLeftId(null);
    setDraggedLeftId(null);
    setMatchedIds([]);
    setScore(0);
    setFeedback(null);
  };

  useEffect(() => {
    if (replaySignal > 0) resetGame();
  }, [replaySignal]);

  const tryMatch = (leftId: string, rightId: string) => {
    if (matchedIds.includes(rightId) || matchedIds.includes(leftId)) return;

    if (leftId === rightId) {
      audioEngine.playCorrect();
      const next = [...matchedIds, leftId];
      setMatchedIds(next);
      setSelectedLeftId(null);
      setScore((s) => s + 10);
      setFeedback('Hebat! Pasangan perilaku dan akibat/manfaatnya cocok sekali!');

      if (next.length === content.matchingPairs.length) {
        audioEngine.playVictory();
        markPageCompleted('matching-game', 3);
        audioEngine.speak('Luar biasa! Semua pasangan berhasil kamu cocokkan dengan benar!');
      }
    } else {
      audioEngine.playWrong();
      setFeedback('Belum cocok nih. Yuk coba pilih pasangan yang lain!');
      audioEngine.speak('Belum cocok, yuk coba lagi!');
      setSelectedLeftId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {content.matchingGameTitle}
          </h1>
          <p className="text-sm text-slate-600 font-medium">{content.matchingGameInstruction}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 font-bold text-sm text-amber-900 tabular-nums flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span>Skor: {score}</span>
          </div>
          <button
            type="button"
            onClick={() => audioEngine.speak(content.matchingGameInstruction)}
            className="p-2.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900"
            title="Dengar Petunjuk"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={resetGame}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-2.5 rounded-2xl border text-sm sm:text-base font-bold ${
            feedback.includes('Hebat')
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start flex-1">
        {/* Left Column: Actions */}
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-sky-800 uppercase tracking-wide">
            1. Gambar Perilaku (Klik atau Seret)
          </div>
          {content.matchingPairs.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedLeftId === pair.id;
            return (
              <div
                key={pair.id}
                draggable={!isMatched}
                onDragStart={(e) => {
                  setDraggedLeftId(pair.id);
                  e.dataTransfer.setData('text/plain', pair.id);
                }}
                onClick={() => {
                  if (isMatched) return;
                  audioEngine.playClick();
                  setSelectedLeftId(isSelected ? null : pair.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (!isMatched && (e.key === 'Enter' || e.key === ' ')) {
                    setSelectedLeftId(isSelected ? null : pair.id);
                  }
                }}
                className={`p-3 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all select-none ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : isSelected
                    ? 'bg-sky-600 border-sky-700 text-white shadow-md scale-[1.01] cursor-pointer'
                    : 'bg-white border-slate-200 hover:border-sky-400 text-slate-900 cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-3">
                  <BehaviorCardVisual visualKey={pair.visualKey} size="sm" />
                  <span className="font-bold text-base">{pair.actionText}</span>
                </div>
                {isMatched && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
              </div>
            );
          })}
        </div>

        {/* Right Column: Outcomes */}
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-amber-800 uppercase tracking-wide">
            2. Manfaat atau Akibatnya (Klik atau Jatuhkan di Sini)
          </div>
          {rightItems.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            return (
              <button
                key={pair.id}
                type="button"
                disabled={isMatched}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData('text/plain') || draggedLeftId;
                  if (id) tryMatch(id, pair.id);
                  setDraggedLeftId(null);
                }}
                onClick={() => {
                  if (selectedLeftId) {
                    tryMatch(selectedLeftId, pair.id);
                  }
                }}
                className={`w-full min-h-[76px] p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 font-bold text-base transition-all ${
                  isMatched
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-950'
                    : selectedLeftId
                    ? 'bg-amber-50 border-amber-400 hover:bg-amber-100 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <span>{pair.outcomeText}</span>
                {isMatched && <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
