// What each priced cost_note actually says, written out by hand.
//
// `node scripts/structure.mjs --write` proposes prices by reading the prose.
// Its proposals are not promoted, and this file is why. The parser splits on
// punctuation and takes whatever text precedes a dollar amount as the label,
// which on real notes produces rows called "run", "or", "but the Metropark
// gate takes" and "city says all public skating in Saint John". It also loses
// which tier an amount belongs to: "Skate rental $2 single, $5 family" came
// back as a $2 rental and a $5 admission.
//
// So the review file is a worklist, not an answer. Every row below was read off
// the note it belongs to and written out. The notes are quoted here so the two
// can be checked against each other without opening the dataset.
//
// Keyed by one rink id. Many of these notes are shared — one parks department
// page is the source for every rink it runs — and `scripts/promote.mjs` applies
// a decision to every rink whose note is byte-identical to the keyed rink's. If
// a note is edited, its hash stops matching and the promotion lapses rather
// than carrying an old reading forward.
//
// Rows are [label, amount, unit, ages?]. Currency is stated per rink rather
// than derived from the country: it is the one field the prose carries and a
// default would silently misprice two fifths of the dataset.
//
// What goes in `prices`, decided once so the file is consistent:
//
//   in    admission tiers, including the $0 tiers ("3 and under free"), which
//         answer a real question; skate, helmet and skate-aid rental; punch
//         cards, day passes, season passes and memberships that buy skating.
//   out   sharpening, lockers, private ice, party and group bookings by the
//         hour, percentage discounts and "$2 off" rows. None of them is the
//         price of skating, and a `prices` block that lists them reads like a
//         menu rather than an answer.
//
// One rule comes from the validator rather than from taste: on a rink whose
// `cost` is `free`, only rental and $0 rows are promoted. A free rink that
// charges $3 for open hockey keeps that in `cost_note`, because a priced
// skating row against `cost: free` is exactly what scripts/validate.mjs is
// there to catch — the `free` filter has to mean free.

