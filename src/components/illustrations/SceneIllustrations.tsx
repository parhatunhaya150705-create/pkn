import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ILLUSTRATION_PATHS } from '../../data/defaultContent';

interface BackdropProps {
  src: string;
  alt: string;
  fallbackGradient?: string;
  className?: string;
}

export const ResilientBackdrop: React.FC<BackdropProps> = ({
  src,
  alt,
  fallbackGradient = 'from-sky-100 via-amber-50 to-emerald-100',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${fallbackGradient} ${className}`}
        aria-label={alt}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};

export const RuleIllustration: React.FC<{
  visualKey: 'wash-hands' | 'tidy-toys' | 'ask-permission' | 'sleep-on-time';
  animated?: boolean;
}> = ({ visualKey, animated = false }) => {
  const { resolveCharacterNames } = useApp();

  const ruleMedia: Record<
    'wash-hands' | 'tidy-toys' | 'ask-permission' | 'sleep-on-time',
    { src: string; alt: string; badge?: string }
  > = {
    'wash-hands': {
      src: ILLUSTRATION_PATHS.actWashHands,
      alt: resolveCharacterNames('Adi mencuci tangan pakai sabun di wastafel sebelum makan'),
    },
    'tidy-toys': {
      src: ILLUSTRATION_PATHS.actTidyToys,
      alt: resolveCharacterNames('Adi membereskan mainan ke dalam kotak mainan'),
    },
    'ask-permission': {
      src: ILLUSTRATION_PATHS.actAskPermission,
      alt: resolveCharacterNames('Adi meminta izin dan berpamitan kepada Ibu sebelum bermain'),
    },
    'sleep-on-time': {
      src: ILLUSTRATION_PATHS.actSleepOntime,
      alt: resolveCharacterNames('Adi tidur tepat waktu pukul sembilan malam'),
      badge: '21:00',
    },
  };

  const media = ruleMedia[visualKey];

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-sky-50">
      <ResilientBackdrop
        src={media.src}
        alt={media.alt}
        className={`transition-transform duration-700 ${
          animated ? 'scale-[1.03]' : 'group-hover:scale-105'
        }`}
      />
      {media.badge && (
        <div className="absolute top-2.5 left-2.5 bg-white/95 text-indigo-950 text-xs font-extrabold px-2.5 py-1 rounded-lg shadow-sm tabular-nums border border-indigo-100">
          {media.badge}
        </div>
      )}
    </div>
  );
};

export const StorySceneStage: React.FC<{
  visualKey: string;
  adiName: string;
  sariName: string;
  ibuName: string;
  ayahName: string;
}> = ({ visualKey, adiName, sariName, ibuName, ayahName }) => {
  const { content } = useApp();

  const sceneConfig: Record<
    string,
    { src: string; alt: string; speech?: string; speechTone?: 'light' | 'sky' | 'rose'; showFamilyBar?: boolean }
  > = {
    'family-home': {
      src: content.backgrounds.coverImage,
      alt: `Keluarga ${adiName}, ${sariName}, ${ibuName}, dan ${ayahName} di depan rumah`,
      showFamilyBar: true,
    },
    'adi-playing': {
      src: ILLUSTRATION_PATHS.storyAdiPlaying,
      alt: `${adiName} bermain mobil-mobilan di ruang tamu yang cerah`,
    },
    'ibu-calling': {
      src: ILLUSTRATION_PATHS.storyIbuCalling,
      alt: `${ibuName} memanggil ${adiName} ke meja makan sementara mainan tertinggal`,
      speech: `"${adiName}, ayo makan!"`,
      speechTone: 'light',
    },
    'toys-scattered': {
      src: ILLUSTRATION_PATHS.storySariStumble,
      alt: `${sariName} tersandung mobil-mobilan yang berserakan di ruang tamu`,
      speech: `"Aduh!"`,
      speechTone: 'rose',
    },
    'ibu-reminding': {
      src: ILLUSTRATION_PATHS.storyIbuReminding,
      alt: `${ibuName} menenangkan ${sariName} dan mengingatkan ${adiName} dengan lembut`,
      speech: `"Aturan dibuat agar kita semua aman dan nyaman."`,
      speechTone: 'light',
    },
    'adi-apologizing': {
      src: ILLUSTRATION_PATHS.storyAdiApology,
      alt: `${adiName} meminta maaf kepada ${sariName} dan ${ibuName}`,
      speech: `"Maaf, ${sariName}. Maaf, ${ibuName}."`,
      speechTone: 'sky',
    },
    'adi-cleaning': {
      src: ILLUSTRATION_PATHS.storyAdiCleaning,
      alt: `${adiName} membereskan mainan dan mencuci tangan dengan bersih`,
    },
    'happy-home': {
      src: ILLUSTRATION_PATHS.storyHappyFamily,
      alt: `Keluarga ${adiName} merasa aman, rapi, dan bahagia bersama di rumah`,
    },
  };

  const scene = sceneConfig[visualKey] ?? sceneConfig['happy-home'];

  return (
    <div className="relative w-full h-full overflow-hidden rounded-2xl bg-sky-100">
      <ResilientBackdrop src={scene.src} alt={scene.alt} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent" />

      {scene.speech && (
        <div
          className={`absolute bottom-4 left-4 sm:left-6 max-w-sm px-4 py-2 rounded-2xl shadow-lg text-sm sm:text-base font-bold ${
            scene.speechTone === 'sky'
              ? 'bg-sky-600 text-white'
              : scene.speechTone === 'rose'
              ? 'bg-white/95 text-rose-700 border border-rose-200'
              : 'bg-white/95 text-slate-900 border border-slate-200'
          }`}
        >
          {scene.speech}
        </div>
      )}

      {scene.showFamilyBar && (
        <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <span className="px-3 py-1 rounded-lg bg-white/95 text-slate-900 text-xs sm:text-sm font-bold shadow">
            {ayahName}
          </span>
          <span className="px-3 py-1 rounded-lg bg-sky-600 text-white text-xs sm:text-sm font-bold shadow">
            {adiName}
          </span>
          <span className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold shadow">
            {sariName}
          </span>
          <span className="px-3 py-1 rounded-lg bg-white/95 text-slate-900 text-xs sm:text-sm font-bold shadow">
            {ibuName}
          </span>
        </div>
      )}
    </div>
  );
};
