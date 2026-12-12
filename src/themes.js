// Event themes. An organiser supplies brand + action colours; everything else
// is derived, so a theme can never remove contrast, focus or target size.

export const THEMES = {
  meridian: {
    name: 'Meridian Tech Summit', short: 'Meridian', where: 'Fiera Milano · 9–11 Mar 2027', mark: 'M',
    scheme: 'light', brand: '#FF5A36', action: '#16181D', onAction: '#FFFFFF',
    bg: '#EEEEF0', surface: '#FFFFFF', glow1: '#FF5A36', glow2: '#5B6CFF',
  },
  nordhavn: {
    name: 'Nordhavn Energy Week', short: 'Nordhavn', where: 'Bella Center · 9–11 Mar 2027', mark: 'N',
    scheme: 'dark', brand: '#42E3A4', action: '#42E3A4', onAction: '#06231A',
    bg: '#08110F', surface: '#111B18', glow1: '#42E3A4', glow2: '#2B7BD8',
  },
  solara: {
    name: 'Solara Living Expo', short: 'Solara', where: 'IFEMA Madrid · 9–11 Mar 2027', mark: 'S',
    scheme: 'light', brand: '#FFE27A', action: '#FFE27A', onAction: '#FFFFFF',
    bg: '#F2F1EC', surface: '#FFFFFF', glow1: '#FFD23F', glow2: '#9CC7A0',
  },
};

const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (hex) => { const [r, g, b] = rgb(hex).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export function contrast(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const INK = '#16181D';
const PAPER = '#FFFFFF';

// Resolve what the primary action actually renders as.
//   configured: exactly what the organiser typed in Visit Create
//   flip:       keep the brand fill, pick the readable text colour
//   neutral:    brand stays on accents, action falls back to ink
const pick = (theme, tint) => (tint ? { ...THEMES[theme], brand: tint, action: tint, onAction: '#FFFFFF' } : THEMES[theme]);

export function resolveAction(theme, fix, tint) {
  const t = pick(theme, tint);
  let fill = t.action, text = t.onAction, note = 'As configured';
  if (fix === 'flip') {
    text = contrast(fill, INK) >= contrast(fill, PAPER) ? INK : PAPER;
    note = 'Brand fill kept, label colour chosen by the system';
  } else if (fix === 'neutral') {
    fill = t.scheme === 'dark' ? PAPER : INK;
    text = t.scheme === 'dark' ? INK : PAPER;
    note = 'Neutral action, brand moves to accents';
  }
  const ratio = contrast(fill, text);
  return { fill, text, ratio, pass: ratio >= 4.5, note };
}

export function themeVars(theme, fix, tint) {
  const t = pick(theme, tint);
  const a = resolveAction(theme, fix, tint);
  const dark = t.scheme === 'dark';
  // Brand as a text/icon accent must also be readable on the surface.
  const accent = contrast(t.brand, dark ? t.surface : '#FFFFFF') >= 3 ? t.brand : (dark ? '#FFFFFF' : INK);
  return {
    '--bg': t.bg, '--glow1': t.glow1, '--glow2': t.glow2,
    '--brand': t.brand, '--accent': accent,
    '--on-brand': contrast(t.brand, INK) >= contrast(t.brand, PAPER) ? INK : PAPER,
    '--action': a.fill, '--on-action': a.text,
    '--ink': dark ? '#F4F5F7' : INK,
    '--ink2': dark ? 'rgba(242,246,244,.66)' : 'rgba(22,24,29,.62)',
    '--ink3': dark ? 'rgba(242,246,244,.6)' : 'rgba(22,24,29,.58)',
    '--surface': t.surface,
    '--glass': dark ? 'rgba(255,255,255,.055)' : 'rgba(255,255,255,.66)',
    '--glass-strong': dark ? 'rgba(34,36,42,.58)' : 'rgba(255,255,255,.62)',
    '--edge': dark ? 'rgba(255,255,255,.10)' : 'rgba(22,24,29,.07)',
    '--hair': dark ? 'rgba(255,255,255,.10)' : 'rgba(22,24,29,.08)',
    '--well': dark ? 'rgba(255,255,255,.06)' : 'rgba(22,24,29,.05)',
    '--shadow': dark ? '0 1px 2px rgba(0,0,0,.4)' : '0 1px 2px rgba(22,24,29,.04), 0 8px 24px -18px rgba(22,24,29,.18)',
  };
}
