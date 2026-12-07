import React, { useEffect, useState } from 'react';
import { ArrowRightLeft, CheckCircle2, HelpCircle, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import { BeforeAfterVisual } from '../components/illustrations/ConceptVisuals';

export const ImportancePage: React.FC = () => {
  const { content, markPageCompleted, replaySignal, resolveCharacterNames } = useApp();
  const [toggledIds, setToggledIds] = useState<Record<string, boolean>>({});
  const [answer, setAnswer] = useState<'important' | 'not-important' | null>(null);

  useEffect(() => {
    if (replaySignal > 0) {
      audioEngine.speak(
        'Mengapa aturan itu penting? Klik setiap gambar untuk melihat perubahan sebelum dan sesudah mematuhi aturan!'
      );
    }
  }, [replaySignal]);

  const handleToggleCard = (id: string, narration: string) => {
    audioEngine.playClick();
    const nextState = !toggledIds[id];
    setToggledIds((prev) => ({ ...prev, [id]: nextState }));
    if (nextState) {
      audioEngine.speak(resolveCharacterNames(narration));
    }
    const allCount = Object.values({ ...toggledIds, [id]: nextState }).filter(Boolean).length;
    if (allCount >= 2) {
      markPageCompleted('importance', 2);
    }
  };

  const handleQuestionAnswer = (choice: 'important' | 'not-important') => {
    setAnswer(choice);
    if (choice === 'important') {
      audioEngine.playCorrect();
      markPageCompleted('importance', 2);
      audioEngine.speak('Hebat! Aturan membantu kita hidup tertib, aman, dan nyaman.');
    } else {
      audioEngine.playWrong();
      audioEngine.speak('Yuk, kita pikirkan lagi. Aturan membantu menjaga kita dan keluarga.');
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {content.importanceTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Klik setiap gambar untuk membandingkan keadaan sebelum dan sesudah mematuhi aturan!
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            audioEngine.speak(
              'Aturan membantu rumah menjadi tertib, menjaga keselamatan, membuat kegiatan teratur, dan membuat keluarga nyaman.'
            )
          }
          className="px-4 py-2 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-sm flex items-center gap-2"
        >
          <Volume2 className="w-4 h-4" />
          <span>Dengar Ringkasan</span>
        </button>
      </div>

      {/* 4 Before / After Interactive Comparison Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {content.beforeAfterItems.map((item) => {
          const isAfter = Boolean(toggledIds[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleToggleCard(item.id, item.narration)}
              className={`rounded-3xl border-2 p-3 text-left flex flex-col justify-between gap-2.5 transition-all hover:shadow-md ${
                isAfter
                  ? 'bg-emerald-50/70 border-emerald-400'
                  : 'bg-white border-amber-200 hover:border-sky-400'
              }`}
            >
              <BeforeAfterVisual visualKey={item.visualKey} isAfter={isAfter} />

              <div className="space-y-1.5 px-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-extrabold px-2 py-0.5 rounded-md ${
                      isAfter
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-200 text-amber-950'
                    }`}
                  >
                    {isAfter ? 'Sesudah Patuh' : 'Sebelum Patuh'}
                  </span>
                  <span className="text-xs font-bold text-sky-700 flex items-center gap-1">
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Ubah</span>
                  </span>
                </div>

                <h2 className="font-display font-bold text-base text-slate-900">
                  {isAfter ? item.afterLabel : item.beforeLabel}
                </h2>

                <p className="text-xs sm:text-sm font-medium text-slate-700">
                  {isAfter ? item.explanation : 'Klik gambar untuk melihat perubahannya!'}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Comprehension Question */}
      <div className="bg-sky-50 rounded-2xl border-2 border-sky-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-display font-extrabold text-lg sm:text-xl text-slate-900">
            <HelpCircle className="w-5 h-5 text-sky-600 shrink-0" />
            <span>Menurutmu, apakah aturan di rumah penting?</span>
          </div>
          {answer === 'important' && (
            <p className="text-sm sm:text-base font-bold text-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Hebat! Aturan membantu kita hidup tertib, aman, dan nyaman.</span>
            </p>
          )}
          {answer === 'not-important' && (
            <p className="text-sm sm:text-base font-bold text-amber-900">
              Yuk, kita pikirkan lagi. Aturan membantu menjaga kita dan keluarga.
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleQuestionAnswer('important')}
            className={`min-h-[48px] px-5 py-2.5 rounded-2xl font-bold text-base transition-colors ${
              answer === 'important'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white hover:bg-emerald-50 text-slate-800 border-2 border-emerald-300'
            }`}
          >
            Sangat penting!
          </button>
          <button
            type="button"
            onClick={() => handleQuestionAnswer('not-important')}
            className={`min-h-[48px] px-5 py-2.5 rounded-2xl font-bold text-base transition-colors ${
              answer === 'not-important'
                ? 'bg-amber-500 text-white'
                : 'bg-white hover:bg-amber-50 text-slate-800 border-2 border-slate-200'
            }`}
          >
            Tidak penting.
          </button>
        </div>
      </div>
    </div>
  );
};
