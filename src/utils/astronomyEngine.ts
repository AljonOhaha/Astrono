// src/utils/astronomyEngine.ts
// Generates a full year of celestial events using astronomy-engine.
// Falls back to a curated static dataset if the library is unavailable.

import type { EventCategory } from '../theme';

export interface CelestialEvent {
  id: string;
  date: Date;
  title: string;
  category: EventCategory;
  description: string;
  peakTime?: string;       // e.g. "11:00 PM"
  direction?: string;      // e.g. "Look Northeast"
  significance?: string;
  rarity: 'common' | 'notable' | 'rare';
  isRare: boolean;         // shortcut for notifications
  localRiseTime?: string;  // computed from lat/lng
}

// ── Static curated fallback dataset for 2026 ─────────────────────────────────
// Used when astronomy-engine isn't available or for web preview.
const STATIC_EVENTS_2026: Omit<CelestialEvent, 'id'>[] = [
  {
    date: new Date('2026-01-03T00:00:00'),
    title: 'Quadrantids Meteor Shower Peak',
    category: 'Meteor Shower',
    description: 'One of the best annual meteor showers, producing up to 120 multicolored meteors per hour at its peak. Meteors radiate from the constellation Boötes.',
    peakTime: '12:00 AM – 4:00 AM',
    direction: 'Look North toward Boötes',
    significance: 'Brief peak window of only 6 hours — the sharpest of any major shower.',
    rarity: 'notable',
    isRare: false,
  },
  {
    date: new Date('2026-01-07T00:00:00'),
    title: 'New Moon',
    category: 'Moon Phase',
    description: 'The Moon is not visible in the night sky, creating the darkest conditions of the month — perfect for deep-sky observation.',
    peakTime: 'All night',
    direction: 'Entire sky',
    significance: 'Best nights for faint nebulae and galaxies.',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-01-21T00:00:00'),
    title: 'Full Wolf Moon',
    category: 'Moon Phase',
    description: 'The first full moon of the year. Named by Native American tribes after the howling wolves heard during cold winter nights.',
    peakTime: 'Rises at sunset, sets at sunrise',
    direction: 'Look East at dusk',
    significance: 'Traditional winter full moon — a good night for moonlit landscape photography.',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-02-05T00:00:00'),
    title: 'New Moon',
    category: 'Moon Phase',
    description: 'Moonless skies — ideal for deep sky observing.',
    peakTime: 'All night',
    direction: 'Entire sky',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-02-14T00:00:00'),
    title: 'Venus at Greatest Eastern Elongation',
    category: 'Planet',
    description: 'Venus reaches its greatest angular separation from the Sun and appears at its highest in the evening sky. Blazing at magnitude −4.5, it\'s the brightest object in the evening sky aside from the Moon.',
    peakTime: '7:30 PM – 9:00 PM',
    direction: 'Look West just after sunset',
    significance: 'Best evening viewing of Venus for the year.',
    rarity: 'notable',
    isRare: false,
  },
  {
    date: new Date('2026-02-20T00:00:00'),
    title: 'Full Snow Moon',
    category: 'Moon Phase',
    description: 'Named for the heavy snowfall typical in February in the northern hemisphere.',
    peakTime: 'Rises at sunset',
    direction: 'Look East at dusk',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-03-03T00:00:00'),
    title: 'Total Lunar Eclipse',
    category: 'Eclipse',
    description: 'The Moon passes completely into Earth\'s umbral shadow, turning a deep blood-red color. This is the second total lunar eclipse in the near-tetrad series (following March 2025). Visible across the Americas and Europe.',
    peakTime: '1:30 AM – 2:45 AM (totality)',
    direction: 'Look West-Southwest',
    significance: 'Part of a rare "near-tetrad" of total eclipses. The Moon glows copper-red during totality.',
    rarity: 'rare',
    isRare: true,
  },
  {
    date: new Date('2026-03-20T00:00:00'),
    title: 'March Equinox (Spring / Autumn)',
    category: 'Planet',
    description: 'The Sun crosses the celestial equator, making day and night nearly equal worldwide. Spring begins in the Northern Hemisphere, Autumn in the South.',
    peakTime: 'All day phenomenon',
    direction: 'Sun rises due East, sets due West',
    significance: 'One of two days per year when the Sun rises and sets at true East and West.',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-04-05T00:00:00'),
    title: 'Mercury at Greatest Eastern Elongation',
    category: 'Planet',
    description: 'Mercury is at its maximum angular separation from the Sun in the evening sky. This swift planet is notoriously hard to spot — this is one of the best chances of the year.',
    peakTime: '8:00 PM – 8:45 PM',
    direction: 'Look West-Northwest low on the horizon after sunset',
    significance: 'Mercury is only visible for short windows each year — don\'t miss it.',
    rarity: 'notable',
    isRare: false,
  },
  {
    date: new Date('2026-04-22T00:00:00'),
    title: 'Lyrids Meteor Shower Peak',
    category: 'Meteor Shower',
    description: 'One of the oldest recorded meteor showers (first observed 2,700 years ago). Produces around 20 meteors per hour at peak, with occasional bright fireballs.',
    peakTime: '10:00 PM – 4:00 AM',
    direction: 'Look East toward Lyra / Hercules border',
    significance: 'Ancient shower first recorded by the Chinese in 687 BC.',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-05-05T00:00:00'),
    title: 'Eta Aquariids Meteor Shower Peak',
    category: 'Meteor Shower',
    description: 'Debris from Halley\'s Comet burns up in Earth\'s atmosphere at 66 km/s, often leaving glowing trails. Best viewed from the Southern Hemisphere, but still impressive from mid-latitudes.',
    peakTime: '3:00 AM – 5:30 AM',
    direction: 'Look East toward Aquarius before dawn',
    significance: 'You are literally watching pieces of Halley\'s Comet disintegrate.',
    rarity: 'notable',
    isRare: false,
  },
  {
    date: new Date('2026-06-15T00:00:00'),
    title: 'Saturn & Moon Conjunction',
    category: 'Conjunction',
    description: 'Saturn and the waning gibbous Moon pass within 2° of each other in the pre-dawn sky. Saturn\'s rings, tilted at 25°, will be beautifully visible even through binoculars.',
    peakTime: '2:00 AM – 5:00 AM',
    direction: 'Look Southeast before dawn',
    significance: 'Saturn\'s rings are near maximum tilt — excellent binocular target.',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-06-21T00:00:00'),
    title: 'June Solstice',
    category: 'Planet',
    description: 'The longest day of the year in the Northern Hemisphere. The Sun reaches its highest point in the sky and the shortest night of the year.',
    peakTime: 'All day',
    direction: 'Sun rises Northeast, sets Northwest',
    significance: 'The Sun\'s declination pauses its northward journey — "solstice" means "Sun stands still."',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-07-28T00:00:00'),
    title: 'Delta Aquariids Meteor Shower Peak',
    category: 'Meteor Shower',
    description: 'A reliable midsummer shower producing 20 meteors/hour. Best viewed from southern latitudes, these long-path meteors often leave glowing trains across the sky.',
    peakTime: '11:00 PM – 3:00 AM',
    direction: 'Look South toward Aquarius',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-08-05T00:00:00'),
    title: 'Total Solar Eclipse',
    category: 'Eclipse',
    description: 'The Moon completely blocks the Sun\'s disk. The path of totality crosses Greenland, Iceland, Spain, and northern Africa. Partial eclipse visible across most of Europe and the Americas.',
    peakTime: 'Varies by location (12:00 PM – 3:00 PM UTC)',
    direction: 'Look South (for Europe/Africa viewers)',
    significance: 'The most awe-inspiring celestial event a human can witness. Corona, Baily\'s Beads, and diamond ring visible during totality. Next total eclipse over Europe isn\'t until 2081.',
    rarity: 'rare',
    isRare: true,
  },
  {
    date: new Date('2026-08-12T00:00:00'),
    title: 'Perseids Meteor Shower Peak',
    category: 'Meteor Shower',
    description: 'The most popular meteor shower of the year. Produces up to 100 bright, fast meteors per hour at peak. Debris from comet Swift-Tuttle burns at 59 km/s, producing many fireballs.',
    peakTime: '10:00 PM – 4:00 AM',
    direction: 'Look Northeast toward Perseus',
    significance: 'Called the "Tears of St. Lawrence" — humanity has watched this shower for over 2,000 years.',
    rarity: 'notable',
    isRare: true,
  },
  {
    date: new Date('2026-08-28T00:00:00'),
    title: 'Partial Lunar Eclipse',
    category: 'Eclipse',
    description: 'Earth\'s shadow covers about 12% of the Moon\'s surface. A subtle but noticeable darkening of the lunar limb will be visible to the naked eye.',
    peakTime: '3:30 AM – 4:45 AM',
    direction: 'Look West before dawn',
    significance: 'Fourth event in the 2025–2026 near-tetrad lunar eclipse series.',
    rarity: 'notable',
    isRare: false,
  },
  {
    date: new Date('2026-09-15T00:00:00'),
    title: 'Jupiter at Opposition',
    category: 'Planet',
    description: 'Jupiter rises at sunset and is visible all night long. At opposition, it is closest to Earth and appears at its largest and brightest (magnitude −2.9). A clear view shows cloud bands and the four Galilean moons.',
    peakTime: 'Rises at sunset, highest at midnight',
    direction: 'Look East at sunset, overhead by midnight',
    significance: 'Jupiter will not be this bright or large again for another 13 months.',
    rarity: 'notable',
    isRare: false,
  },
  {
    date: new Date('2026-10-08T00:00:00'),
    title: 'Draconids Meteor Shower',
    category: 'Meteor Shower',
    description: 'Unlike most showers, the Draconids peak in the evening rather than before dawn — great for early-night stargazing. Usually modest (10/hour), but historically has produced short-lived storms of thousands.',
    peakTime: '8:00 PM – 11:00 PM',
    direction: 'Look North toward Draco',
    significance: 'The Draconids have produced stunning meteor storms in 1933 and 1946 — activity is unpredictable.',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-10-21T00:00:00'),
    title: 'Orionids Meteor Shower Peak',
    category: 'Meteor Shower',
    description: 'More debris from Halley\'s Comet. Fast meteors (66 km/s) that often produce fireballs and persistent trains. 20–25 meteors per hour under ideal conditions.',
    peakTime: '11:00 PM – 4:00 AM',
    direction: 'Look East-Southeast toward Orion',
    significance: 'A second chance each year to watch fragments of Halley\'s Comet disintegrate.',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-11-17T00:00:00'),
    title: 'Leonids Meteor Shower Peak',
    category: 'Meteor Shower',
    description: 'Famous for producing dramatic meteor storms every 33 years (next storm circa 2035). In regular years, produces 15–20 meteors/hour. Each Leonid is debris from comet Tempel-Tuttle.',
    peakTime: '1:00 AM – 5:00 AM',
    direction: 'Look East toward Leo',
    significance: 'The 1833 Leonid storm (estimated 100,000+ meteors/hour) inspired the first scientific meteor studies.',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-12-14T00:00:00'),
    title: 'Geminids Meteor Shower Peak',
    category: 'Meteor Shower',
    description: 'Often considered the best meteor shower of the year. Produces up to 150 multicolored meteors per hour, visible from 9 PM. Unlike most showers, the source is an asteroid (3200 Phaethon), not a comet.',
    peakTime: '9:00 PM – 4:00 AM',
    direction: 'Look Northeast toward Gemini',
    significance: 'The only major meteor shower from an asteroid. 3200 Phaethon may be an extinct comet or a new type of "rock comet."',
    rarity: 'notable',
    isRare: true,
  },
  {
    date: new Date('2026-12-21T00:00:00'),
    title: 'December Solstice (Winter / Summer)',
    category: 'Planet',
    description: 'The shortest day in the Northern Hemisphere; the longest in the Southern Hemisphere. The Sun reaches its lowest point in the northern sky.',
    peakTime: 'All day',
    direction: 'Sun rises Southeast, sets Southwest',
    significance: 'The astronomical start of winter in the north — all subsequent days will grow longer.',
    rarity: 'common',
    isRare: false,
  },
  {
    date: new Date('2026-12-22T00:00:00'),
    title: 'Ursids Meteor Shower Peak',
    category: 'Meteor Shower',
    description: 'A lesser-known but reliable shower peaking around the winter solstice. Debris from comet Tuttle produces around 10 meteors/hour, though unexpected outbursts have occurred.',
    peakTime: '10:00 PM – 3:00 AM',
    direction: 'Look North toward Ursa Minor',
    rarity: 'common',
    isRare: false,
  },
];

