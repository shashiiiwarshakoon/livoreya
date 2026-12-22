import { useId } from 'react';
import { Link } from 'react-router';

/** The Livoreya mark: sunrise arc, homes, tree, road and map pin (from the brand logo). */
export function LogoMark({ size = 46 }: { size?: number }) {
  // Each logo gets its own gradient ids, so two logos on one page never clash.
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={Math.round((size * 210) / 200)}
      viewBox="0 0 200 210"
      fill="none"
      aria-hidden="true"
      className="flex-none"
    >
      <defs>
        <linearGradient id={`${uid}-ha`} x1="0.1" y1="0.1" x2="0.9" y2="0.9">
          <stop offset="0" stopColor="#FF9A6B" />
          <stop offset=".5" stopColor="#E8639A" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id={`${uid}-hb`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9DB8FF" />
          <stop offset="1" stopColor="#C3A8FF" />
        </linearGradient>
        <linearGradient id={`${uid}-hc`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C3A8FF" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id={`${uid}-hd`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D9DDF7" />
        </linearGradient>
      </defs>
      <path
        d="M26.5 161.7A96 96 0 1 1 192.7 75.2A93.8 93.8 0 1 0 26.5 161.7Z"
        fill={`url(#${uid}-ha)`}
      />
      <path
        d="M190.2 132.8A96 96 0 0 1 116.7 194.5A340 340 0 0 0 190.2 132.8Z"
        fill={`url(#${uid}-hc)`}
      />
      <g stroke={`url(#${uid}-hb)`} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M122 106V70L143 54L163 65V118" />
        <path d="M157 119V92L174 79L190 90V118" opacity=".85" />
      </g>
      <g fill="#5EE6C6">
        <circle cx="31" cy="101" r="9.5" />
        <circle cx="43" cy="94" r="11" />
        <circle cx="54" cy="102" r="9" />
        <circle cx="40" cy="108" r="9" />
      </g>
      <path
        d="M44 110L46 132M45 122L38 117"
        stroke="#5EE6C6"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M42 136L98 88L149 125"
        stroke="#FFFFFF"
        strokeWidth="7.5"
        strokeLinejoin="miter"
        strokeLinecap="butt"
      />
      <g fill="#FFFFFF">
        <rect x="92" y="117" width="6.5" height="6.5" rx="1" />
        <rect x="101" y="117" width="6.5" height="6.5" rx="1" />
        <rect x="92" y="126" width="6.5" height="6.5" rx="1" />
        <rect x="101" y="126" width="6.5" height="6.5" rx="1" />
      </g>
      <path
        d="M155 124a9.5 9.5 0 0 1 9.5 9.5c0 6.5-9.5 18.5-9.5 18.5s-9.5-12-9.5-18.5A9.5 9.5 0 0 1 155 124Z"
        fill="#FFC83D"
      />
      <circle cx="155" cy="133.5" r="3.4" fill="#0B0D26" />
      <path d="M37 161C70 150 112 147 146 153C118 154 84 160 58 172Z" fill={`url(#${uid}-hd)`} />
      <path
        d="M148 156C112 158 82 170 72 190L96 205C96 184 116 168 148 165Z"
        fill={`url(#${uid}-hd)`}
      />
    </svg>
  );
}

/** Mark + name + tagline. Links to the home page. */
export function Logo({ size = 46 }: { size?: number }) {
  return (
    <Link
      to="/"
      className="flex items-center gap-2.5 font-display text-[23px] font-bold text-white hover:text-white"
    >
      <LogoMark size={size} />
      <span className="flex flex-col gap-[5px]">
        <span className="leading-[1.05]">
          Livore
          <span className="bg-[linear-gradient(135deg,#FF9A6B,#E8639A_55%,#8B5CF6)] bg-clip-text text-transparent">
            ya
          </span>
        </span>
        <span className="text-[9.5px] leading-none font-semibold tracking-[0.2em] whitespace-nowrap text-ink-soft uppercase">
          Discover your neighbourhood
        </span>
      </span>
    </Link>
  );
}