/** label, amount, unit, ages. */
export const PRICES = {
  // Skating is free. Rentals, where they are staffed, run $6 an hour for
  // adults, $3 for 15 and under, $2 each extra hour, $3 for a hockey stick.
  'us-wi-madison-door-creek': {
    currency: 'USD',
    rows: [
      ['Skate rental, adults, first hour', 6, 'rental'],
      ['Skate rental, 15 and under, first hour', 3, 'rental'],
      ['Skate rental, each extra hour', 2, 'rental'],
      ['Hockey stick rental', 3, 'rental'],
    ],
  },

  // No skating price published. Donated hockey and figure skates are lent free
  // at every rink; call the warming shed for sizes.
  'us-wi-superior-allouez': {
    currency: 'USD',
    rows: [['Loaner skates', 0, 'rental']],
  },

  // Admission is free. Skate rental is $7, any age.
  'us-il-chicago-mckinley': {
    currency: 'USD',
    rows: [['Skate rental', 7, 'rental']],
  },

  // The city lists admission as free, or donate to Lebanon Recreation. Loaner
  // skates are free.
  'us-nh-lebanon-pat-walsh-park-hockey': {
    currency: 'USD',
    rows: [['Loaner skates', 0, 'rental']],
  },

  // No charge for the outdoor rinks. Skate rental $2 single, $5 family.
  'us-sd-aberdeen-lincoln': {
    currency: 'USD',
    rows: [
      ['Skate rental', 2, 'rental'],
      ['Skate rental, family', 5, 'rental'],
    ],
  },

  // Day pass CA$5; 6-day punch pass CA$20; season pass CA$55, or CA$75 with
  // club membership (2026/27).
  'ca-bc-invermere-lake-windermere-whiteway': {
    currency: 'CAD',
    rows: [
      ['Day pass', 5, 'day'],
      ['6-day punch pass', 20, 'punch_card'],
      ['Season pass', 55, 'season'],
      ['Season pass with club membership', 75, 'season'],
    ],
  },

  // CA$2 per person or CA$5 per family a visit. Membership CA$25 per person,
  // CA$60 per family. Skate rental CA$5 for two hours.
  'ca-bc-prince-george-outdoor-ice-oval': {
    currency: 'CAD',
    rows: [
      ['Admission', 2, 'session'],
      ['Admission, family', 5, 'session'],
      ['Membership', 25, 'membership'],
      ['Membership, family', 60, 'membership'],
      ['Skate rental, two hours', 5, 'rental'],
    ],
  },

  // Free with your own skates; rentals CA$5 including helmet (2024-25 prices).
  'ca-bc-vancouver-robson-square': {
    currency: 'CAD',
    rows: [['Skate rental, helmet included', 5, 'rental']],
  },

  // Ages 3 and under free, 4-12 CA$3.75, 13-18 CA$5.25, 19+ CA$6.25, family
  // CA$13.75. Skate rental CA$7.25; helmets and skate aids free.
  'ca-bc-whistler-olympic-plaza': {
    currency: 'CAD',
    rows: [
      ['Admission', 0, 'session', '3 and under'],
      ['Admission', 3.75, 'session', '4-12'],
      ['Admission', 5.25, 'session', '13-18'],
      ['Admission', 6.25, 'session', '19+'],
      ['Admission, family', 13.75, 'session'],
      ['Skate rental', 7.25, 'rental'],
      ['Helmet or skate aid', 0, 'rental'],
    ],
  },

  // Drop-in CA$5 a skate; members skate free, and kids 5 and under are free.
  'ca-mb-portage-la-prairie-koko-platz': {
    currency: 'CAD',
    rows: [
      ['Drop-in', 5, 'session'],
      ['Members', 0, 'membership'],
      ['Admission', 0, 'session', '5 and under'],
    ],
  },

  // Skate rental CA$8 adults, CA$4 children and seniors.
  'ca-mb-winnipeg-the-forks-canopy': {
    currency: 'CAD',
    rows: [
      ['Skate rental, adults', 8, 'rental'],
      ['Skate rental, children and seniors', 4, 'rental'],
    ],
  },

  // Skates and helmets are lent free.
  'ca-nb-dieppe-place-1604-oval': {
    currency: 'CAD',
    rows: [['Loaner skates and helmets', 0, 'rental']],
  },

  // Skate rentals are free. No admission price is given.
  'ca-nb-fredericton-officers-square': {
    currency: 'CAD',
    rows: [['Skate rental', 0, 'rental']],
  },

  // Public skates and equipment rentals are free. ID is needed to borrow.
  'ca-ns-halifax-emera-oval': {
    currency: 'CAD',
    rows: [['Skate and equipment rental', 0, 'rental']],
  },

  // CA$5 adults, CA$4 for 17 and under, free under 24 months. Skate rental
  // CA$7. The city's December 2025 notice put it at CA$5.25 and CA$4.25 from
  // January 2026.
  //
  // Admission is left out on purpose: the note carries two price tables and
  // does not say which is being charged now. The rental is unambiguous.
  'ca-on-london-storybook-gardens': {
    currency: 'CAD',
    rows: [['Skate rental', 7, 'rental']],
  },

  // Skating is free. Skate rental CA$8 at the Kiwanis Memorial Bandshell.
  'ca-on-london-victoria-park': {
    currency: 'CAD',
    rows: [['Skate rental', 8, 'rental']],
  },

  // Skating is free. Two-hour skate rental CA$15, CA$10 for 12 and under;
  // helmet CA$5; sharpening CA$10.
  'ca-on-mississauga-celebration-square': {
    currency: 'CAD',
    rows: [
      ['Skate rental, two hours', 15, 'rental'],
      ['Skate rental, two hours, 12 and under', 10, 'rental'],
      ['Helmet', 5, 'rental'],
    ],
  },

  // Skate rental CA$8.25, free with an Acces Gatineau + card.
  'ca-qc-gatineau-parc-des-cedres': {
    currency: 'CAD',
    rows: [['Skate rental', 8.25, 'rental']],
  },

  // Admission includes skate rental, discounted for service members and first
  // responders; under-5s skate free with a paying adult. No amount is given.
  'us-co-colorado-springs-acacia-park': {
    currency: 'USD',
    rows: [['Admission with a paying adult', 0, 'session', 'under 5']],
  },

  // Free skating, free skate rentals and free learn-to-skate classes.
  'us-ct-hartford-winterfest-bushnell-park': {
    currency: 'USD',
    rows: [['Skate rental', 0, 'rental']],
  },

  // Public skating $6 residents, $8 non-residents; skate rental $5, sharpening
  // $5. Season passes from $55 (individual, resident). Rink rental from $310/h.
  'us-ct-simsbury-farms-ice-rink': {
    currency: 'USD',
    rows: [
      ['Public skating, residents', 6, 'session'],
      ['Public skating, non-residents', 8, 'session'],
      ['Skate rental', 5, 'rental'],
      ['Season pass, resident, from', 55, 'season'],
    ],
  },

  // Adults (13+) $12, children 6-12 and seniors 60+ $8, 5 and under $3; skate
  // rental $6 a pair.
  'us-ia-des-moines-brenton-skating-plaza': {
    currency: 'USD',
    rows: [
      ['Adults', 12, 'session', '13+'],
      ['Children and seniors', 8, 'session', '6-12, 60+'],
      ['Admission', 3, 'session', '5 and under'],
      ['Skate rental', 6, 'rental'],
    ],
  },

  // The page prices skate rental only: $8 a pair for ages 5 and up, free for 4
  // and under. It gives no price for skating itself.
  'us-ia-marion-ice-loop': {
    currency: 'USD',
    rows: [
      ['Skate rental', 8, 'rental', '5+'],
      ['Skate rental', 0, 'rental', '4 and under'],
    ],
  },

  // 90-minute sessions: ages 3-12 $14, 13 and up $18, skate rental included;
  // $2 off with your own skates. Walkers $6. Spectators free.
  'us-id-coeur-d-alene-cda-on-ice': {
    currency: 'USD',
    rows: [
      ['90-minute session, rental included', 14, 'session', '3-12'],
      ['90-minute session, rental included', 18, 'session', '13+'],
      ['Skate walker', 6, 'rental'],
    ],
  },

  // Admission $8, skate rental $16. Residents of 60613, 60614, 60640 and 60657
  // pay $4 on Monday and Tuesday.
  'us-il-chicago-gallagher': {
    currency: 'USD',
    rows: [
      ['Admission', 8, 'session'],
      ['Skate rental', 16, 'rental'],
      ['Admission, local residents, Mon and Tue', 4, 'session'],
    ],
  },

  // With your own skates: free at the 11 am weekday session or the 8 am weekend
  // session, $5 any other time. Rentals $17-$23 depending on the day.
  'us-il-chicago-maggie-daley': {
    currency: 'USD',
    rows: [
      ['Own skates, early session', 0, 'session'],
      ['Own skates, any other time', 5, 'session'],
      ['Skate rental, from', 17, 'rental'],
    ],
  },

  // $12 a day for Glencoe residents, $24 for everyone else; rentals $5.
  'us-il-glencoe-weinberg': {
    currency: 'USD',
    rows: [
      ['Day pass, residents', 12, 'day'],
      ['Day pass, non-residents', 24, 'day'],
      ['Skate rental', 5, 'rental'],
    ],
  },

  // Skating and hockey are free. Skate rental is $5 inside the conservatory.
  'us-il-rockford-eclipse-lagoon': {
    currency: 'USD',
    rows: [['Skate rental', 5, 'rental']],
  },

  // Admission is free. Skate rental $8.
  'us-il-rosemont-wolves': {
    currency: 'USD',
    rows: [['Skate rental', 8, 'rental']],
  },

  // $11 a 90-minute session for 11 and over, $9 for 10 and under; skate rental
  // $4.
  'us-in-carmel-ice-at-carter-green': {
    currency: 'USD',
    rows: [
      ['90-minute session', 11, 'session', '11+'],
      ['90-minute session', 9, 'session', '10 and under'],
      ['Skate rental', 4, 'rental'],
    ],
  },

  // Youth 3-12 $8, adults 13+ $10, non-skaters $5, 2 and under free. $5 Skate
  // Thursdays. Skate rental free; sharpening $10.
  'us-in-elkhart-nibco-water-ice-park': {
    currency: 'USD',
    rows: [
      ['Youth', 8, 'session', '3-12'],
      ['Adults', 10, 'session', '13+'],
      ['Non-skaters', 5, 'session'],
      ['Admission', 0, 'session', '2 and under'],
      ['Skate Thursdays', 5, 'session'],
      ['Skate rental', 0, 'rental'],
    ],
  },

  // $7 for age 3 and older, free for 2 and under; skate rental $4; 10-punch
  // pass $60. $1 admission and rental on Dr. John Crawford Days Thursdays.
  'us-in-fort-wayne-headwaters-park': {
    currency: 'USD',
    rows: [
      ['Admission', 7, 'session', '3+'],
      ['Admission', 0, 'session', '2 and under'],
      ['Skate rental', 4, 'rental'],
      ['10-punch pass', 60, 'punch_card'],
      ['Crawford Days Thursday, rental included', 1, 'session'],
    ],
  },

  // $15 admission with no time limit; skate rental $4; skating aids $10 for 30
  // minutes.
  'us-in-indianapolis-elevance-health-rink': {
    currency: 'USD',
    rows: [
      ['Admission, no time limit', 15, 'session'],
      ['Skate rental', 4, 'rental'],
      ['Skating aid, 30 minutes', 10, 'rental'],
    ],
  },

  // $14 a session with skate rental included; children 4 and under skate free.
  // Skate aids rent for $14.
  'us-in-indianapolis-holliday-park': {
    currency: 'USD',
    rows: [
      ['Session, rental included', 14, 'session'],
      ['Admission', 0, 'session', '4 and under'],
      ['Skate aid', 14, 'rental'],
    ],
  },

  // Admission with skate rental: $8 ages 3-17, $11 ages 18+, $4
  // Skate-it-Forward. Tuesday $5 Skate Night.
  'us-in-south-bend-howard-park-ice-trail': {
    currency: 'USD',
    rows: [
      ['Admission, rental included', 8, 'session', '3-17'],
      ['Admission, rental included', 11, 'session', '18+'],
      ['Skate-it-Forward', 4, 'session'],
      ['Tuesday Skate Night', 5, 'session'],
    ],
  },

  // $8 admission, $12 with skate rental, $10 each for groups of 10 or more.
  // 5-admission booklet with rental $60; 10-admission punch card $72; season
  // pass $150.
  'us-in-valparaiso-central-park-plaza': {
    currency: 'USD',
    rows: [
      ['Admission', 8, 'session'],
      ['Admission with skate rental', 12, 'session'],
      ['Admission, groups of 10 or more', 10, 'session'],
      ['5-admission booklet with rental', 60, 'punch_card'],
      ['10-admission punch card', 72, 'punch_card'],
      ['Season pass', 150, 'season'],
    ],
  },

  // DCR lists skate rental at $5 for everyone. It gives no admission price.
  'us-ma-boston-kelly-outdoor': {
    currency: 'USD',
    rows: [['Skate rental', 5, 'rental']],
  },

  // Adults $7, students and seniors $5, children 13 and under $3. Skate rental
  // $12 adults, $7 children under 13. Season passes from $30.
  'us-ma-cambridge-kendall-square': {
    currency: 'USD',
    rows: [
      ['Adults', 7, 'session'],
      ['Students and seniors', 5, 'session'],
      ['Children', 3, 'session', '13 and under'],
      ['Skate rental, adults', 12, 'rental'],
      ['Skate rental, children', 7, 'rental', 'under 13'],
      ['Season pass, from', 30, 'season'],
    ],
  },

  // Admission $6, children 5 and under free; groups of 10 or more $5. Skate
  // rental $6.
  'us-ma-worcester-common-oval': {
    currency: 'USD',
    rows: [
      ['Admission', 6, 'session'],
      ['Admission', 0, 'session', '5 and under'],
      ['Admission, groups of 10 or more', 5, 'session'],
      ['Skate rental', 6, 'rental'],
    ],
  },

  // Open skate: adults $6, seniors and youth $5, 3 and under free; rental $3.
  // Sticks & Pucks and drop-in hockey $8 adult, $7 senior or youth, goalies
  // free.
  'us-mi-ann-arbor-buhr-park': {
    currency: 'USD',
    rows: [
      ['Open skate, adults', 6, 'session'],
      ['Open skate, seniors and youth', 5, 'session'],
      ['Open skate', 0, 'session', '3 and under'],
      ['Skate rental', 3, 'rental'],
      ['Stick and puck or drop-in hockey, adults', 8, 'session'],
      ['Stick and puck or drop-in hockey, seniors and youth', 7, 'session'],
      ['Stick and puck or drop-in hockey, goalies', 0, 'session'],
    ],
  },

  // Adults $6, under-18s $3, skate rental included. A 10-punch card is $22.
  // Sharpening $6.
  'us-mi-grand-rapids-rosa-parks-circle': {
    currency: 'USD',
    rows: [
      ['Adults, rental included', 6, 'session'],
      ['Youth, rental included', 3, 'session', 'under 18'],
      ['10-punch card', 22, 'punch_card'],
    ],
  },

  // No separate charge to skate, but the Metropark gate takes $10 a day per
  // vehicle.
  'us-mi-harrison-township-lake-st-clair': {
    currency: 'USD',
    rows: [['Metropark vehicle entry', 10, 'day']],
  },

  // No charge to enter the park. Skate rental $5 for 2 hours.
  'us-mi-midland-city-forest': {
    currency: 'USD',
    rows: [['Skate rental, two hours', 5, 'rental']],
  },

  // Free admission. Skate rental $7; free ice "scooters" for learners.
  'us-mi-petoskey-winter-sports-park-main': {
    currency: 'USD',
    rows: [
      ['Skate rental', 7, 'rental'],
      ['Ice scooter', 0, 'rental'],
    ],
  },

  // Skate rental $2 last season. The county page gives no admission price.
  'us-mi-saginaw-hoyt-park': {
    currency: 'USD',
    rows: [['Skate rental', 2, 'rental']],
  },

  // Free for Sterling Heights residents with ID, $5 for everyone else.
  // Rentals $4, sharpening $5.
  'us-mi-sterling-heights-dodge-park': {
    currency: 'USD',
    rows: [
      ['Admission, residents with ID', 0, 'session'],
      ['Admission, non-residents', 5, 'session'],
      ['Skate rental', 4, 'rental'],
    ],
  },

  // No reservations needed. Skate rental $9 a pair; sharpening $9 a pair.
  'us-mn-maple-grove-central-park-loop': {
    currency: 'USD',
    rows: [['Skate rental', 9, 'rental']],
  },

  // Public skating $9; 10-session punch card $70; skate rental $5; sharpening
  // $6.
  'us-mn-roseville-john-rose-oval': {
    currency: 'USD',
    rows: [
      ['Public skating', 9, 'session'],
      ['10-session punch card', 70, 'punch_card'],
      ['Skate rental', 5, 'rental'],
    ],
  },

  // Public skate and hockey $3; skate rental $2; sharpening $5/$10/$25.
  'us-mn-winona-bud-king-outdoor': {
    currency: 'USD',
    rows: [
      ['Public skate and hockey', 3, 'session'],
      ['Skate rental', 2, 'rental'],
    ],
  },

  // Drop-in skating at no charge. Skate rental and sharpening $7 a pair.
  'us-mn-woodbury-fairview-sports-center': {
    currency: 'USD',
    rows: [['Skate rental', 7, 'rental']],
  },

  // Daily admission, skate rental included: ages 0-3 free, 4-17 $2.00, 18+
  // $2.50.
  'us-mt-helena-memorial-park': {
    currency: 'USD',
    rows: [
      ['Daily admission, rental included', 0, 'day', '0-3'],
      ['Daily admission, rental included', 2, 'day', '4-17'],
      ['Daily admission, rental included', 2.5, 'day', '18+'],
    ],
  },

  // Free admission; skate rental $3. Open hockey $3 a day or $30 for the
  // season. Private rental $150/hour.
  //
  // The open-hockey fee stays in the prose: the rink itself is free, and a
  // priced skating row here would contradict that.
  'us-ne-norfolk-johnson-park': {
    currency: 'USD',
    rows: [['Skate rental', 3, 'rental']],
  },

  // $8 admission; skate rental $3, pusher $5, sharpening $5. Season pass $150;
  // 5-visit punch card $35. Drop-in hockey $10, or $100 for the season.
  'us-ne-north-platte-npice': {
    currency: 'USD',
    rows: [
      ['Admission', 8, 'session'],
      ['Skate rental', 3, 'rental'],
      ['Skate pusher', 5, 'rental'],
      ['Season pass, rental included', 150, 'season'],
      ['5-visit punch card', 35, 'punch_card'],
      ['Drop-in hockey', 10, 'session'],
      ['Drop-in hockey, season', 100, 'season'],
    ],
  },

  // Skating, skate rentals and skating aids are free; reservations required.
  'us-ne-omaha-heartwood-winterland': {
    currency: 'USD',
    rows: [['Skate rental or skating aid', 0, 'rental']],
  },

  // Free with your own skates. Rentals $5 adults, $4 for 12 and under.
  'us-ne-omaha-riverfront-skate-ribbon': {
    currency: 'USD',
    rows: [
      ['Skate rental, adults', 5, 'rental'],
      ['Skate rental, 12 and under', 4, 'rental'],
    ],
  },

  // $5 for the general public, skate rental included. Free for UNMC, UNO, UNL,
  // UNK, Clarkson College and Nebraska Medicine staff and students.
  'us-ne-omaha-unmc': {
    currency: 'USD',
    rows: [
      ['General public, rental included', 5, 'session'],
      ['Campus staff, students and families', 0, 'session'],
    ],
  },

  // Public skating $16 for nonmembers 5 and up, $8 for members and active-duty
  // military, under 5 free. Pick-up pond hockey $16. Skate rental $6.
  'us-nh-portsmouth-puddle-dock-pond': {
    currency: 'USD',
    rows: [
      ['Public skating, non-members', 16, 'session', '5+'],
      ['Public skating, members and military', 8, 'session'],
      ['Public skating', 0, 'session', 'under 5'],
      ['Pick-up pond hockey', 16, 'session', '16+'],
      ['Skate rental', 6, 'rental'],
    ],
  },

  // Adults $9, kids 4-12 $7, seniors and veterans $6, 3 and under free; skate
  // rental $6, sharpening $6.50. (An older table on the same page is ignored;
  // the note says these are the ones beside the 2026-27 dates.)
  'us-nj-cherry-hill-winterfest-cooper-river': {
    currency: 'USD',
    rows: [
      ['Adults', 9, 'session'],
      ['Kids', 7, 'session', '4-12'],
      ['Seniors and veterans', 6, 'session'],
      ['Admission', 0, 'session', '3 and under'],
      ['Skate rental', 6, 'rental'],
    ],
  },

  // Everyone entering during Winter Wonderland hours needs a ticket. Skate
  // rental $5. The site gives no 2026-27 ticket price.
  'us-nj-paramus-van-saun-winter-wonderland': {
    currency: 'USD',
    rows: [['Skate rental', 5, 'rental']],
  },

  // Skating is free. Skate rental $5 with photo ID; lockers 25 cents.
  'us-ny-albany-empire-state-plaza': {
    currency: 'USD',
    rows: [['Skate rental', 5, 'rental']],
  },

  // Adults $8, ages 6-12 and military $5, 5 and under free, individual season
  // pass $49.
  'us-ny-buffalo-canalside': {
    currency: 'USD',
    rows: [
      ['Adults', 8, 'session'],
      ['Youth and military', 5, 'session', '6-12'],
      ['Admission', 0, 'session', '5 and under'],
      ['Season pass, individual', 49, 'season'],
    ],
  },

  // Skating is free. Skate rental $2 for children, $3 for adults.
  'us-ny-buffalo-rotary-rink': {
    currency: 'USD',
    rows: [
      ['Skate rental, children', 2, 'rental'],
      ['Skate rental, adults', 3, 'rental'],
    ],
  },

  // Adults (20-64) $15; ages 7-19, 65+ and military $12; 6 and under free.
  // Skate rental $10, skate assister $5, gear $5. Season pass $50 (ages 7+).
  'us-ny-lake-placid-speed-skating-oval': {
    currency: 'USD',
    rows: [
      ['Adults', 15, 'session', '20-64'],
      ['Youth, seniors and military', 12, 'session', '7-19, 65+'],
      ['Admission', 0, 'session', '6 and under'],
      ['Skate rental', 10, 'rental'],
      ['Skate assister', 5, 'rental'],
      ['Gear rental', 5, 'rental'],
      ['Season pass, public sessions', 50, 'season', '7+'],
    ],
  },

  // Free if you bring your own skates; advance booking required. Skate rental
  // $18.72-$60.32 depending on the date. Helmets free.
  'us-ny-new-york-bryant-park': {
    currency: 'USD',
    rows: [
      ['Skate rental, from', 18.72, 'rental'],
      ['Helmet', 0, 'rental'],
    ],
  },

  // Admission $15 for all ages; skate rental $7.
  'us-ny-new-york-clove-lakes': {
    currency: 'USD',
    rows: [
      ['Admission, all ages', 15, 'session'],
      ['Skate rental', 7, 'rental'],
    ],
  },

  // Timed tickets: General Skate from $22, VIP Skate from $131.
  'us-ny-new-york-rockefeller-center': {
    currency: 'USD',
    rows: [
      ['General Skate, from', 22, 'session'],
      ['VIP Skate, from', 131, 'session'],
    ],
  },

  // NYC Parks lists adults at $16 off-peak, $28 peak and $40 prime; seniors
  // and ages 4-12 $11; skate rental $12; lockers $8.
  'us-ny-new-york-wollman-rink': {
    currency: 'USD',
    rows: [
      ['Adults, off-peak', 16, 'session'],
      ['Adults, peak', 28, 'session'],
      ['Adults, prime', 40, 'session'],
      ['Seniors and children', 11, 'session', '4-12'],
      ['Skate rental', 12, 'rental'],
    ],
  },

  // Adults $5, youth $2, family $14 (2 adults, 4 youth), college students with
  // ID $3, skate rental $3, season pass $60, value pass $20.
  'us-ny-rochester-mlk-park': {
    currency: 'USD',
    rows: [
      ['Adults', 5, 'session'],
      ['Youth', 2, 'session'],
      ['Family, 2 adults and 4 youth', 14, 'session'],
      ['College students with ID', 3, 'session'],
      ['Skate rental', 3, 'rental'],
      ['Season pass', 60, 'season'],
      ['Value pass', 20, 'unknown'],
    ],
  },

  // Adults $5, 12 and under $3, 55 and over $3, skate rental $5.
  'us-ny-syracuse-clinton-square': {
    currency: 'USD',
    rows: [
      ['Adults', 5, 'session'],
      ['Admission', 3, 'session', '12 and under'],
      ['Admission', 3, 'session', '55+'],
      ['Skate rental', 5, 'rental'],
    ],
  },

  // $12 a person including skate rental; children 5 and under free with a paid
  // adult.
  'us-oh-cincinnati-elm-street-plaza': {
    currency: 'USD',
    rows: [
      ['Admission, rental included', 12, 'session'],
      ['Admission with a paid adult', 0, 'session', '5 and under'],
    ],
  },

  // $15 including skate rental, or a 10-pack for $130.
  'us-oh-cleveland-public-square': {
    currency: 'USD',
    rows: [
      ['Admission, rental included', 15, 'session'],
      ['10-pack', 130, 'punch_card'],
    ],
  },

  // Admission free for everyone. Skate rental $5 (youth 1 to adult 13).
  'us-oh-cuyahoga-falls-downtown': {
    currency: 'USD',
    rows: [['Skate rental', 5, 'rental']],
  },

  // Admission $7; skate rental $3 more. Age 3 and under free with a paying
  // adult.
  'us-oh-dayton-riverscape': {
    currency: 'USD',
    rows: [
      ['Admission', 7, 'session'],
      ['Skate rental', 3, 'rental'],
      ['Admission with a paying adult', 0, 'session', '3 and under'],
    ],
  },

  // Recreational skating: ages 0-5 free, 6-13 $4, 14 and up $5; skate rental
  // $3. Hockey sessions: 0-5 free, 6-15 $5, 16 and up $9. Cheap Skate sessions
  // have $1 rentals.
  'us-or-ashland-rotary-centennial': {
    currency: 'USD',
    rows: [
      ['Recreational skating', 0, 'session', '0-5'],
      ['Recreational skating', 4, 'session', '6-13'],
      ['Recreational skating', 5, 'session', '14+'],
      ['Hockey session', 5, 'session', '6-15'],
      ['Hockey session', 9, 'session', '16+'],
      ['Skate rental', 3, 'rental'],
      ['Skate rental, Cheap Skate sessions', 1, 'rental'],
    ],
  },

  // Drop-in public skate: adult (19-64) $10, older adult (65-79) $9, youth
  // (3-18) and 80+ $8, 3 and under free; skate rental $4. Family, Cheap Skate
  // and With A Child Skate sessions are $8 including rentals.
  'us-or-bend-the-pavilion': {
    currency: 'USD',
    rows: [
      ['Drop-in public skate, adults', 10, 'session', '19-64'],
      ['Drop-in public skate, older adults', 9, 'session', '65-79'],
      ['Drop-in public skate, youth and 80+', 8, 'session', '3-18, 80+'],
      ['Drop-in public skate', 0, 'session', '3 and under'],
      ['Skate rental', 4, 'rental'],
      ['Family or Cheap Skate session, rental included', 8, 'session'],
    ],
  },

  // Per session: 13 and up $18, 5-12 $14, 4 and under free with a paying
  // adult; skate assist $8. Thanksgiving and winter break: $20 / $15 / free,
  // skate assist $10. Season pass $200, $100 each additional skater.
  'us-or-sunriver-village': {
    currency: 'USD',
    rows: [
      ['Session', 18, 'session', '13+'],
      ['Session', 14, 'session', '5-12'],
      ['Session with a paying adult', 0, 'session', '4 and under'],
      ['Skate assist', 8, 'rental'],
      ['Holiday session', 20, 'session', '13+'],
      ['Holiday session', 15, 'session', '5-12'],
      ['Skate assist, holidays', 10, 'rental'],
      ['Season pass, first skater', 200, 'season'],
      ['Season pass, each additional skater', 100, 'season'],
    ],
  },

  // Public skate $8 youth (17 and under) and seniors (62+), $9 adults; skate
  // rental $4. Season passes $70-$80 resident, $100-$110 non-resident. Stick
  // time $12 a player, goalies free.
  'us-pa-bethlehem-municipal-ice-rink': {
    currency: 'USD',
    rows: [
      ['Public skate, youth and seniors', 8, 'session', '17 and under, 62+'],
      ['Public skate, adults', 9, 'session'],
      ['Skate rental', 4, 'rental'],
      ['Season pass, resident, from', 70, 'season'],
      ['Season pass, non-resident, from', 100, 'season'],
      ['Stick time', 12, 'session'],
      ['Stick time, goalies', 0, 'session'],
    ],
  },

  // Admission $8 age 10 and under, $10 age 11 and older; skate rental $11.
  // Groups of 10+ $16 a head with rental. College students $3 on Thursdays.
  'us-pa-philadelphia-dilworth-park': {
    currency: 'USD',
    rows: [
      ['Admission', 8, 'session', '10 and under'],
      ['Admission', 10, 'session', '11+'],
      ['Skate rental', 11, 'rental'],
      ['Groups of 10 or more, rental included', 16, 'session'],
      ['College students, Thursday', 3, 'session'],
    ],
  },

  // Skating admission $5, skate rental $12. Entry to the Winterfest site is
  // free.
  'us-pa-philadelphia-riverrink': {
    currency: 'USD',
    rows: [
      ['Skating admission', 5, 'session'],
      ['Skate rental', 12, 'rental'],
    ],
  },

  // Adults $6, seniors and veterans $5, youth $3; skate rental $3.
  'us-pa-pittsburgh-schenley-park': {
    currency: 'USD',
    rows: [
      ['Adults', 6, 'session'],
      ['Seniors and veterans', 5, 'session'],
      ['Youth', 3, 'session'],
      ['Skate rental', 3, 'rental'],
    ],
  },

  // Admission (3 hours from purchase): adults $9, children 12 and under $6,
  // seniors 65+ $6. Walk-up specials $7. Skate rental $8.41, locker $3.27,
  // helmet $2. Season passes: adult $90, child or senior $50, family $250.
  'us-ri-providence-the-providence-rink': {
    currency: 'USD',
    rows: [
      ['Admission, three hours, adults', 9, 'session'],
      ['Admission, three hours, children', 6, 'session', '12 and under'],
      ['Admission, three hours, seniors', 6, 'session', '65+'],
      ['Walk-up special, military or college night', 7, 'session'],
      ['Skate rental', 8.41, 'rental'],
      ['Helmet', 2, 'rental'],
      ['Season pass, adult', 90, 'season'],
      ['Season pass, child or senior', 50, 'season'],
      ['Season pass, family of four', 250, 'season'],
    ],
  },

  // Day pass $10, free for 5 and under with an adult. Skate rental $5. Family
  // pass (4 skaters, 4 rentals) $50.
  'us-sd-rapid-city-main-street-square': {
    currency: 'USD',
    rows: [
      ['Day pass', 10, 'day'],
      ['Day pass with an adult', 0, 'day', '5 and under'],
      ['Skate rental', 5, 'rental'],
      ['Family pass, 4 skaters with rental', 50, 'day'],
    ],
  },

  // $5 per person; $3 for 60+, military, students and 3 and under. 10-punch
  // pass $50 (includes rental). Skate rental $3; trainers $3; helmet $1.
  // Monday Family Night $3 with free skate rental.
  'us-ut-logan-laub-plaza': {
    currency: 'USD',
    rows: [
      ['Admission', 5, 'session'],
      ['Seniors, military, students and toddlers', 3, 'session', '60+, 3 and under'],
      ['10-punch pass, rental included', 50, 'punch_card'],
      ['Skate rental', 3, 'rental'],
      ['Trainer or walker', 3, 'rental'],
      ['Helmet', 1, 'rental'],
      ['Monday Family Night, rental included', 3, 'session'],
    ],
  },

  // Skating with rental $25; bring your own skates $15.
  'us-ut-park-city-resort-center': {
    currency: 'USD',
    rows: [
      ['Admission, rental included', 25, 'session'],
      ['Admission, own skates', 15, 'session'],
    ],
  },

  // Adults $15, children 4-12 $11, 3 and under $5, seniors and military $14 -
  // skates included. Bring your own skates $10.
  'us-ut-salt-lake-city-gallivan-center': {
    currency: 'USD',
    rows: [
      ['Adults, rental included', 15, 'session'],
      ['Children, rental included', 11, 'session', '4-12'],
      ['Admission, rental included', 5, 'session', '3 and under'],
      ['Seniors and military, rental included', 14, 'session'],
      ['Admission, own skates', 10, 'session'],
    ],
  },

  // General admission (4 and up): Mon-Tue $11, Wed-Thu $15, Fri-Sun $18.
  // Winter break $18 every day. Toddler with skates (3 and under) $6. Season
  // pass $119. Admission includes 75 minutes and skate rental.
  'us-wa-olympia-oly-on-ice': {
    currency: 'USD',
    rows: [
      ['General admission, Mon and Tue', 11, 'session', '4+'],
      ['General admission, Wed and Thu', 15, 'session', '4+'],
      ['General admission, Fri to Sun', 18, 'session', '4+'],
      ['General admission, winter break', 18, 'session', '4+'],
      ['Toddler with skates', 6, 'session', '3 and under'],
      ['Season pass', 119, 'season'],
    ],
  },

  // Admission: adult (13+) $10.95, youth (3-12) $7.95, 2 and under free;
  // skate rental $7.95; helmets free. Winter Value Pass adult $33.95, youth
  // $27.95. Unlimited Ice Pass adult $39.95, youth $28.95, unlimited rental
  // add-on $19.95.
  'us-wa-spokane-numerica-skate-ribbon': {
    currency: 'USD',
    rows: [
      ['Adults', 10.95, 'session', '13+'],
      ['Youth', 7.95, 'session', '3-12'],
      ['Admission', 0, 'session', '2 and under'],
      ['Skate rental', 7.95, 'rental'],
      ['Helmet', 0, 'rental'],
      ['Winter Value Pass, adult', 33.95, 'unknown'],
      ['Winter Value Pass, youth', 27.95, 'unknown'],
      ['Unlimited Ice Pass, adult', 39.95, 'season'],
      ['Unlimited Ice Pass, youth', 28.95, 'season'],
      ['Unlimited rental add-on', 19.95, 'season'],
    ],
  },

  // No admission price published. Skate rental at The Goaltender is $3.
  'us-wi-appleton-jones': {
    currency: 'USD',
    rows: [['Skate rental', 3, 'rental']],
  },

  // Rotary Lights says skate rental is free. No rink admission price
  // published.
  'us-wi-la-crosse-riverside': {
    currency: 'USD',
    rows: [['Skate rental', 0, 'rental']],
  },

  // Adult (13+) $12, youth (5-12) $10, age 4 and under $8; skate rental $3.
  // Helmets and skate aids are lent free.
  'us-wy-casper-david-street-station': {
    currency: 'USD',
    rows: [
      ['Adults', 12, 'session', '13+'],
      ['Youth', 10, 'session', '5-12'],
      ['Admission', 8, 'session', '4 and under'],
      ['Skate rental', 3, 'rental'],
      ['Helmet or skate aid', 0, 'rental'],
    ],
  },
};