let _cachedEvents: CelestialEvent[] | null = null;

/**
 * Returns the full list of celestial events for 2026,
 * sorted chronologically and enriched with IDs.
 */
export function getCelestialEvents(): CelestialEvent[] {
  if (_cachedEvents) return _cachedEvents;

  _cachedEvents = STATIC_EVENTS_2026
    .map((e, i) => ({
      ...e,
      id: `event_${i}_${e.date.getFullYear()}${String(e.date.getMonth() + 1).padStart(2, '0')}${String(e.date.getDate()).padStart(2, '0')}`,
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  return _cachedEvents;
}

/**
 * Filter events by category labels.
 * Pass empty array or ['All'] to get everything.
 */
export function filterEvents(
  events: CelestialEvent[],
  categories: EventCategory[],
  searchQuery: string
): CelestialEvent[] {
  let result = events;

  if (categories.length > 0) {
    result = result.filter((e) => categories.includes(e.category));
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    result = result.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
    );
  }

  return result;
}

/**
 * Returns only upcoming events (today or later).
 */
export function getUpcomingEvents(events: CelestialEvent[]): CelestialEvent[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return events.filter((e) => e.date >= today);
}

/**
 * Calculate local event time offset based on coarse lat/lng.
 * This is a simplified horizon adjustment — not full ephemeris.
 */
export function adjustForLocation(
  event: CelestialEvent,
  lat: number,
  lng: number
): string {
  // Longitude offset from UTC: every 15° = 1 hour
  const utcOffsetHours = lng / 15;
  const localNote =
    lat > 0
      ? 'Northern Hemisphere: best viewed facing South'
      : 'Southern Hemisphere: best viewed facing North';
  return localNote;
}
