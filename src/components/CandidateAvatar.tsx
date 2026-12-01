import React, { useState } from 'react';
import { PartyId } from '../types/election';
import { PARTIES } from '../data/parties';
import tpeLeaderImg from '../assets/images/candidate_tpe_leader_1795974216056.jpg';
import ntpLeaderImg from '../assets/images/candidate_ntp_leader_1795974216889.jpg';
import taoLeaderImg from '../assets/images/candidate_tao_leader_1795974217168.jpg';
import txgLeaderImg from '../assets/images/candidate_txg_leader_1795974217507.jpg';
import tnnLeaderImg from '../assets/images/candidate_tnn_leader_1795974217756.jpg';
import khhLeaderImg from '../assets/images/candidate_khh_leader_1795974218497.jpg';

const CANDIDATE_PORTRAITS: Record<string, string> = {
  蔣萬安: tpeLeaderImg,
  李四川: ntpLeaderImg,
  張善政: taoLeaderImg,
  何欣純: txgLeaderImg,
  陳亭妃: tnnLeaderImg,
  賴瑞隆: khhLeaderImg
};

const FEMALE_SURNAME_HINTS = new Set([
  '何欣純',
  '陳亭妃',
  '蘇巧慧',
  '柯志恩',
  '高虹安',
  '徐欣瑩',
  '陳琬惠',
  '陳品安',
  '陳素月',
  '張嘉郡',
  '王美惠',
  '吳品叡',
  '周春米',
  '游淑貞',
  '吳秀華',
  '陳瑩',
  '吳淑瑾',
  '陳玉珍',
  '盧秀燕',
  '王惠美',
  '張麗善',
  '黃敏惠',
  '林姿妙',
  '徐榛蔚'
]);

interface CandidateAvatarProps {
  name: string;
  party: PartyId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CandidateAvatarProps['size']>, string> = {
  xs: 'w-7 h-7',
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
  xl: 'w-14 h-14'
};

export const CandidateAvatar: React.FC<CandidateAvatarProps> = ({
  name,
  party,
  size = 'md',
  className = ''
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const cleanName = name.replace(/溫/g, '温').replace(/\s+/g, '').trim();
  const photoSrc = CANDIDATE_PORTRAITS[cleanName];
  const partyInfo = PARTIES[party] || PARTIES.IND;
  const surname = cleanName ? cleanName.slice(0, 1) : '候';
  const isFemale = FEMALE_SURNAME_HINTS.has(cleanName);
  const sizeClass = SIZE_CLASSES[size];

  if (photoSrc && !imgFailed) {
    return (
      <div
        className={`${sizeClass} rounded-full overflow-hidden shrink-0 bg-slate-900 border-2 shadow-sm ${className}`}
        style={{ borderColor: partyInfo.color }}
      >
        <img
          src={photoSrc}
          alt={`${name} 候選人照片`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden shrink-0 relative flex items-center justify-center border-2 shadow-sm select-none ${className}`}
      style={{
        borderColor: partyInfo.color,
        background: `radial-gradient(circle at 30% 25%, ${partyInfo.color}38, #0f172a 78%)`
      }}
      role="img"
      aria-label={`${name} 候選人頭像`}
    >
      <svg
        viewBox="0 0 64 64"
        className="w-full h-full"
        aria-hidden="true"
      >
        {/* Subtle studio silhouette */}
        {isFemale ? (
          <>
            <path
              d="M21 26c0-8 5-14 11-14s11 6 11 14v8c0 2-1.5 4-3 4H24c-1.5 0-3-2-3-4v-8z"
              fill="#1e293b"
              opacity="0.7"
            />
            <circle cx="32" cy="23" r="9.5" fill="#cbd5e1" opacity="0.88" />
            <path
              d="M14 58c1.5-11 8.5-16.5 18-16.5S48.5 47 50 58H14z"
              fill={partyInfo.color}
              opacity="0.75"
            />
            <path
              d="M26 42l6 8 6-8"
              fill="#f8fafc"
              opacity="0.85"
            />
          </>
        ) : (
          <>
            <circle cx="32" cy="23" r="9.5" fill="#cbd5e1" opacity="0.88" />
            <path
              d="M22.5 21c1-5.5 5-8.5 9.5-8.5s8.5 3 9.5 8.5c-2.5-2-5.5-3-9.5-3s-7 1-9.5 3z"
              fill="#1e293b"
              opacity="0.75"
            />
            <path
              d="M14 58c1.5-11.5 8.5-17 18-17s16.5 5.5 18 17H14z"
              fill={partyInfo.color}
              opacity="0.78"
            />
            <path
              d="M27.5 41.5L32 51l4.5-9.5"
              fill="#f8fafc"
              opacity="0.85"
            />
          </>
        )}
      </svg>
      <span
        className="absolute bottom-0.5 right-0.5 px-1 rounded text-[8px] font-black leading-tight text-white bg-slate-950/85 border border-slate-700/80"
        aria-hidden="true"
      >
        {surname}
      </span>
    </div>
  );
};
