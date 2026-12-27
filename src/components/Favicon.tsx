import { Flame, Globe, Sparkles } from 'lucide-react';
import { isNewTabUrl } from '../utils/url';

export function AuraOrbLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient
          id="aura-grad-a"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#f472b6" />
        </linearGradient>
        <radialGradient id="aura-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="65%" stopColor="#e0e7ff" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="13.5" fill="url(#aura-grad-a)" />
      <circle cx="16" cy="16" r="7" fill="url(#aura-glow)" />
      <circle cx="16" cy="16" r="13.2" stroke="white" strokeOpacity="0.5" strokeWidth="0.6" />
    </svg>
  );
}

export function TabIcon({
  url,
  isBurn = false,
  className = 'w-4 h-4',
}: {
  url: string;
  isBurn?: boolean;
  className?: string;
}) {
  if (isBurn) {
    return <Flame className={`${className} text-orange-500`} />;
  }
  if (isNewTabUrl(url)) {
    return <Sparkles className={`${className} text-indigo-500 dark:text-indigo-400`} />;
  }
  return <Globe className={`${className} text-slate-500 dark:text-slate-400`} />;
}
