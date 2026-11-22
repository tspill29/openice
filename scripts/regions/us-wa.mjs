// Washington. Two rinks in this batch, both read from the operator's own page:
// the City of Spokane's Numerica Skate Ribbon in Riverfront Park, and the
// Downtown Seattle Association's free December pop-up in Occidental Square.
//
// Neither page says whether the ice is refrigerated, so `kind` stays 'unknown'.
// Neither is a hockey rink: the ribbon's rules ban hockey outright.
//
// Batch 2 (2026-11-22) adds Oly on Ice in Olympia. Its own site, olyonice.com,
// failed its TLS certificate check, so the record cites Experience Olympia &
// Beyond (the Thurston County visitor bureau), whose page carries the 2026-27
// dates and prices. That page does not say how the ice is made, so `kind` is
// 'unknown'. Nor does it name the operator; `maintainer` is required, and
// 'private' is used because it is a ticketed pop-up, not a parks-department
// rink, as with the Seattle pop-up above.
/** Read during the 2026-11-21 run. */
const READ = '2026-11-21';
/** Read during the 2026-11-22 run. */
const READ_2 = '2026-11-22';

const SPOKANE = {
  name: 'City of Spokane — Riverfront Spokane, Numerica Skate Ribbon',
  url: 'https://my.spokanecity.org/riverfrontspokane/attractions/skate-ribbon/',
  retrieved: READ,
};

const SPOKANE_OVERVIEW = {
  name: 'City of Spokane — Riverfront Spokane, Numerica Skate Ribbon overview',
  url: 'https://my.spokanecity.org/riverfrontspokane/numerica-skate-ribbon/',
  retrieved: READ,
};

const DSA = {
  name: 'Downtown Seattle Association — Holiday Ice Skating Rink in Occidental Square',
  url: 'https://downtownseattle.org/event/holiday-ice-skating-rink-in-occidental-square/',
  retrieved: READ,
};

const OLY = {
  name: 'Experience Olympia & Beyond — Oly on Ice',
  url: 'https://www.experienceolympia.com/events/annual-events/oly-on-ice/',
  retrieved: READ_2,
};

export const region = {
  file: 'us-wa',
  region: 'WA',
  country: 'US',
  timezone: 'America/Los_Angeles',
  records: [
    {
      id: 'us-wa-spokane-numerica-skate-ribbon',
      name: 'Numerica Skate Ribbon',
      address: 'Riverfront Park',
      city: 'Spokane',
      // The page gives no street address; ask for the venue.
      q: 'Numerica Skate Ribbon, Spokane, Washington',
      kind: 'unknown',
      sheets: 1,
      // A 650-ft ribbon with railings. The rules prohibit "hockey playing".
      boards: 'none',
      pickup: false,
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Admission: adult (13+) $10.95, youth (3–12) $7.95, 2 and under free; skate rental $7.95; helmets free on request. Winter Value Pass (admission, rental, SkyRide, Looff Carrousel) adult $33.95, youth $27.95. Unlimited Ice Pass adult $39.95, youth $28.95, unlimited rental add-on $19.95. Prices exclude sales and admission tax. 10% off for seniors 65+ and military; 15% off groups of 10+.',
      hours_note:
        'Ice season opening day scheduled for Sat., Nov. 21. Hours are on the Riverfront Visitor Information page. Regular ice scrapes several times a day (e.g. Sun–Thu 12:30–1, 2–2:30, 3:30–4, 5–5:30, 6:30–7 pm, Nov. 22–Dec. 20).',
      maintainer: 'city',
      phone: '509-625-6600',
      notes:
        'A 16-ft wide, 650-ft ice ribbon with a 3,500-sq-ft pond, in Riverfront Park. Fire pits and a café beside it; a heated igloo for 8 can be reserved ($90/90 min). Helmets required by city code. Counter-clockwise only; no jumps, spins, backwards skating or hockey; under-16s need an adult. Lessons with the Spokane Figure Skating Club. Roller skating off-season.',
      url: SPOKANE.url,
      sources: [SPOKANE, SPOKANE_OVERVIEW],
      status: 'seasonal',
    },
    {
      id: 'us-wa-seattle-occidental-square',
      name: 'Holiday Ice Skating Rink in Occidental Square',
      address: 'Occidental Square',
      city: 'Seattle',
      q: 'Occidental Square, Seattle, Washington',
      kind: 'unknown',
      sheets: 1,
      // The page does not describe the rink; 'none' where a page is silent, as in us-ia and us-ct.
      boards: 'none',
      skate_rental: true,
      cost: 'free',
      cost_note: 'Free, and the association loans skates.',
      hours_note: 'A pop-up: Dec. 12–20, noon–6 pm daily.',
      maintainer: 'private',
      notes:
        'A free pop-up ice skating rink run by the Downtown Seattle Association, presented by Alaska Airlines, in Occidental Square in Pioneer Square. Open to all ages and abilities. The page does not say how the ice is made or describe the rink.',
      url: DSA.url,
      sources: [DSA],
      status: 'seasonal',
    },
    {
      id: 'us-wa-olympia-oly-on-ice',
      name: 'Oly on Ice',
      address: '529 4th Ave. W.',
      city: 'Olympia',
      q: 'Isthmus Park, Olympia, Washington',
      kind: 'unknown',
      sheets: 1,
      // The page does not describe the rink; 'none' where a page is silent, as above.
      boards: 'none',
      skate_rental: true,
      cost: 'fee',
      maintainer: 'private',
      cost_note:
        'General admission (4 and up), Nov. 20–Dec. 20 and Jan. 2–18: Mon–Tue $11, Wed–Thu $15, Fri–Sun $18. Winter break (Dec. 21–Jan. 1): $18 every day. Toddler with skates (3 and under) $6. Season pass $119. Admission includes 75 minutes of skating and skate rental.',
      hours_note:
        'A seasonal pop-up: Nov. 20, 2026 to Jan. 18, 2027; closed Thanksgiving (Nov. 26). Skate times are on the Oly on Ice ticketing site. The first hour on Sundays and Mondays is a sensory-friendly skate (low lights, no music).',
      notes:
        'A pop-up ice rink under a large white tent in Isthmus Park, downtown Olympia. Free parking in the lot just east of the rink during operating hours; more free parking in the lot to the west and city lots on evenings and weekends. Special events through the season (library nights, choirs, Cocoa with a Cop, live music). The page does not say who operates the rink or how the ice is made.',
      url: OLY.url,
      sources: [OLY],
      status: 'seasonal',
    },
  ],
  pending: [],
};
