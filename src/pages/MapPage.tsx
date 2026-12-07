import React, { useEffect } from 'react';
import { CheckCircle2, Compass, Star, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LearningMode } from '../types/app';
import { audioEngine } from '../utils/audio';
import { ResilientBackdrop } from '../components/illustrations/SceneIllustrations';

export const MapPage: React.FC = () => {
  const {
    navigateTo,
    progress,
    replaySignal,
    content,
    learningMode,
    setLearningMode,
    activePages,
    resolveCharacterNames,
  } = useApp();

  const introSpeech = resolveCharacterNames(
    'Pilih tahap belajar bersama Adi! Mulai dari cerita, lima materi pokok, latihan terbimbing, hingga kuis evaluasi.'
  );

  useEffect(() => {
    if (replaySignal > 0) {
      audioEngine.speak(introSpeech);
    }
  }, [replaySignal]);

  const stages = [
    {
      title: 'Tahap 2: Cerita & 5 Materi Pokok',
      mode: 'pembelajaran' as const,
      pages: activePages.filter((p) => p.mode === 'pembelajaran' && p.id !== 'cover' && p.id !== 'map'),
    },
    {
      title: 'Tahap 3 & 4: Latihan Terbimbing & Cek Pemahaman',
      mode: 'latihan' as const,
      pages: activePages.filter((p) => p.mode === 'latihan'),
    },
    {
      title: 'Tahap 5: Evaluasi & Tindak Lanjut',
      mode: 'evaluasi' as const,
      pages: activePages.filter((p) => p.mode === 'evaluasi'),
    },
  ];

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Header + 3 Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Peta Alur Direct Instruction (2 × 35 Menit)
          </h1>
          <p className="text-sm text-slate-600">
            Guru dapat memilih mode sesuai waktu mengajar tanpa harus membuka semua fitur tambahan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'pembelajaran', label: 'Pembelajaran' },
                { id: 'latihan', label: 'Latihan' },
                { id: 'evaluasi', label: 'Evaluasi' },
              ] as { id: LearningMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setLearningMode(m.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                  learningMode === m.id
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => audioEngine.speak(introSpeech)}
            className="px-3.5 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs sm:text-sm flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>Dengar Petunjuk</span>
          </button>
        </div>
      </div>

      {/* Main Split: House Visual + Structured Direct Instruction Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 items-stretch">
        <div className="lg:col-span-5 relative rounded-3xl overflow-hidden border-2 border-sky-200 min-h-[260px] bg-sky-100 flex flex-col justify-end">
          <ResilientBackdrop
            src={content.backgrounds.mapImage}
            alt="Peta rumah tiga dimensi keluarga Adi"
            fallbackGradient="from-sky-100 via-amber-50 to-emerald-100"
            className="absolute inset-0"
          />
          <div className="relative z-10 m-3 p-3.5 rounded-2xl bg-white/95 backdrop-blur-xs border border-sky-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-700">
              <Compass className="w-4 h-4" />
              <span>Capaian & Tujuan Pembelajaran</span>
            </div>
            <p className="text-xs font-bold text-slate-900 leading-snug">
              {resolveCharacterNames(content.tujuanPembelajaran)}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3 overflow-y-auto">
          {stages.map((stage) => {
            if (stage.pages.length === 0) return null;
            return (
              <div
                key={stage.title}
                className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-2.5"
              >
                <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                  {stage.title}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {stage.pages.map((page) => {
                    const isDone = progress.completedPages.includes(page.id);
                    return (
                      <button
                        key={page.id}
                        type="button"
                        onClick={() => navigateTo(page.id)}
                        className={`p-3 rounded-xl border-2 text-left flex items-center justify-between gap-2 transition-all ${
                          isDone
                            ? 'bg-emerald-50 border-emerald-300 hover:bg-emerald-100'
                            : 'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-slate-900 truncate">
                            {page.shortLabel}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {page.locationName}
                            {page.optional ? ' · Opsional' : ''}
                          </div>
                        </div>
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <Star className="w-4 h-4 text-slate-300 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
