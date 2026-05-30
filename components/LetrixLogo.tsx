"use client";

import { useId } from "react";

interface LetrixLogoProps {
  className?: string;
  size?: number;
}

export function LetrixLogo({ className = "", size = 44 }: LetrixLogoProps) {
  const uid = useId().replace(/:/g, "");
  const circleId = `letrix-circle-${uid}`;
  const screenId = `letrix-screen-${uid}`;
  const clipId = `letrix-clip-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`block shrink-0 rounded-full ${className}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={circleId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#818cf8" />
          <stop offset="0.5" stopColor="#6366f1" />
          <stop offset="1" stopColor="#3730a3" />
        </linearGradient>
        <linearGradient id={screenId} x1="30" y1="38" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e0e7ff" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
        <clipPath id={clipId}>
          <circle cx="32" cy="32" r="32" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <circle cx="32" cy="32" r="32" fill={`url(#${circleId})`} />

        <g transform="translate(11 9) rotate(-6)">
          <line x1="7" y1="2" x2="5.5" y2="-2.5" stroke="#c7d2fe" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="5.5" cy="-3.2" r="1.5" fill="#a5b4fc" />
          <line x1="21" y1="2" x2="22.5" y2="-2.5" stroke="#c7d2fe" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="22.5" cy="-3.2" r="1.5" fill="#a5b4fc" />

          <rect x="3" y="1" width="22" height="20" rx="10" fill="#f8fafc" />
          <rect x="5.5" y="3.5" width="17" height="15" rx="7.5" fill="#eef2ff" />

          <rect x="4.5" y="8.5" width="9.5" height="7.5" rx="3" fill="none" stroke="#1e1b4b" strokeWidth="2" />
          <rect x="14.5" y="8.5" width="9.5" height="7.5" rx="3" fill="none" stroke="#1e1b4b" strokeWidth="2" />
          <path d="M14 12h2" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />

          <circle cx="9.5" cy="12.2" r="2" fill="#4f46e5" />
          <circle cx="19" cy="12.2" r="2" fill="#4f46e5" />
          <circle cx="10" cy="11.6" r="0.65" fill="#c7d2fe" />
          <circle cx="19.5" cy="11.6" r="0.65" fill="#c7d2fe" />

          <path
            d="M10 17.8 Q14 20.2 18 17.8"
            stroke="#4f46e5"
            strokeWidth="1.3"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />
        </g>

        <g transform="translate(20 31) rotate(-6)">
          <rect x="0" y="5" width="22" height="13" rx="2" fill="#1e1b4b" />
          <rect x="2" y="7" width="18" height="9" rx="1.2" fill={`url(#${screenId})`} />
          <rect x="-2" y="17.5" width="26" height="2.8" rx="1" fill="#312e81" />
          <rect x="4" y="9" width="3.2" height="1.2" rx="0.35" fill="#eef2ff" opacity="0.85" />
          <rect x="8.5" y="9" width="3.2" height="1.2" rx="0.35" fill="#eef2ff" opacity="0.85" />
          <rect x="13" y="9" width="3.2" height="1.2" rx="0.35" fill="#eef2ff" opacity="0.85" />
          <rect x="6" y="11.5" width="3.2" height="1.2" rx="0.35" fill="#eef2ff" opacity="0.55" />
          <rect x="10.5" y="11.5" width="3.2" height="1.2" rx="0.35" fill="#eef2ff" opacity="0.55" />
        </g>
      </g>
    </svg>
  );
}