/**
 * Notes the parser found an amount in that are not promoted, and why.
 *
 * Kept rather than dropped so a later pass does not start from scratch, and so
 * the count in the commit message is checkable: these are the ones the prose
 * cannot answer, not the ones nobody looked at.
 */
export const DECLINED = {
  'ca-nb-saint-john-gathering-space': 'says only that public skating is free, which `cost` already carries',
  'ca-ns-new-glasgow-north-end-recreation-centre': 'says only that public skating is free',
  'ca-nl-conception-bay-south-community-park': 'tourism listing calls the park free; the town gives no rink price',
  'ca-on-brampton-gore-meadows': 'says only that drop-in skating is free',
  'us-co-evergreen-evergreen-lake': 'admission and rentals are mentioned with no amounts',
  'us-id-idaho-falls-tautphaus-park': 'rink is free; the arena rents skates at no stated price',
  'us-mi-detroit-campus-martius': 'rate is set each season and the page gives only a $2 cardholder discount',
  'us-nh-manchester-dorrs-pond': 'says only that the pond is cleared free of charge',
  'us-nj-toms-river-winding-river-outdoor': 'the fee flyer is for the skating center and may not price the outdoor sheet',
  'us-ny-yonkers-tibbetts-brook-park': 'says only that county skating is free',
  'us-oh-akron-lock-3': 'party prices and a Wednesday discount, no general admission price',
  'us-vt-fairlee-lake-morey-skating-trail': 'says only that the trail is free, donations accepted',
  'us-vt-stowe-spruce-peak-village': 'a third-party listing calls it free; the resort gives no price',
};
