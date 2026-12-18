import {
  Award,
  BookOpen,
  Bot,
  Brain,
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  Grid2x2,
  Lightbulb,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Zap,
} from 'lucide-react';
import type { ComponentType } from 'react';

export const ICON_MAP: Record<string, ComponentType<{ className?: string }>> = {
  Zap,
  Grid2x2,
  BookOpen,
  Lightbulb,
  FileText,
  Target,
  Search,
  Bot,
  Clock,
  ShieldCheck,
  Sparkles,
  GraduationCap,
  Calculator,
  Calendar,
  Brain,
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Star,
};

export const AVAILABLE_ICON_NAMES = Object.keys(ICON_MAP);

interface IconResolverProps {
  iconName?: string;
  imageUrl?: string;
  className?: string;
  color?: string;
}

export function IconResolver({ iconName = 'Sparkles', imageUrl, className = 'w-5 h-5', color }: IconResolverProps) {
  if (imageUrl && imageUrl.trim()) {
    return (
      <img
        src={imageUrl}
        alt=""
        referrerPolicy="no-referrer"
        className={`${className} object-contain notranslate`}
      />
    );
  }
  const IconComp = ICON_MAP[iconName] || Sparkles;
  return (
    <span className="inline-flex items-center justify-center notranslate" style={color ? { color } : undefined}>
      <IconComp className={className} />
    </span>
  );
}
