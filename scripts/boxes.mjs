// Where each region is, as [minLon, minLat, maxLon, maxLat].
//
// This exists because of a real bug. The Beaver Creek rink's address is
// "60 Avondale Lane, Avon, CO" — and there is an Avondale Lane in Avon,
// *Virginia*. Nominatim preferred the Virginia one, so the first cut of the
// dataset put a Colorado ski-village rink 1,500 miles away in Nelson County,
// and nothing caught it.
//
// Two users now:
//   - scripts/seed.mjs sends the box to Nominatim as a bounded viewbox, so a
//     hit outside the region is impossible rather than merely unlikely.
//   - scripts/validate.mjs re-checks every published coordinate against it, so
//     a hand-edited file cannot reintroduce the same mistake.
//
// The boxes are deliberately generous — they only need to exclude other states.
export const BOXES = {
  // Mainland Alaska. The Aleutians cross the antimeridian and would need their
  // own box; nothing in the dataset is out there yet.
  'US-AK': [-170.0, 51.0, -129.0, 72.0],
  'US-CO': [-109.2, 36.9, -101.9, 41.1],
  'US-CT': [-73.8, 40.9, -71.7, 42.1],
  'US-IA': [-96.7, 40.3, -90.1, 43.6],
  'US-ID': [-117.3, 41.9, -111.0, 49.1],
  'US-IL': [-91.7, 36.9, -86.9, 42.6],
  'US-IN': [-88.2, 37.7, -84.7, 41.8],
  'US-MA': [-73.6, 41.1, -69.8, 43.0],
  'US-ME': [-71.2, 42.9, -66.8, 47.5],
  'US-MI': [-90.5, 41.6, -82.1, 48.4],
  'US-MN': [-97.3, 43.4, -89.4, 49.5],
  'US-MT': [-116.1, 44.3, -104.0, 49.1],
  'US-ND': [-104.2, 45.8, -96.5, 49.1],
  'US-NE': [-104.1, 39.9, -95.3, 43.1],
  'US-NH': [-72.6, 42.6, -70.6, 45.4],
  'US-NJ': [-75.6, 38.9, -73.9, 41.4],
  'US-NY': [-79.8, 40.4, -71.8, 45.1],
  'US-OH': [-84.9, 38.3, -80.5, 42.0],
  'US-OR': [-124.8, 41.9, -116.4, 46.3],
  'US-PA': [-80.6, 39.7, -74.6, 42.3],
  'US-RI': [-71.95, 41.1, -71.1, 42.05],
  'US-SD': [-104.1, 42.4, -96.4, 46.0],
  'US-UT': [-114.1, 36.95, -109.0, 42.05],
  'US-VT': [-73.5, 42.7, -71.4, 45.1],
  'US-WA': [-124.9, 45.5, -116.9, 49.1],
  'US-WI': [-93.0, 42.4, -86.7, 47.2],
  'US-WY': [-111.2, 40.9, -103.9, 45.1],

  // Canada. Several of these overlap the US side of the border (Ontario's box
  // holds most of Michigan), so the box alone does not settle which country a
  // hit is in: scripts/seed.mjs also sends the region's own country code.
  'CA-AB': [-120.1, 48.9, -109.9, 60.1],
  'CA-BC': [-139.1, 48.2, -114.0, 60.1],
  'CA-MB': [-102.1, 48.9, -88.9, 60.1],
  'CA-NB': [-69.1, 44.5, -63.7, 48.1],
  'CA-NL': [-67.9, 46.5, -52.5, 60.5],
  'CA-NS': [-66.5, 43.3, -59.6, 47.1],
  'CA-NT': [-136.6, 59.9, -101.9, 78.9],
  'CA-NU': [-121.0, 51.5, -60.9, 83.2],
  'CA-ON': [-95.2, 41.6, -74.3, 56.9],
  'CA-PE': [-64.5, 45.9, -61.9, 47.1],
  'CA-QC': [-79.8, 44.9, -57.0, 62.7],
  'CA-SK': [-110.1, 48.9, -101.3, 60.1],
  'CA-YT': [-141.1, 59.9, -123.8, 69.7],
};

/** The box for a rink's country+region, or undefined if we have not described it. */
export function boxFor(country, region) {
  return BOXES[`${country.toUpperCase()}-${region.toUpperCase()}`];
}
