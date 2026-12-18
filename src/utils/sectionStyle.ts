import type { CSSProperties } from 'react';
import type { SectionStyleConfig } from '../types/hocnhanh.ts';

export function buildSectionWrapperStyle(style?: SectionStyleConfig): {
  containerStyle: CSSProperties;
  overlayStyle?: CSSProperties;
} {
  if (!style || style.mode === 'default') {
    const textOnly: CSSProperties = {};
    if (style?.textColor) textOnly.color = style.textColor;
    return { containerStyle: textOnly };
  }

  const containerStyle: CSSProperties = {};
  if (style.textColor) containerStyle.color = style.textColor;

  if (style.mode === 'solid') {
    containerStyle.backgroundColor = style.solidColor || '#FFFFFF';
    return { containerStyle };
  }

  if (style.mode === 'gradient') {
    const from = style.gradientFrom || '#ECFDF5';
    const to = style.gradientTo || '#F0F9FF';
    if (style.gradientType === 'radial') {
      containerStyle.backgroundImage = `radial-gradient(circle, ${from}, ${to})`;
    } else if (style.gradientType === 'conic') {
      containerStyle.backgroundImage = `conic-gradient(from ${style.gradientAngle || 135}deg, ${from}, ${to}, ${from})`;
    } else {
      containerStyle.backgroundImage = `linear-gradient(${style.gradientAngle || 135}deg, ${from}, ${to})`;
    }
    return { containerStyle };
  }

  if (style.mode === 'image' && style.imageUrl) {
    const safeUrl = style.imageUrl.trim();
    const isSafeScheme =
      safeUrl.startsWith('/') ||
      safeUrl.startsWith('https://') ||
      safeUrl.startsWith('http://');
    if (!isSafeScheme) {
      return { containerStyle };
    }
    containerStyle.backgroundImage = `url("${safeUrl.replace(/["\\()]/g, '')}")`;
    containerStyle.backgroundSize = style.bgSize || 'cover';
    containerStyle.backgroundPosition = style.bgPosition || 'center';
    containerStyle.backgroundRepeat = style.bgRepeat || 'no-repeat';
    containerStyle.position = 'relative';

    const opacity = Math.max(0, Math.min(100, style.overlayOpacity ?? 35)) / 100;
    const overlayStyle: CSSProperties = {
      backgroundColor: style.overlayColor || '#0F172A',
      opacity,
    };
    return { containerStyle, overlayStyle };
  }

  return { containerStyle };
}
