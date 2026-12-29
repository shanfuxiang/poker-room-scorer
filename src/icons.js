import {
  Home,
  QrCode,
  SlidersHorizontal,
  UserPlus,
  UserPen,
  Volume2,
  VolumeX,
  Crown,
  ArrowLeftRight,
  Sparkles,
  ListOrdered,
  TrendingUp,
  Trophy,
  Flame,
  HeartHandshake,
  RotateCcw,
  Copy,
  Download,
  Palette,
  ChevronRight,
  Send,
  Layers,
  X,
  Dices,
  Smile,
  Coins,
  ImageDown,
  BellRing,
  Swords,
  Zap,
  Shuffle,
  Megaphone,
  PartyPopper,
  Plus,
  Minus,
  ChevronDown
} from 'lucide';

export const ICONS = {
  Home,
  QrCode,
  SlidersHorizontal,
  UserPlus,
  UserPen,
  Volume2,
  VolumeX,
  Crown,
  ArrowLeftRight,
  Sparkles,
  ListOrdered,
  TrendingUp,
  Trophy,
  Flame,
  HeartHandshake,
  RotateCcw,
  Copy,
  Download,
  Palette,
  ChevronRight,
  Send,
  Layers,
  X,
  Dices,
  Smile,
  Coins,
  ImageDown,
  BellRing,
  Swords,
  Zap,
  Shuffle,
  Megaphone,
  PartyPopper,
  Plus,
  Minus,
  ChevronDown
};

export function iconSvg(name, size = 16, extraClass = '', strokeWidth = 2) {
  const nodes = ICONS[name];
  if (!Array.isArray(nodes)) return '';
  const inner = nodes
    .map(([tag, attrs]) => {
      const attrStr = Object.entries(attrs || {})
        .map(([k, v]) => `${k}="${String(v)}"`)
        .join(' ');
      return `<${tag} ${attrStr}></${tag}>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0 ${extraClass}" aria-hidden="true">${inner}</svg>`;
}
