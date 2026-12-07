import React, { useState } from 'react';
import { Award, CheckCircle2, Image as ImageIcon, Mic, Sparkles, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import {
  BehaviorCardVisual,
  FeelingCharacterFace,
} from '../components/illustrations/ConceptVisuals';

const PICTURE_CHOICES = [
  { key: 'wash-hands', label: 'Mencuci tangan sebelum makan' },
  { key: 'tidy-toys', label: 'Membereskan mainan' },
  { key: 'ask-permission', label: 'Meminta izin kepada orang tua' },
  { key: 'sleep-on-time', label: 'Tidur tepat waktu' },
];

export const ReflectionPage: React.FC = () => {
  const {
    content,
    progress,
    setReflectionFeeling,
    setReflectionAnswer,
    markPageCompleted,
    navigateTo,
    resolveCharacterNames,
  } = useApp();

  const [mode, setMode] = useState<'lisan' | 'gambar' | 'perasaan'>('lisan');
  const [activeQ, setActiveQ] = useState(0);
  const [pickedPictures, setPickedPictures] = useState<string[]>([]);

  const handleTogglePicture = (key: string, label: string) => {
    audioEngine.playCorrect();
    setPickedPictures((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
    setReflectionAnswer(activeQ, label);
    markPageCompleted('reflection', 2);
  };

  const handleFeeling = (feeling: 'paham' | 'cukup' | 'belajar-lagi', label: string) => {
    audioEngine.playCorrect();
    setReflectionFeeling(feeling);
    markPageCompleted('reflection', 2);
    audioEngine.speak(`${label}. ${content.reflectionClosingMessage}`);
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {content.reflectionTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Pilih cara menjawab refleksi bersama guru dan teman-teman!
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setMode('lisan');
            }}
            className={`px-4 py-2 rounded-2xl font-bold text-sm flex items-center gap-1.5 ${
              mode === 'lisan'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>Menjawab Lisan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setMode('gambar');
            }}
            className={`px-4 py-2 rounded-2xl font-bold text-sm flex items-center gap-1.5 ${
              mode === 'gambar'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Memilih Gambar</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setMode('perasaan');
            }}
            className={`px-4 py-2 rounded-2xl font-bold text-sm flex items-center gap-1.5 ${
              mode === 'perasaan'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Ikon Perasaan</span>
          </button>
        </div>
      </div>

      {/* 5 Reflection Questions Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        <div className="lg:col-span-5 space-y-2">
          {content.reflectionQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setActiveQ(idx);
                audioEngine.speak(resolveCharacterNames(q));
              }}
              className={`w-full p-3.5 rounded-2xl border-2 text-left font-bold text-sm sm:text-base flex items-center justify-between gap-2 transition-colors ${
                activeQ === idx
                  ? 'bg-sky-600 border-sky-700 text-white'
                  : 'bg-white border-slate-200 hover:border-sky-300 text-slate-800'
              }`}
            >
              <span>
                {idx + 1}. {resolveCharacterNames(q)}
              </span>
              {progress.reflectionAnswers[idx] && (
                <CheckCircle2
                  className={`w-5 h-5 shrink-0 ${
                    activeQ === idx ? 'text-white' : 'text-emerald-600'
                  }`}
                />
              )}
            </button>
          ))}
        </div>

        {/* Interactive Response Panel */}
        <div className="lg:col-span-7 bg-sky-50/70 rounded-3xl border-2 border-sky-200 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              {resolveCharacterNames(content.reflectionQuestions[activeQ])}
            </h2>
            <button
              type="button"
              onClick={() =>
                audioEngine.speak(resolveCharacterNames(content.reflectionQuestions[activeQ]))
              }
              className="p-2.5 rounded-xl bg-white border border-sky-200 text-sky-900 shrink-0"
              title="Bacakan Pertanyaan"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {mode === 'lisan' && (
            <div className="space-y-3">
              <p className="text-sm text-slate-600 font-medium">
                Jawablah pertanyaan ini secara lisan di depan kelas, atau catat ringkasan jawabanmu:
              </p>
              <textarea
                rows={3}
                placeholder="Tulis jawaban singkat murid (opsional)..."
                value={progress.reflectionAnswers[activeQ] || ''}
                onChange={(e) => {
                  setReflectionAnswer(activeQ, e.target.value);
                  markPageCompleted('reflection', 2);
                }}
                className="w-full p-3.5 rounded-2xl border border-sky-200 bg-white text-base"
              />
              <button
                type="button"
                onClick={() => {
                  audioEngine.playCorrect();
                  setReflectionAnswer(activeQ, 'Sudah dijawab secara lisan di kelas');
                  markPageCompleted('reflection', 2);
                }}
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
              >
                Tandai Sudah Menjawab Lisan
              </button>
            </div>
          )}

          {mode === 'gambar' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PICTURE_CHOICES.map((pic) => {
                const picked = pickedPictures.includes(pic.key);
                return (
                  <button
                    key={pic.key}
                    type="button"
                    onClick={() => handleTogglePicture(pic.key, pic.label)}
                    className={`p-3 rounded-2xl border-2 flex items-center gap-3 text-left transition-all ${
                      picked
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                        : 'bg-white border-slate-200 hover:border-sky-400 text-slate-900'
                    }`}
                  >
                    <BehaviorCardVisual visualKey={pic.key} size="sm" />
                    <span className="font-bold text-sm sm:text-base">{pic.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {mode === 'perasaan' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: 'paham' as const, label: 'Aku sudah paham' },
                { key: 'cukup' as const, label: 'Aku cukup paham' },
                { key: 'belajar-lagi' as const, label: 'Aku ingin belajar lagi' },
              ].map((item) => {
                const isPicked = progress.reflectionFeeling === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleFeeling(item.key, item.label)}
                    className={`p-4 rounded-2xl border-2 flex flex-col items-center text-center gap-2.5 transition-all ${
                      isPicked
                        ? 'bg-white border-sky-600 ring-2 ring-sky-200 shadow-md'
                        : 'bg-white/90 border-slate-200 hover:border-sky-400'
                    }`}
                  >
                    <FeelingCharacterFace type={item.key} className="w-16 h-16" />
                    <span className="font-display font-bold text-base text-slate-900">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <span className="font-display font-bold text-base text-amber-950">
              "{content.reflectionClosingMessage}"
            </span>
            {content.features.showCertificate ? (
              <button
                type="button"
                onClick={() => {
                  markPageCompleted('reflection', 2);
                  navigateTo('certificate');
                }}
                className="px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm flex items-center gap-2"
              >
                <Award className="w-4 h-4" />
                <span>Buka Sertifikat</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  markPageCompleted('reflection', 2);
                  navigateTo('map');
                }}
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm"
              >
                Selesai & Kembali ke Peta
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
