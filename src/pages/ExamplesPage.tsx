import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import { BehaviorCardVisual } from '../components/illustrations/ConceptVisuals';

export const ExamplesPage: React.FC = () => {
  const { content, markPageCompleted, replaySignal, resolveCharacterNames } = useApp();
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [activeExampleIdx, setActiveExampleIdx] = useState<number>(0);
  const [studentHabit, setStudentHabit] = useState('');
  const [savedHabit, setSavedHabit] = useState<string | null>(null);

  const activeItem = content.exampleItems[activeExampleIdx] ?? content.exampleItems[0];

  useEffect(() => {
    if (replaySignal > 0) {
      audioEngine.speak(resolveCharacterNames(content.examplesSubtitle));
    }
  }, [replaySignal]);

  const handleSelectExample = (idx: number) => {
    const item = content.exampleItems[idx];
    setActiveExampleIdx(idx);
    audioEngine.playClick();
    audioEngine.speak(resolveCharacterNames(item.narration));
    if (!checkedIds.includes(item.id)) {
      const next = [...checkedIds, item.id];
      setCheckedIds(next);
      if (next.length >= 4) {
        markPageCompleted('examples', 2);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {resolveCharacterNames(content.examplesTitle)}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            {resolveCharacterNames(content.examplesSubtitle)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => audioEngine.speak(resolveCharacterNames(activeItem.narration))}
          className="px-4 py-2 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-sm flex items-center gap-2"
        >
          <Volume2 className="w-4 h-4" />
          <span>Bacakan Contoh</span>
        </button>
      </div>

      {/* 6 Concrete Examples Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {content.exampleItems.map((ex, idx) => {
          const isActive = idx === activeExampleIdx;
          const isChecked = checkedIds.includes(ex.id);
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => handleSelectExample(idx)}
              className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 transition-all ${
                isActive
                  ? 'bg-sky-50 border-sky-500 shadow-sm'
                  : isChecked
                  ? 'bg-emerald-50/70 border-emerald-300'
                  : 'bg-white border-slate-200 hover:border-sky-300'
              }`}
            >
              <BehaviorCardVisual visualKey={ex.visualKey} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold text-base text-slate-900 leading-snug">
                  {resolveCharacterNames(ex.title)}
                </div>
                <div className="text-xs font-semibold text-emerald-700 mt-0.5">
                  {resolveCharacterNames(ex.benefitNote)}
                </div>
              </div>
              {isChecked && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Spotlight Detail + CP "Menunjukkan & Menceritakan" Interaction */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6 bg-emerald-50 rounded-2xl border border-emerald-200 p-4 flex items-center gap-4">
          <BehaviorCardVisual visualKey={activeItem.visualKey} size="md" />
          <div className="space-y-1">
            <div className="text-xs font-extrabold text-emerald-800 uppercase tracking-wide">
              Perilaku Tertib di Rumah
            </div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              {resolveCharacterNames(activeItem.title)}
            </h2>
            <p className="text-sm sm:text-base text-slate-700 font-medium">
              {resolveCharacterNames(activeItem.description)}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 bg-amber-50 rounded-2xl border border-amber-200 p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center gap-2 font-display font-bold text-base text-slate-900">
            <MessageCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>Ayo Ceritakan! Perilaku tertib apa yang biasa kamu lakukan di rumah?</span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Contoh: Aku merapikan sepatu setelah pulang..."
              value={studentHabit}
              onChange={(e) => setStudentHabit(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl border border-amber-300 bg-white text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (studentHabit.trim()) {
                  audioEngine.playCorrect();
                  setSavedHabit(studentHabit.trim());
                  markPageCompleted('examples', 2);
                  audioEngine.speak(`Hebat! ${studentHabit.trim()} adalah contoh perilaku tertib di rumah.`);
                } else {
                  audioEngine.playCorrect();
                  setSavedHabit(activeItem.title);
                  markPageCompleted('examples', 2);
                  audioEngine.speak(`Bagus! Aku juga suka melakukan: ${activeItem.title}.`);
                }
              }}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shrink-0"
            >
              Ceritakan
            </button>
          </div>

          {savedHabit && (
            <div className="text-xs sm:text-sm font-bold text-emerald-900 bg-white px-3 py-1.5 rounded-xl border border-emerald-200">
              Bagus sekali! Sikap tertibmu: "{savedHabit}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
