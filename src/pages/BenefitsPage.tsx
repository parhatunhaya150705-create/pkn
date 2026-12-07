import React, { useEffect, useState } from 'react';
import { CheckCircle2, LockOpen, Sparkles, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import { BehaviorCardVisual } from '../components/illustrations/ConceptVisuals';
import { ResilientBackdrop } from '../components/illustrations/SceneIllustrations';

const MINI_GAME_PAIRS = [
  { id: 'mg-1', action: 'Mencuci tangan', benefit: 'Tubuh menjadi sehat' },
  { id: 'mg-2', action: 'Membereskan mainan', benefit: 'Rumah menjadi rapi' },
  { id: 'mg-3', action: 'Membuang sampah', benefit: 'Rumah menjadi bersih' },
  { id: 'mg-4', action: 'Tidur tepat waktu', benefit: 'Belajar disiplin' },
];

export const BenefitsPage: React.FC = () => {
  const { content, markPageCompleted, replaySignal, resolveCharacterNames } = useApp();
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [showMiniGame, setShowMiniGame] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [miniFeedback, setMiniFeedback] = useState<string | null>(null);

  const allOpened = openedIds.length === content.benefitCards.length;

  useEffect(() => {
    if (replaySignal > 0) {
      setOpenedIds([]);
      setShowMiniGame(false);
      setMatchedIds([]);
      setSelectedAction(null);
      setMiniFeedback(null);
    }
  }, [replaySignal]);

  const handleOpenCard = (id: string, narration: string) => {
    audioEngine.playClick();
    audioEngine.speak(resolveCharacterNames(narration));
    if (!openedIds.includes(id)) {
      const next = [...openedIds, id];
      setOpenedIds(next);
      if (next.length === content.benefitCards.length) {
        audioEngine.playVictory();
        markPageCompleted('benefits', 2);
      }
    }
  };

  const handleSelectBenefit = (targetId: string) => {
    if (!selectedAction || matchedIds.includes(targetId)) return;
    if (selectedAction === targetId) {
      audioEngine.playCorrect();
      const next = [...matchedIds, targetId];
      setMatchedIds(next);
      setSelectedAction(null);
      setMiniFeedback('Hebat! Pasangan perilaku dan manfaatnya tepat sekali!');
      if (next.length === MINI_GAME_PAIRS.length) {
        audioEngine.playVictory();
        markPageCompleted('benefits', 3);
        audioEngine.speak('Luar biasa! Kamu berhasil memasangkan semua perilaku dan manfaatnya.');
      }
    } else {
      audioEngine.playWrong();
      setMiniFeedback('Yuk coba lagi! Pilih manfaat yang paling cocok dengan perilakunya.');
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-4 relative">
      {/* Subtle Garden Backdrop Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-emerald-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-emerald-50">
        <ResilientBackdrop
          src={content.backgrounds.gardenImage}
          alt="Taman rumah keluarga"
          className="absolute inset-0 opacity-20"
        />
        <div className="relative z-10">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {content.benefitsTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-700 font-medium">
            Klik ke-7 kartu untuk membuka semua manfaat mematuhi aturan ({openedIds.length}/
            {content.benefitCards.length} terbuka).
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2">
          {allOpened && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setShowMiniGame(!showMiniGame);
              }}
              className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>{showMiniGame ? 'Lihat Kartu Manfaat' : 'Mainkan Mini Game'}</span>
            </button>
          )}
        </div>
      </div>

      {!showMiniGame ? (
        <>
          {/* 7 Interactive Benefit Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {content.benefitCards.map((card, idx) => {
              const isOpen = openedIds.includes(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleOpenCard(card.id, card.narration)}
                  className={`rounded-2xl border-2 p-3.5 text-left transition-all flex flex-col justify-between gap-2.5 min-h-[156px] ${
                    isOpen
                      ? 'bg-white border-emerald-400 shadow-sm scale-[1.01]'
                      : 'bg-gradient-to-br from-sky-50 to-amber-50 border-sky-200 hover:border-sky-400 hover:-translate-y-0.5'
                  }`}
                >
                  {isOpen ? (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <BehaviorCardVisual visualKey={card.visualKey} size="sm" />
                        <div className="flex items-center gap-1 text-emerald-700 text-xs font-bold">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Manfaat {idx + 1}</span>
                        </div>
                      </div>
                      <div>
                        <h2 className="font-display font-extrabold text-base text-slate-900">
                          {resolveCharacterNames(card.title)}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-snug">
                          {resolveCharacterNames(card.description)}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-2">
                      <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-sm">
                        <LockOpen className="w-6 h-6" />
                      </div>
                      <div className="font-display font-bold text-base text-slate-900">
                        Kartu Manfaat {idx + 1}
                      </div>
                      <span className="text-xs font-semibold text-sky-700">
                        Klik untuk membuka!
                      </span>
                    </div>
                  )}
                </button>
              );
            })}

            {/* 8th Grid Slot: Mini Game Unlock Prompt */}
            <div
              className={`rounded-2xl border-2 p-4 flex flex-col items-center justify-center text-center gap-2.5 ${
                allOpened
                  ? 'bg-amber-50 border-amber-400'
                  : 'bg-slate-50 border-dashed border-slate-300'
              }`}
            >
              <Sparkles
                className={`w-8 h-8 ${allOpened ? 'text-amber-500' : 'text-slate-400'}`}
              />
              <div className="font-display font-bold text-base text-slate-900">
                Pasangkan Perilaku dan Manfaatnya!
              </div>
              {allOpened ? (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playVictory();
                    setShowMiniGame(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm shadow-sm"
                >
                  Mulai Mini Game
                </button>
              ) : (
                <p className="text-xs text-slate-500">
                  Buka semua {content.benefitCards.length} kartu dulu untuk membuka mini game!
                </p>
              )}
            </div>
          </div>
        </>
      ) : (
        /* Unlocked Mini-Game */
        <div className="bg-sky-50/70 rounded-3xl border-2 border-sky-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                Mini Game: Pasangkan Perilaku dan Manfaatnya!
              </h2>
              <p className="text-sm text-slate-600">
                Klik satu perilaku di kiri, lalu klik manfaat yang sesuai di kanan.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                audioEngine.speak('Klik satu perilaku di sebelah kiri, lalu klik manfaatnya di sebelah kanan!')
              }
              className="px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-sky-900 font-bold text-xs flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              <span>Dengar Petunjuk</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              {MINI_GAME_PAIRS.map((pair) => {
                const isMatched = matchedIds.includes(pair.id);
                const isSelected = selectedAction === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={isMatched}
                    onClick={() => {
                      audioEngine.playClick();
                      setSelectedAction(pair.id);
                    }}
                    className={`w-full p-4 rounded-2xl border-2 text-left font-bold text-base transition-all ${
                      isMatched
                        ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                        : isSelected
                        ? 'bg-sky-600 border-sky-700 text-white shadow-md'
                        : 'bg-white border-slate-200 hover:border-sky-400 text-slate-800'
                    }`}
                  >
                    {pair.action}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              {[...MINI_GAME_PAIRS].reverse().map((pair) => {
                const isMatched = matchedIds.includes(pair.id);
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={isMatched || !selectedAction}
                    onClick={() => handleSelectBenefit(pair.id)}
                    className={`w-full p-4 rounded-2xl border-2 text-left font-bold text-base transition-all ${
                      isMatched
                        ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                        : selectedAction
                        ? 'bg-amber-50 border-amber-300 hover:bg-amber-100 text-slate-900'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {pair.benefit}
                  </button>
                );
              })}
            </div>
          </div>

          {miniFeedback && (
            <div className="p-3.5 rounded-2xl bg-white border border-sky-200 text-sm sm:text-base font-bold text-slate-900">
              {miniFeedback}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
