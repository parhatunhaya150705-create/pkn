import React from 'react';
import { useApp } from '../../context/AppContext';
import { ASSET_PATHS, ILLUSTRATION_PATHS } from '../../data/defaultContent';
import { ResilientBackdrop } from './SceneIllustrations';

export const BeforeAfterVisual: React.FC<{
  visualKey: 'messy-room' | 'dirty-hands' | 'scattered-toys' | 'no-permission';
  isAfter: boolean;
}> = ({ visualKey, isAfter }) => {
  const { content, resolveCharacterNames } = useApp();

  const pairMap: Record<
    'messy-room' | 'dirty-hands' | 'scattered-toys' | 'no-permission',
    { beforeSrc: string; beforeAlt: string; afterSrc: string; afterAlt: string }
  > = {
    'messy-room': {
      beforeSrc: ILLUSTRATION_PATHS.actMessyRoom,
      beforeAlt: 'Ruang tamu berantakan karena mainan dan buku tidak dirapikan',
      afterSrc: content.backgrounds.livingRoomImage || ASSET_PATHS.livingRoom,
      afterAlt: 'Ruang keluarga menjadi rapi dan teratur setelah dirapikan',
    },
    'dirty-hands': {
      beforeSrc: ILLUSTRATION_PATHS.actDirtyHands,
      beforeAlt: resolveCharacterNames('Tangan Adi kotor sebelum mencuci tangan'),
      afterSrc: ILLUSTRATION_PATHS.actWashHands,
      afterAlt: resolveCharacterNames('Adi mencuci tangan pakai sabun hingga bersih dan sehat'),
    },
    'scattered-toys': {
      beforeSrc: ILLUSTRATION_PATHS.storySariStumble,
      beforeAlt: resolveCharacterNames('Mainan berserakan di lantai membuat Sari hampir terjatuh'),
      afterSrc: ILLUSTRATION_PATHS.actTidyToys,
      afterAlt: resolveCharacterNames('Adi menyimpan mainan ke kotak mainan sehingga rumah aman'),
    },
    'no-permission': {
      beforeSrc: ILLUSTRATION_PATHS.actLeaveNoAsk,
      beforeAlt: resolveCharacterNames('Adi keluar rumah tanpa meminta izin sehingga Ibu khawatir'),
      afterSrc: ILLUSTRATION_PATHS.actAskPermission,
      afterAlt: resolveCharacterNames('Adi meminta izin dengan sopan kepada Ibu sebelum bermain'),
    },
  };

  const pair = pairMap[visualKey];

  return (
    <div
      className={`relative w-full aspect-[4/3] rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
        isAfter ? 'border-emerald-400 bg-emerald-50' : 'border-amber-300 bg-amber-50'
      }`}
    >
      <ResilientBackdrop
        src={isAfter ? pair.afterSrc : pair.beforeSrc}
        alt={isAfter ? pair.afterAlt : pair.beforeAlt}
        className="transition-transform duration-500"
      />
    </div>
  );
};

