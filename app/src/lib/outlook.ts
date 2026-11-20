// Ice outlook: what the weather says about whether a rink is worth the drive.
//
// This is a model, not a measurement. It never outranks a person — the rink
// screen shows the newest human report above this, and the UI says plainly that
// a report beats a forecast. The reasons are always displayed so a skater can
// disagree with the verdict on the evidence rather than trust a traffic light.
//
// Weather comes from Open-Meteo: no key, no account, and it is not told who is
// asking. Only the rink's coordinates leave the phone.
import { config } from './config';
import type { Rink } from '@/data/types';

export type Verdict = 'likely_good' | 'maybe' | 'probably_not' | 'no_ice_yet' | 'off_season';

export type Outlook = {
  verdict: Verdict;
  /** Plain sentences, in the order they matter. Always shown with the verdict. */
  reasons: string[];
  /** Hours below HARD_FREEZE_F in the last 72 h. Building ice needs these. */
  freezeHours72: number;
  /** Hours above THAW_F in the last 48 h. These undo it. */
  thawHours48: number;
  /** Inches of snow in the last 24 h — what you'd have to shovel. */
  snow24in: number;
  /** Inches of rain in the last 24 h. Rain ruins a sheet faster than snow. */
  rain24in: number;
  /** Warmest hour in the next 24 h, °F. */
  highNext24F: number | null;
  /** Coldest hour in the next 24 h, °F. */
  lowNext24F: number | null;
  /** Fastest wind in the next 24 h, mph. Cold plus wind is the thing that ends a skate. */
  windNext24Mph: number | null;
};

export const VERDICT_LABEL: Record<Verdict, string> = {
  likely_good: 'Likely good',
  maybe: 'Could go either way',
  probably_not: 'Probably not',
  no_ice_yet: 'No ice yet',
  off_season: 'Off season',
};

/** Below this, ice builds. 25 °F rather than 32 so a marginal night doesn't count. */
const HARD_FREEZE_F = 25;
/** Above this, ice goes off. */
const THAW_F = 34;

export type HourlyWeather = {
  /** ISO local timestamps, hourly, oldest first. */
  time: string[];
  temperature_2m: (number | null)[];
  snowfall: (number | null)[];
  rain: (number | null)[];
  wind_speed_10m: (number | null)[];
};

/** A rink whose ice is made by a chiller, not by the sky. */
function isMechanical(rink: Rink): boolean {
  return rink.kind === 'refrigerated';
}

/**
 * Is today inside the rink's stated season? Seasons wrap the new year, so
 * "12-20 to 03-01" means December *or* January/February. Returns null when the
 * dataset makes no claim, which is not the same as "closed".
 */
export function inSeason(rink: Rink, now = new Date()): boolean | null {
  const { opens, closes } = rink.season ?? {};
  if (!opens || !closes) return null;
  const today = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return opens <= closes
    ? today >= opens && today <= closes
    : today >= opens || today <= closes;
}

const sum = (xs: (number | null)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0);
const countBelow = (xs: (number | null)[], t: number) => xs.filter((x) => x !== null && x < t).length;
const countAbove = (xs: (number | null)[], t: number) => xs.filter((x) => x !== null && x > t).length;

function extremes(xs: (number | null)[]): { min: number | null; max: number | null } {
  const real = xs.filter((x): x is number => x !== null);
  if (real.length === 0) return { min: null, max: null };
  return { min: Math.min(...real), max: Math.max(...real) };
}

/**
 * Open-Meteo's hourly timestamps carry no UTC offset ("2026-01-15T12:00"), so
 * Date.parse would read them as the *device's* local time. Looking at a Colorado
 * rink from another timezone would then shift the history/forecast boundary by
 * the difference and mis-count every window. We ask for UTC (see fetchWeather)
 * and parse as UTC, which makes the arithmetic timezone-free.
 */
function parseUtcHour(stamp: string): number {
  if (/(?:Z|[+-]\d{2}:?\d{2})$/.test(stamp)) return Date.parse(stamp);
  return Date.parse(stamp.length === 16 ? `${stamp}:00Z` : `${stamp}Z`);
}

/**
 * Turn an hourly series into an outlook. Pure, so it is tested directly — see
 * __tests__/outlook.test.ts.
 *
 * `now` is the index boundary: hours before it are history, hours after are
 * forecast. Open-Meteo returns both in one array when `past_days` is set.
 */
