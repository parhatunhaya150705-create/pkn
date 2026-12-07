import React, { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, Lightbulb, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import { BehaviorCardVisual } from '../components/illustrations/ConceptVisuals';

export const ConsequencesPage: React.FC = () => {
  const { content, markPageCompleted, replaySignal, resolveCharacterNames } = useApp();
  const [activeIdx, setActiveIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showChoices, setShowChoices] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [solvedIndices, setSolvedIndices] = useState<number[]>([]);

  const item = content.consequenceItems[activeIdx] ?? content.consequenceItems[0];

  useEffect(() => {
    if (replaySignal > 0) {
      setShowHint(false);
      setShowChoices(false);
      setSelectedChoice(null);
      audioEngine.speak(
        resolveCharacterNames(
          `Jika ${item.problemTitle}, akibatnya ${item.consequenceText}. Apa yang sebaiknya dilakukan?`
        )
      );
    }
  }, [replaySignal]);

  const selectScenario = (idx: number) => {
    audioEngine.playClick();
    setActiveIdx(idx);
    setShowHint(false);
    setShowChoices(false);
    setSelectedChoice(null);
    const chosen = content.consequenceItems[idx];
    audioEngine.speak(
      resolveCharacterNames(
        `${chosen.problemTitle}. Akibatnya: ${chosen.consequenceText}. Apa yang sebaiknya dilakukan?`
      )
    );
  };

  const handleSolutionPick = (optIdx: number) => {
    setSelectedChoice(optIdx);
    const chosen = item.solutionOptions[optIdx];
    if (chosen.isCorrect) {
      audioEngine.playCorrect();
      audioEngine.speak(resolveCharacterNames(chosen.feedback));
      if (!solvedIndices.includes(activeIdx)) {
        const next = [...solvedIndices, activeIdx];
        setSolvedIndices(next);
        if (next.length >= 3) {
          markPageCompleted('consequences', 2);
        }
      }
    } else {
      audioEngine.playWrong();
      audioEngine.speak(resolveCharacterNames(chosen.feedback));
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {content.consequencesTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Pelajari akibat jika aturan tidak dilakukan dan temukan solusi yang baik!
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            audioEngine.speak(
              resolveCharacterNames(
                `${item.problemTitle}. Akibatnya: ${item.consequenceText}. Apa yang sebaiknya dilakukan?`
              )
            )
          }
          className="px-4 py-2 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-sm flex items-center gap-2"
        >
          <Volume2 className="w-4 h-4" />
          <span>Dengar Situasi</span>
        </button>
      </div>

      {/* 5 Scenario Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {content.consequenceItems.map((con, idx) => {
          const isActive = idx === activeIdx;
          const isSolved = solvedIndices.includes(idx);
          return (
            <button
              key={con.id}
              type="button"
              onClick={() => selectScenario(idx)}
              className={`p-3 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 ${
                isActive
                  ? 'bg-sky-600 border-sky-700 text-white shadow-sm'
                  : isSolved
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-white border-slate-200 hover:border-sky-300 text-slate-800'
              }`}
            >
              <span className="font-bold text-xs sm:text-sm leading-tight">
                {idx + 1}. {resolveCharacterNames(con.problemTitle)}
              </span>
              {isSolved && (
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-emerald-600'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Consequence & Solution Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 items-stretch">
        <div className="lg:col-span-5 bg-amber-50 rounded-3xl border-2 border-amber-200 p-5 flex flex-col items-center justify-center text-center gap-4">
          <BehaviorCardVisual visualKey={item.visualKey} size="lg" />
          <div className="space-y-1.5">
            <div className="text-xs font-extrabold text-amber-800 uppercase tracking-wide">
              Jika Aturan Dilupakan
            </div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              {resolveCharacterNames(item.problemTitle)}
            </h2>
            <p className="text-lg font-bold text-rose-700 bg-white px-4 py-2 rounded-2xl border border-rose-200">
              {resolveCharacterNames(item.consequenceText)}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-sky-50/70 rounded-3xl border-2 border-sky-200 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              <HelpCircle className="w-6 h-6 text-sky-600" />
              <span>Apa yang sebaiknya dilakukan?</span>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setShowChoices(true);
                  audioEngine.speak('Pilih solusi yang paling tepat!');
                }}
                className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-sm"
              >
                Aku tahu!
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setShowHint(true);
                  audioEngine.speak(resolveCharacterNames(item.hintText));
                }}
                className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-base flex items-center gap-2"
              >
                <Lightbulb className="w-5 h-5" />
                <span>Berikan petunjuk</span>
              </button>
            </div>

            {showHint && (
              <div className="p-3.5 rounded-2xl bg-amber-100 border border-amber-300 text-amber-950 text-sm sm:text-base font-semibold">
                {resolveCharacterNames(item.hintText)}
              </div>
            )}

            {showChoices && (
              <div className="space-y-2.5 pt-2">
                {item.solutionOptions.map((opt, idx) => {
                  const isPicked = selectedChoice === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSolutionPick(idx)}
                      className={`w-full p-4 rounded-2xl border-2 text-left font-bold text-base transition-colors ${
                        isPicked
                          ? opt.isCorrect
                            ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                            : 'bg-rose-50 border-rose-400 text-rose-900'
                          : 'bg-white hover:bg-sky-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      {resolveCharacterNames(opt.label)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selectedChoice !== null && (
            <div
              className={`p-4 rounded-2xl font-bold text-sm sm:text-base ${
                item.solutionOptions[selectedChoice].isCorrect
                  ? 'bg-emerald-100 border border-emerald-300 text-emerald-950'
                  : 'bg-amber-100 border border-amber-300 text-amber-950'
              }`}
            >
              {resolveCharacterNames(item.solutionOptions[selectedChoice].feedback)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