export const BehaviorCardVisual: React.FC<{
  visualKey: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ visualKey, size = 'sm' }) => {
  const { content, resolveCharacterNames } = useApp();

  const mediaMap: Record<string, { src: string; alt: string }> = {
    'wash-hands': {
      src: ILLUSTRATION_PATHS.actWashHands,
      alt: resolveCharacterNames('Adi mencuci tangan dengan sabun di wastafel'),
    },
    'healthy-body': {
      src: ILLUSTRATION_PATHS.actWashHands,
      alt: resolveCharacterNames('Mencuci tangan menjaga tubuh tetap bersih dan sehat'),
    },
    'unwashed-hands': {
      src: ILLUSTRATION_PATHS.actDirtyHands,
      alt: resolveCharacterNames('Tangan kotor penuh debu jika lupa mencuci tangan'),
    },
    'tidy-toys': {
      src: ILLUSTRATION_PATHS.actTidyToys,
      alt: resolveCharacterNames('Adi membereskan mainan ke kotak mainan'),
    },
    'responsible': {
      src: ILLUSTRATION_PATHS.actTidyToys,
      alt: resolveCharacterNames('Adi bertanggung jawab merapikan mainannya sendiri'),
    },
    'tidy-house': {
      src: content.backgrounds.livingRoomImage || ASSET_PATHS.livingRoom,
      alt: 'Ruang keluarga yang rapi dan teratur',
    },
    'clean-house': {
      src: content.backgrounds.kitchenImage || ASSET_PATHS.kitchen,
      alt: 'Dapur dan ruang makan rumah yang bersih dan nyaman',
    },
    'scattered-toys': {
      src: ILLUSTRATION_PATHS.actMessyRoom,
      alt: 'Mainan berserakan di lantai ruang tamu',
    },
    'trash-bin': {
      src: ILLUSTRATION_PATHS.actTrashBin,
      alt: resolveCharacterNames('Adi membuang sampah pada tempat sampah'),
    },
    'trash-floor': {
      src: ILLUSTRATION_PATHS.actTrashFloor,
      alt: 'Sampah dan bungkus makanan berserakan di lantai',
    },
    'help-clean': {
      src: ILLUSTRATION_PATHS.actHelpSweep,
      alt: resolveCharacterNames('Adi membantu menyapu lantai rumah agar bersih'),
    },
    'ask-permission': {
      src: ILLUSTRATION_PATHS.actAskPermission,
      alt: resolveCharacterNames('Adi berpamitan dan meminta izin kepada Ibu'),
    },
    'leave-without-asking': {
      src: ILLUSTRATION_PATHS.actLeaveNoAsk,
      alt: resolveCharacterNames('Adi keluar rumah tanpa pamit sehingga Ibu khawatir'),
    },
    'parents-happy': {
      src: ILLUSTRATION_PATHS.actParentsHappy,
      alt: resolveCharacterNames('Ayah dan Ibu tersenyum bangga dan senang'),
    },
    'feel-safe': {
      src: ILLUSTRATION_PATHS.storyHappyFamily,
      alt: resolveCharacterNames('Keluarga merasa aman dan bahagia di rumah yang tertib'),
    },
    'sleep-on-time': {
      src: ILLUSTRATION_PATHS.actSleepOntime,
      alt: resolveCharacterNames('Adi tidur tepat waktu di tempat tidur yang nyaman'),
    },
    'sleep-late': {
      src: ILLUSTRATION_PATHS.actSleepLate,
      alt: resolveCharacterNames('Adi mengantuk dan kelelahan karena tidur larut malam'),
    },
    'tidy-bed': {
      src: ILLUSTRATION_PATHS.actTidyBed,
      alt: resolveCharacterNames('Adi merapikan selimut dan bantal di tempat tidur'),
    },
    'messy-bed': {
      src: ILLUSTRATION_PATHS.actMessyBed,
      alt: 'Tempat tidur yang masih berantakan dengan selimut kusut',
    },
    'discipline': {
      src: ILLUSTRATION_PATHS.actStudyBooks,
      alt: resolveCharacterNames('Adi belajar disiplin menata buku dan belajar tepat waktu'),
    },
  };

  const media = mediaMap[visualKey] ?? {
    src: ILLUSTRATION_PATHS.storyHappyFamily,
    alt: 'Perilaku baik di rumah keluarga',
  };

  const boxClass =
    size === 'lg'
      ? 'w-56 aspect-[4/3]'
      : size === 'md'
      ? 'w-36 aspect-[4/3]'
      : 'w-20 aspect-[4/3]';

  return (
    <div
      className={`${boxClass} rounded-xl bg-sky-50 border border-slate-200/80 shrink-0 overflow-hidden shadow-xs`}
    >
      <ResilientBackdrop src={media.src} alt={media.alt} />
    </div>
  );
};

export const FeelingCharacterFace: React.FC<{
  type: 'paham' | 'cukup' | 'belajar-lagi';
  className?: string;
}> = ({ type, className = 'w-16 h-16' }) => {
  const faceConfig: Record<
    'paham' | 'cukup' | 'belajar-lagi',
    { src: string; alt: string; ring: string }
  > = {
    paham: {
      src: ILLUSTRATION_PATHS.charAdiConfident,
      alt: 'Adi tersenyum gembira tanda sudah paham',
      ring: 'border-emerald-500 bg-emerald-50',
    },
    cukup: {
      src: ILLUSTRATION_PATHS.charAdiCurious,
      alt: 'Adi tersenyum penasaran tanda cukup paham',
      ring: 'border-amber-500 bg-amber-50',
    },
    'belajar-lagi': {
      src: ILLUSTRATION_PATHS.charAdiThoughtful,
      alt: 'Adi berpikir semangat untuk belajar lagi',
      ring: 'border-sky-500 bg-sky-50',
    },
  };

  const face = faceConfig[type];

  return (
    <div className={`${className} rounded-full overflow-hidden border-3 ${face.ring} shadow-sm shrink-0`}>
      <img
        src={face.src}
        alt={face.alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-top"
      />
    </div>
  );
};
