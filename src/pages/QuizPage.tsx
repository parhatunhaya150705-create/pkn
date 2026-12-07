import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Star,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import { ILLUSTRATION_PATHS } from '../data/defaultContent';
import { ResilientBackdrop } from '../components/illustrations/SceneIllustrations';

const LETTERS = ['A', 'B', 'C', 'D'];

export const QuizPage: React.FC = () => {
  const {
    content,
    setQuizScore,
    markPageCompleted,
    navigateTo,
    replaySignal,
    resolveCharacterNames,
  } = useApp();

  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);

  const questions = content.quizQuestions;
  const currentQ = questions[qIdx] ?? questions[0];
  const selectedOpt = answers[qIdx];
  const hasAnswered = selectedOpt !== undefined;

  const correctCount = questions.reduce(
    (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const totalScore = correctCount * 10;

  const speakCurrentQuestion = () => {
    const text = `Soal nomor ${qIdx + 1}. ${currentQ.question} Pilihan jawaban: ${currentQ.options
      .map((o, i) => `${LETTERS[i]}. ${o}`)
      .join(' ')}`;
    audioEngine.speak(resolveCharacterNames(text));
  };

  const resetQuiz = () => {
    audioEngine.playClick();
    setQIdx(0);
    setAnswers({});
    setFinished(false);
  };

  useEffect(() => {
    if (replaySignal > 0) resetQuiz();
  }, [replaySignal]);

  const handleSelectOption = (optIdx: number) => {
    if (hasAnswered) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
    const isCorrect = optIdx === currentQ.correctIndex;
    if (isCorrect) {
      audioEngine.playCorrect();
      audioEngine.speak(resolveCharacterNames(`Benar! ${currentQ.explanation}`));
    } else {
      audioEngine.playWrong();
      audioEngine.speak(resolveCharacterNames(`Yuk belajar bersama! ${currentQ.explanation}`));
    }
  };

  const handleNext = () => {
    audioEngine.playClick();
    if (qIdx < questions.length - 1) {
      setQIdx((i) => i + 1);
    } else {
      setFinished(true);
      setQuizScore(totalScore);
      markPageCompleted('quiz', correctCount >= 7 ? 5 : 3);
      audioEngine.playVictory();
      audioEngine.speak(`Kuis selesai! Nilaimu adalah ${totalScore}.`);
    }
  };

  const getEncouragingMessage = (scoreVal: number) => {
    if (scoreVal >= 90) return 'Hebat! Kamu sudah memahami aturan di rumah!';
    if (scoreVal >= 70) return 'Bagus! Kamu sudah belajar banyak. Yuk, ulangi beberapa materi!';
    return 'Tidak apa-apa! Yuk, belajar dan bermain lagi bersama Adi!';
  };

  if (finished) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 py-4">
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-sky-400 shadow-md bg-white">
            <ResilientBackdrop
              src={ILLUSTRATION_PATHS.charAdiConfident}
              alt={content.characters.adi}
              className="object-top"
            />
          </div>
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-amber-400 shadow-md bg-white">
            <ResilientBackdrop
              src={ILLUSTRATION_PATHS.charSariHappy}
              alt={content.characters.sari}
              className="object-top"
            />
          </div>
        </div>

        <div className="space-y-2 max-w-xl">
          <div className="text-sm font-extrabold text-sky-700 uppercase tracking-wide">
            Hasil Kuis Evaluasi
          </div>
          <div className="font-display text-5xl font-extrabold text-amber-500 tabular-nums">
            {totalScore} <span className="text-2xl text-slate-500">/ 100</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {resolveCharacterNames(getEncouragingMessage(totalScore))}
          </h2>
          <p className="text-base text-slate-600 font-medium">
            Kamu menjawab benar {correctCount} dari {questions.length} soal.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              className={`w-8 h-8 ${
                s <= Math.max(1, Math.ceil(correctCount / 2))
                  ? 'fill-amber-400 text-amber-500'
                  : 'text-slate-300'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={resetQuiz}
            className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base flex items-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Ulangi Kuis</span>
          </button>

          {content.features.showReflection ? (
            <button
              type="button"
              onClick={() => navigateTo('reflection')}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-base flex items-center gap-2 shadow-sm"
            >
              <Award className="w-5 h-5" />
              <span>Lanjut ke Refleksi</span>
            </button>
          ) : content.features.showCertificate ? (
            <button
              type="button"
              onClick={() => navigateTo('certificate')}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-base flex items-center gap-2 shadow-sm"
            >
              <Award className="w-5 h-5" />
              <span>Buka Sertifikat</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateTo('map')}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base flex items-center gap-2 shadow-sm"
            >
              <span>Kembali ke Peta Belajar</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between gap-4">
      {/* Header + Progress Bar */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {content.quizTitle}
            </h1>
            <p className="text-sm font-semibold text-sky-700 tabular-nums">
              Soal {qIdx + 1} dari {questions.length} · Skor Sementara: {totalScore}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={speakCurrentQuestion}
              className="px-4 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              <span>Bacakan Soal</span>
            </button>
            <button
              type="button"
              onClick={resetQuiz}
              className="px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulangi</span>
            </button>
          </div>
        </div>

        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
          <div
            className="h-full bg-sky-600 transition-all duration-300"
            style={{ width: `${((qIdx + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-sky-50/70 rounded-3xl border-2 border-sky-200 p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-center">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
          {qIdx + 1}. {resolveCharacterNames(currentQ.question)}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQ.options.map((opt, oIdx) => {
            const isPicked = selectedOpt === oIdx;
            const isCorrect = oIdx === currentQ.correctIndex;

            let cardStyle =
              'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50 text-slate-900';
            if (hasAnswered) {
              if (isCorrect) {
                cardStyle = 'bg-emerald-100 border-emerald-500 text-emerald-950';
              } else if (isPicked) {
                cardStyle = 'bg-rose-50 border-rose-400 text-rose-900';
              } else {
                cardStyle = 'bg-white/70 border-slate-200 text-slate-500';
              }
            }

            return (
              <button
                key={oIdx}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(oIdx)}
                className={`p-4 rounded-2xl border-2 text-left font-bold text-base sm:text-lg flex items-center gap-3 transition-all ${cardStyle}`}
              >
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-extrabold text-base shrink-0 ${
                    hasAnswered && isCorrect
                      ? 'bg-emerald-600 text-white'
                      : hasAnswered && isPicked
                      ? 'bg-rose-500 text-white'
                      : 'bg-sky-100 text-sky-900'
                  }`}
                >
                  {LETTERS[oIdx]}
                </span>
                <span className="flex-1">{resolveCharacterNames(opt)}</span>
              </button>
            );
          })}
        </div>

        {/* Instant Explanation After Selecting */}
        {hasAnswered && (
          <div
            className={`p-4 rounded-2xl border flex items-start gap-2.5 font-bold text-sm sm:text-base ${
              selectedOpt === currentQ.correctIndex
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <div>
                {selectedOpt === currentQ.correctIndex
                  ? 'Hebat! Jawabanmu benar (+10 poin).'
                  : 'Hampir tepat! Yuk lihat penjelasannya:'}
              </div>
              <p className="font-medium mt-0.5">
                {resolveCharacterNames(currentQ.explanation)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Quiz Navigation Controls */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setQIdx((i) => Math.max(0, i - 1))}
          disabled={qIdx === 0}
          className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 font-bold text-sm flex items-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Soal Sebelumnya</span>
        </button>

        <button
          type="button"
          disabled={!hasAnswered}
          onClick={handleNext}
          className="px-6 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-45 text-white font-bold text-base flex items-center gap-1.5 shadow-sm"
        >
          <span>{qIdx === questions.length - 1 ? 'Lihat Hasil Kuis' : 'Soal Berikutnya'}</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
