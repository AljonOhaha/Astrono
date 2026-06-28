// src/utils/viewingIndex.ts
// Fetches cloud cover from Open-Meteo (no API key needed) and combines
// with current moon illumination to produce a 0–100 Viewing Index.

export interface ViewingData {
  score: number;           // 0–100
  cloudCoverPct: number;
  moonIlluminationPct: number;
  label: string;           // "Clear skies + New Moon = Perfect Conditions"
  emoji: string;
  note: string;
}

/**
 * Returns moon illumination fraction 0–1 for a given date.
 * Uses a simplified synodic cycle calculation.
 */
function getMoonIllumination(date: Date): number {
  // Known new moon reference: 2026-01-07
  const knownNewMoon = new Date('2026-01-07T00:00:00Z').getTime();
  const synodicPeriod = 29.530588853 * 24 * 60 * 60 * 1000; // ms
  const elapsed = date.getTime() - knownNewMoon;
  const phase = ((elapsed % synodicPeriod) + synodicPeriod) % synodicPeriod;
  const angle = (phase / synodicPeriod) * 2 * Math.PI;
  // Illumination peaks at full moon (half cycle)
  return (1 - Math.cos(angle)) / 2;
}

/**
 * Fetches real-time cloud cover from Open-Meteo for lat/lng.
 * Falls back to 30% if fetch fails.
 */
async function fetchCloudCover(lat: number, lng: number): Promise<number> {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lng.toFixed(2)}` +
      `&hourly=cloudcover&forecast_days=1&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather API error');
    const json = await res.json();
    // Average the next 6 hours of cloud cover
    const hours: number[] = json?.hourly?.cloudcover?.slice(0, 6) ?? [];
    if (hours.length === 0) return 30;
    return Math.round(hours.reduce((a: number, b: number) => a + b, 0) / hours.length);
  } catch {
    return 30; // fallback: slightly cloudy
  }
}

/**
 * Main function: compute tonight's Viewing Index.
 */
export async function getViewingIndex(
  lat: number,
  lng: number
): Promise<ViewingData> {
  const now = new Date();
  const cloudCoverPct = await fetchCloudCover(lat, lng);
  const moonIllumination = getMoonIllumination(now);
  const moonIlluminationPct = Math.round(moonIllumination * 100);

  // Score formula:
  //  - Sky clarity contributes 70% (inverse cloud cover)
  //  - Moon darkness contributes 30% (darker = better for stars)
  const clarityScore = (1 - cloudCoverPct / 100) * 70;
  const moonScore = (1 - moonIllumination) * 30;
  const score = Math.round(clarityScore + moonScore);

  // Build label
  const skyLabel =
    cloudCoverPct < 20
      ? 'Clear skies'
      : cloudCoverPct < 50
      ? 'Partly cloudy'
      : cloudCoverPct < 80
      ? 'Mostly cloudy'
      : 'Overcast';

  const moonLabel =
    moonIlluminationPct < 15
      ? 'New Moon'
      : moonIlluminationPct < 40
      ? 'Crescent Moon'
      : moonIlluminationPct < 60
      ? 'Quarter Moon'
      : moonIlluminationPct < 85
      ? 'Gibbous Moon'
      : 'Full Moon';

  const emoji =
    score >= 80 ? '🌟' : score >= 60 ? '✨' : score >= 40 ? '🌤️' : '☁️';

  const conditionLabel =
    score >= 80
      ? 'Excellent Conditions'
      : score >= 60
      ? 'Good Conditions'
      : score >= 40
      ? 'Fair Conditions'
      : 'Poor Conditions';

  return {
    score,
    cloudCoverPct,
    moonIlluminationPct,
    label: `${skyLabel} + ${moonLabel} = ${conditionLabel}`,
    emoji,
    note:
      cloudCoverPct > 70
        ? 'Cloud cover is limiting visibility tonight.'
        : moonIlluminationPct > 80
        ? 'Bright moon will wash out faint objects.'
        : 'Good night for deep-sky observing.',
  };
}
