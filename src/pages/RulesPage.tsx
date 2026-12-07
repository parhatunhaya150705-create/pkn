import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Sparkles, Volume2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RuleCardItem } from '../types/app';
import { audioEngine } from '../utils/audio';
import { RuleIllustration } from '../components/illustrations/SceneIllustrations';

const SAMPLE_STUDENT_RULES = [
  'Merapikan sepatu di rak',
  'Mencuci tangan sebelum makan',
  'Membereskan buku setelah belajar',
  'Membantu Ibu menyapu lantai',
];

export const RulesPage: React.FC = () => {
  const { content, markPageCompleted, replaySignal, resolveCharacterNames, goNext } = useApp();
  const [selectedRule, setSelectedRule] = useState<RuleCardItem | null>(null);
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [answerMode, setAnswerMode] = useState<'none' | 'yes' | 'story'>('none');
  const [customRuleText, setCustomRuleText] = useState('');
  const [sharedRule, setSharedRule] = useState<string | null>(null);

  useEffect(() => {
    if (replaySignal > 0) {
      audioEngine.speak(
        resolveCharacterNames(
          `${content.rulesExplanation1} ${content.rulesExplanation2} Klik gambar untuk mendengar setiap aturan!`
        )
      );
    }
  }, [replaySignal]);

  const handleCardClick = (rule: RuleCardItem) => {
    audioEngine.playClick();
    setSelectedRule(rule);
    audioEngine.speak(resolveCharacterNames(rule.narration));
    if (!visitedIds.includes(rule.id)) {
      const next = [...visitedIds, rule.id];
      setVisitedIds(next);
      if (next.length === content.rulesItems.length) {
        markPageCompleted('rules', 2);
      }
    }
  };

  const handleAnswer = (mode: 'yes' | 'story') => {
    audioEngine.playCorrect();
    setAnswerMode(mode);
    markPageCompleted('rules', 1);
    if (mode === 'yes') {
      audioEngine.speak('Wah, hebat sekali! Kamu anak yang mengenal aturan di rumah.');
    } else {
      audioEngine.speak('Ayo ceritakan aturan apa yang biasa kamu lakukan di rumah!');
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-4">
      {/* Page Title & Explanation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {resolveCharacterNames(content.rulesSectionTitle)}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Klik setiap gambar di bawah ini untuk melihat penjelasan dan mendengar suaranya.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            audioEngine.speak(
              resolveCharacterNames(`${content.rulesExplanation1} ${content.rulesExplanation2}`)
            )
          }
          className="self-start px-4 py-2.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-sm flex items-center gap-2 shrink-0"
        >
          <Volume2 className="w-4 h-4 text-sky-700" />
          <span>Bacakan Pengertian</span>
        </button>
      </div>

      {/* 4 Big Illustrated Rule Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {content.rulesItems.map((rule, idx) => {
          const isVisited = visitedIds.includes(rule.id);
          return (
            <button
              key={rule.id}
              type="button"
              onClick={() => handleCardClick(rule)}
              className={`group rounded-3xl border-2 p-3 text-left flex flex-col gap-2.5 transition-all hover:-translate-y-1 hover:shadow-md ${
                isVisited
                  ? 'bg-emerald-50/70 border-emerald-300'
                  : 'bg-white border-sky-200 hover:border-sky-400'
              }`}
            >
              <div className="w-full h-40 rounded-2xl overflow-hidden">
                <RuleIllustration visualKey={rule.visualKey} />
              </div>
              <div className="flex items-start justify-between gap-2 px-1">
                <div>
                  <span className="text-xs font-bold text-sky-700">Aturan {idx + 1}</span>
                  <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 leading-snug">
                    {resolveCharacterNames(rule.title)}
                  </h2>
                </div>
                {isVisited && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-1" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Core Concept + Interactive Class Question */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        <div className="lg:col-span-7 bg-sky-50 rounded-2xl border border-sky-200 p-4 flex flex-col justify-center gap-2">
          <p className="text-sm sm:text-base font-bold text-slate-900">
            {resolveCharacterNames(content.rulesExplanation1)}
          </p>
          <p className="text-sm sm:text-base font-medium text-sky-900">
            {resolveCharacterNames(content.rulesExplanation2)}
          </p>
        </div>

        <div className="lg:col-span-5 bg-amber-50 rounded-2xl border border-amber-200 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="font-display font-bold text-base sm:text-lg text-slate-900">
              Apakah kalian memiliki aturan di rumah?
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleAnswer('yes')}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-colors ${
                answerMode === 'yes'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white hover:bg-emerald-50 text-slate-800 border border-amber-300'
              }`}
            >
              Ya, ada!
            </button>
            {content.features.enableStorytellingPrompt && (
              <button
                type="button"
                onClick={() => handleAnswer('story')}
                className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-colors ${
                  answerMode === 'story'
                    ? 'bg-sky-600 text-white'
                    : 'bg-white hover:bg-sky-50 text-slate-800 border border-amber-300'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                <span>Aku ingin bercerita!</span>
              </button>
            )}
          </div>

          {answerMode === 'yes' && (
            <div className="text-sm font-bold text-emerald-800 bg-white px-3 py-2 rounded-xl border border-emerald-200 flex items-center justify-between gap-2">
              <span>Hebat! Mematuhi aturan di rumah membuat keluarga rukun.</span>
              <button
                type="button"
                onClick={goNext}
                className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs shrink-0"
              >
                Lanjut
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Enlarged Spotlight Modal when Rule Card clicked */}
      {selectedRule && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedRule(null)}
        >
          <div
            className="bg-white rounded-3xl border-2 border-sky-200 max-w-xl w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold text-slate-900">
                {resolveCharacterNames(selectedRule.title)}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedRule(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="h-60 w-full rounded-2xl overflow-hidden border border-sky-100">
              <RuleIllustration visualKey={selectedRule.visualKey} animated />
            </div>

            <p className="text-base sm:text-lg font-medium text-slate-700 bg-sky-50 p-4 rounded-2xl">
              {resolveCharacterNames(selectedRule.description)}
            </p>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => audioEngine.speak(resolveCharacterNames(selectedRule.narration))}
                className="px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-sm flex items-center gap-2"
              >
                <Volume2 className="w-4 h-4" />
                <span>Putar Suara Lagi</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRule(null)}
                className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm"
              >
                Mengerti!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Storytelling Prompt Modal */}
      {answerMode === 'story' && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAnswerMode('none')}
        >
          <div
            className="bg-white rounded-3xl border-2 border-amber-200 max-w-lg w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold text-slate-900">
                Aturan apa yang biasa kamu lakukan di rumah?
              </h3>
              <button
                type="button"
                onClick={() => setAnswerMode('none')}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600">
              Kamu bisa menceritakannya langsung di kelas, memilih contoh di bawah, atau menuliskannya!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SAMPLE_STUDENT_RULES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    audioEngine.playCorrect();
                    setSharedRule(item);
                    audioEngine.speak(`Bagus sekali! ${item} adalah kebiasaan anak yang tertib.`);
                  }}
                  className={`p-3 rounded-xl border text-left text-sm font-bold transition-colors ${
                    sharedRule === item
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-sky-50 hover:bg-sky-100 text-slate-800 border-sky-200'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Atau ketik aturanmu di sini..."
                value={customRuleText}
                onChange={(e) => setCustomRuleText(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (customRuleText.trim()) {
                    audioEngine.playCorrect();
                    setSharedRule(customRuleText.trim());
                    audioEngine.speak(`Hebat! ${customRuleText.trim()} adalah aturan yang baik.`);
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-sm"
              >
                Ceritakan
              </button>
            </div>

            {sharedRule && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Hebat! Kamu sudah berbagi tentang: "{sharedRule}"</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAnswerMode('none')}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-800 font-bold text-sm"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  setAnswerMode('none');
                  goNext();
                }}
                className="px-5 py-2 rounded-xl bg-sky-600 text-white font-bold text-sm"
              >
                Lanjut
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