export function buildOutlook(rink: Rink, weather: HourlyWeather, now = new Date()): Outlook {
  const nowMs = now.getTime();
  const times = weather.time.map(parseUtcHour);
  const splitAt = times.findIndex((t) => t >= nowMs);
  const cut = splitAt === -1 ? times.length : splitAt;

  const slice = (from: number, to: number) => ({
    temp: weather.temperature_2m.slice(Math.max(from, 0), to),
    snow: weather.snowfall.slice(Math.max(from, 0), to),
    rain: weather.rain.slice(Math.max(from, 0), to),
    wind: weather.wind_speed_10m.slice(Math.max(from, 0), to),
  });

  const past72 = slice(cut - 72, cut);
  const past48 = slice(cut - 48, cut);
  const past24 = slice(cut - 24, cut);
  const next24 = slice(cut, cut + 24);

  const freezeHours72 = countBelow(past72.temp, HARD_FREEZE_F);
  const thawHours48 = countAbove(past48.temp, THAW_F);
  const snow24in = Number(sum(past24.snow).toFixed(2));
  const rain24in = Number(sum(past24.rain).toFixed(2));
  const { min: lowNext24F, max: highNext24F } = extremes(next24.temp);
  const windNext24Mph = extremes(next24.wind).max;

  const reasons: string[] = [];
  let verdict: Verdict;

  const season = inSeason(rink);

  if (season === false) {
    verdict = 'off_season';
    reasons.push(`The dataset puts this rink's season outside today's date. It may still be worth a call.`);
  } else if (isMechanical(rink)) {
    // A chiller holds the sheet, so temperature barely matters. What closes a
    // refrigerated rink is water falling on it.
    if (rain24in >= 0.05) {
      verdict = 'probably_not';
      reasons.push(`${rain24in.toFixed(2)} in of rain in the last 24 hours. Rain on a chilled sheet means a soft, pitted surface.`);
    } else if (snow24in >= 1) {
      verdict = 'maybe';
      reasons.push(`${snow24in.toFixed(1)} in of snow in the last 24 hours — skateable once it's cleared, and that depends on the crew.`);
    } else {
      verdict = 'likely_good';
      reasons.push('Refrigerated, and nothing much has fallen on it. The ice should be there.');
    }
    if (highNext24F !== null && highNext24F > 50) {
      reasons.push(`Warm ahead — up to ${Math.round(highNext24F)} °F. Chilled rinks cope, but the surface gets wet on top.`);
    }
  } else {
    // Natural ice: it is built by cold nights and destroyed by warm days.
    if (freezeHours72 < 18) {
      verdict = 'no_ice_yet';
      reasons.push(`Only ${freezeHours72} hours below ${HARD_FREEZE_F} °F in the last three days. That is not enough cold to build on.`);
    } else if (thawHours48 >= 12) {
      verdict = 'probably_not';
      reasons.push(`${thawHours48} hours above ${THAW_F} °F in the last two days. A thaw that long takes the top off.`);
    } else if (rain24in >= 0.05) {
      verdict = 'probably_not';
      reasons.push(`${rain24in.toFixed(2)} in of rain in the last 24 hours. Rain on natural ice is the worst case.`);
    } else if (freezeHours72 >= 40 && thawHours48 <= 4) {
      verdict = 'likely_good';
      reasons.push(`${freezeHours72} hours below ${HARD_FREEZE_F} °F in the last three days and barely any thaw. Good building weather.`);
    } else {
      verdict = 'maybe';
      reasons.push(`${freezeHours72} hours of hard freeze and ${thawHours48} hours of thaw. It could be either — somebody standing on it would know.`);
    }

    if (snow24in >= 0.5 && verdict !== 'no_ice_yet') {
      reasons.push(`${snow24in.toFixed(1)} in of snow on top. Bring a shovel unless someone has been out.`);
    }
  }

  if (windNext24Mph !== null && windNext24Mph >= 20 && lowNext24F !== null) {
    reasons.push(`Wind to ${Math.round(windNext24Mph)} mph with lows near ${Math.round(lowNext24F)} °F. Dress for it.`);
  }

  if (rink.kind === 'pond' || rink.kind === 'lake') {
    reasons.push('This is natural water. No forecast tells you the ice is thick enough — check locally before you step on.');
  }

  // A rink whose surface nobody has described got judged by the natural-ice
  // model above, which is the cautious half of the guess. It is not a fair
  // basis for telling somebody not to go: if there is a chiller under it, a
  // warm week means very little. So an unknown rink never returns a confident
  // no — the worst it says is "maybe", and it says why.
  if (rink.kind === 'unknown' && (verdict === 'no_ice_yet' || verdict === 'probably_not')) {
    verdict = 'maybe';
    reasons.push(
      'And nobody has told us whether this one is refrigerated. If it is, the weather above matters far less than it looks — worth a call before you write it off.',
    );
  }

  return {
    verdict,
    reasons,
    freezeHours72,
    thawHours48,
    snow24in,
    rain24in,
    highNext24F,
    lowNext24F,
    windNext24Mph,
  };
}

/** Fetch the hourly series for a rink. Throws on network trouble; callers degrade. */
export async function fetchWeather(rink: Rink, signal?: AbortSignal): Promise<HourlyWeather> {
  const url = new URL(config.weatherBase);
  url.searchParams.set('latitude', String(rink.lat));
  url.searchParams.set('longitude', String(rink.lon));
  url.searchParams.set('hourly', 'temperature_2m,snowfall,rain,wind_speed_10m');
  url.searchParams.set('temperature_unit', 'fahrenheit');
  url.searchParams.set('wind_speed_unit', 'mph');
  url.searchParams.set('precipitation_unit', 'inch');
  url.searchParams.set('past_days', '3');
  url.searchParams.set('forecast_days', '2');
  // UTC, not 'auto': the model counts hours rather than times of day, and UTC
  // stamps mean the result does not depend on where the phone is. See parseUtcHour.
  url.searchParams.set('timezone', 'UTC');

  const res = await fetch(url.toString(), { signal });
  if (!res.ok) throw new Error(`Weather service returned ${res.status}`);
  const body = (await res.json()) as { hourly?: HourlyWeather };
  if (!body.hourly?.time?.length) throw new Error('Weather service returned no hours');
  return body.hourly;
}

export async function fetchOutlook(rink: Rink, signal?: AbortSignal): Promise<Outlook> {
  return buildOutlook(rink, await fetchWeather(rink, signal));
}
