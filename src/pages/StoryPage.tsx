import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audio';
import { StorySceneStage } from '../components/illustrations/SceneIllustrations';

export const StoryPage: React.FC = () => {
  const { content, markPageCompleted, replaySignal, resolveCharacterNames } = useApp();
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answeredQuestions, setAnsweredQuestions] = useState<number[]>([]);

  const scenes = content.storyScenes;
  const currentScene = scenes[sceneIdx] ?? scenes[0];
  const matchingQuestion = content.storyQuestions.find((q) => q.afterSceneIndex === sceneIdx);

  const speakCurrentScene = () => {
    setIsPlaying(true);
    const speakerPrefix =
      currentScene.speaker === 'ibu'
        ? `${content.characters.ibu} berkata: `
        : currentScene.speaker === 'adi'
        ? `${content.characters.adi} berkata: `
        : '';
    audioEngine.speak(
      resolveCharacterNames(`${speakerPrefix}${currentScene.narration}`),
      () => setIsPlaying(false)
    );
  };

  useEffect(() => {
    speakCurrentScene();
    return () => {
      audioEngine.stopSpeech();
    };
  }, [sceneIdx]);

  useEffect(() => {
    if (replaySignal > 0) {
      speakCurrentScene();
    }
  }, [replaySignal]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      audioEngine.pauseSpeech();
      setIsPlaying(false);
    } else {
      speakCurrentScene();
    }
  };

  const handleNextScene = () => {
    audioEngine.playClick();
    // If there's an unanswered comprehension question after this scene, prompt it first
    const qIndex = content.storyQuestions.findIndex((q) => q.afterSceneIndex === sceneIdx);
    if (qIndex !== -1 && !answeredQuestions.includes(qIndex)) {
      setActiveQuestionIdx(qIndex);
      setSelectedOption(null);
      audioEngine.speak(resolveCharacterNames(content.storyQuestions[qIndex].question));
      return;
    }

    if (sceneIdx < scenes.length - 1) {
      setSceneIdx((i) => i + 1);
    } else {
      markPageCompleted('story', 3);
    }
  };

  const handlePrevScene = () => {
    audioEngine.playClick();
    if (sceneIdx > 0) {
      setSceneIdx((i) => i - 1);
    }
  };

  const handleAnswerStoryQuestion = (optIdx: number) => {
    if (activeQuestionIdx === null) return;
    const q = content.storyQuestions[activeQuestionIdx];
    setSelectedOption(optIdx);

    if (optIdx === q.correctIndex) {
      audioEngine.playCorrect();
      audioEngine.speak(resolveCharacterNames(q.feedbackCorrect));
      if (!answeredQuestions.includes(activeQuestionIdx)) {
        setAnsweredQuestions((prev) => [...prev, activeQuestionIdx]);
      }
      if (sceneIdx === scenes.length - 1) {
        markPageCompleted('story', 3);
      }
    } else {
      audioEngine.playWrong();
      audioEngine.speak(resolveCharacterNames(q.feedbackWrong));
    }
  };

  const closeQuestionAndAdvance = () => {
    setActiveQuestionIdx(null);
    setSelectedOption(null);
    if (sceneIdx < scenes.length - 1) {
      setSceneIdx((i) => i + 1);
    } else {
      markPageCompleted('story', 3);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-3">
      {/* Header + Scene Indicators */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {resolveCharacterNames(content.storyTitle)}
          </h1>
          <p className="text-sm font-semibold text-sky-700">
            Adegan {sceneIdx + 1} dari {scenes.length}: {resolveCharacterNames(currentScene.title)}
          </p>
        </div>

        {/* Scene Indicator Pills */}
        <div className="flex items-center gap-1.5">
          {scenes.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSceneIdx(idx);
              }}
              className={`h-8 min-w-[32px] px-2 rounded-xl font-bold text-xs tabular-nums transition-colors ${
                idx === sceneIdx
                  ? 'bg-sky-600 text-white'
                  : idx < sceneIdx
                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              title={`Adegan ${idx + 1}: ${s.title}`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Main Animated Story Illustration Stage */}
      <div className="relative h-[270px] sm:h-[330px] w-full rounded-3xl border-2 border-sky-200 overflow-hidden bg-sky-50 shadow-inner">
        <StorySceneStage
          visualKey={currentScene.visualKey}
          adiName={content.characters.adi}
          sariName={content.characters.sari}
          ibuName={content.characters.ibu}
          ayahName={content.characters.ayah}
        />

        {/* Quick Question Trigger if this scene has a comprehension check */}
        {matchingQuestion && (
          <button
            type="button"
            onClick={() => {
              const qIdx = content.storyQuestions.findIndex((q) => q.id === matchingQuestion.id);
              setActiveQuestionIdx(qIdx);
              setSelectedOption(null);
              audioEngine.speak(resolveCharacterNames(matchingQuestion.question));
            }}
            className="absolute top-3 right-3 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md"
          >
            <Sparkles className="w-4 h-4" />
            <span>Tanya Jawab Adegan</span>
          </button>
        )}
      </div>

      {/* Subtitle + Audio & Scene Controls */}
      <div className="bg-sky-50 rounded-2xl border border-sky-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 flex-1">
          <div className="text-xs font-bold text-sky-700">
            {currentScene.speaker === 'ibu'
              ? `Dialog ${content.characters.ibu}`
              : currentScene.speaker === 'adi'
              ? `Dialog ${content.characters.adi}`
              : 'Narasi Cerita'}
          </div>
          <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
            "{resolveCharacterNames(currentScene.narration)}"
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrevScene}
            disabled={sceneIdx === 0}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40 font-bold text-sm flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center gap-1.5"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Jeda' : 'Putar'}</span>
          </button>

          <button
            type="button"
            onClick={speakCurrentScene}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-sky-200 hover:bg-sky-100 text-sky-900 font-bold text-sm flex items-center gap-1.5"
            title="Ulangi Suara Adegan"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi Suara</span>
          </button>

          <button
            type="button"
            onClick={handleNextScene}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm flex items-center gap-1"
          >
            <span>{sceneIdx === scenes.length - 1 ? 'Selesai Cerita' : 'Lanjut Adegan'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Comprehension Question Overlay */}
      {activeQuestionIdx !== null && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-amber-300 max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide">
                Pertanyaan Cerita
              </span>
              <button
                type="button"
                onClick={() =>
                  audioEngine.speak(
                    resolveCharacterNames(content.storyQuestions[activeQuestionIdx].question)
                  )
                }
                className="px-3 py-1.5 rounded-xl bg-sky-100 text-sky-900 text-xs font-bold flex items-center gap-1"
              >
                <Volume2 className="w-4 h-4" />
                <span>Bacakan</span>
              </button>
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              {resolveCharacterNames(content.storyQuestions[activeQuestionIdx].question)}
            </h3>

            <div className="space-y-2.5">
              {content.storyQuestions[activeQuestionIdx].options.map((opt, oIdx) => {
                const isSelected = selectedOption === oIdx;
                const isCorrect =
                  oIdx === content.storyQuestions[activeQuestionIdx].correctIndex;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => handleAnswerStoryQuestion(oIdx)}
                    className={`w-full p-4 rounded-2xl border-2 text-left font-bold text-base transition-colors ${
                      isSelected
                        ? isCorrect
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                          : 'bg-rose-50 border-rose-400 text-rose-900'
                        : 'bg-slate-50 hover:bg-sky-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    {resolveCharacterNames(opt)}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div
                className={`p-4 rounded-2xl font-bold text-sm sm:text-base ${
                  selectedOption === content.storyQuestions[activeQuestionIdx].correctIndex
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                }`}
              >
                {resolveCharacterNames(
                  selectedOption === content.storyQuestions[activeQuestionIdx].correctIndex
                    ? content.storyQuestions[activeQuestionIdx].feedbackCorrect
                    : content.storyQuestions[activeQuestionIdx].feedbackWrong
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActiveQuestionIdx(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm"
              >
                Tutup
              </button>
              {selectedOption === content.storyQuestions[activeQuestionIdx].correctIndex && (
                <button
                  type="button"
                  onClick={closeQuestionAndAdvance}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
                >
                  {sceneIdx < scenes.length - 1 ? 'Lanjut ke Adegan Berikutnya' : 'Selesai'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
