// What each hours_note actually says, written out by hand.
//
// The parser in scripts/structure.mjs marks 555 rinks' hours "confident". That
// flag does not survive reading the notes it passed. Four failures, all of them
// in the confident set:
//
//   day scoping    "Weekdays 3:30-10 pm, weekends 9 am-10 pm" gives the second
//                  window Mon-Fri as well, because `daysBefore` looks back 48
//                  characters and "weekday" is in them. Roughly half of the
//                  two-clause notes. "Mon-Thu" and "Sun-Thu" come out as two
//                  days rather than a range.
//   lights         "Every Minneapolis rink is lit daily 4:30-9 pm" became
//                  opening hours for 17 rinks. The ice is there all day; the
//                  lights are the evening. That is `lights_until`.
//   the building   "Fieldhouse or warming trailer Tue, Thu, Fri 5-9 pm" became
//                  the rink's hours for 30 Sudbury rinks whose own note says
//                  "Ice open any time once ready". Regina's 15 shelters and
//                  Saint Paul's warming rooms are the same mistake.
//   inversions     "Closed 10 pm-8 am" and "Used by the school Mon-Fri 8 am-5
//                  pm" were promoted as when the rink is OPEN.
//
// So nothing here is promoted from the parse. Every window below was read off
// the note and written out, which also fixes the cases the parser got right but
// incomplete — it kept only the first two windows, so Minnetonka lost Saturday
// and Sunday and would have told a skater the rink was shut.
//
// Keyed by one rink id; `scripts/promote.mjs` applies each decision to every
// rink whose hours_note is byte-identical. Days are written 'daily',
// 'mon-fri', 'sat,sun', 'mon,wed,fri' — expanded by the script, because typing
// 450 seven-element arrays is how a Tuesday goes missing.
//
// What is left alone, and why it is not timidity:
//
//   shelter and staffing hours, where the note says the ice is open outside
//   them. A window that describes the warming hut is worse than no window.
//   session start times ("Mon-Thu 4 and 6 pm"), which are not a window.
//   last season's hours where the source has not posted this season's.
//   "peak times", "mostly 7-8:30 pm", and anything else a time that is
//   explicitly approximate.
//
// `conditions_permitting` is set wherever the note hangs the hours on weather
// or ice. It is not decoration: the app must not say "Open now" when the hours
// describe the gate rather than the ice.

/**
 * regular / closures: [days, open, close, reason?]. lights_until: 'HH:MM'.
 *
 * `cp` is conditions_permitting and `unposted` is the source declining to
 * publish hours, both shortened because they are on half these entries.
 */
export const HOURS = {
  // Daily 7 am-10 pm; closed during snowstorms. (x56, Gatineau)
  'ca-qc-gatineau-college-saint-alexandre-de-la-gatineau': {
    regular: [['daily', '07:00', '22:00']],
    cp: true,
  },

  // Daily 10 am-9 pm, weather permitting. (x29, Sherbrooke)
  'ca-qc-sherbrooke-base-de-plein-air-andre-nadeau': {
    regular: [['daily', '10:00', '21:00']],
    cp: true,
  },

  // 9 am-10 pm, December to March, weather permitting. (x25, Kitchener)
  'ca-on-kitchener-admiral-park': {
    regular: [['daily', '09:00', '22:00']],
    cp: true,
  },

  // Mon-Fri 4-9 pm; Sat, Sun and school days off 1-9 pm. (x20)
  'ca-qc-trois-rivieres-patinoire-du-parc-claude-champoux': {
    regular: [
      ['mon-fri', '16:00', '21:00'],
      ['sat,sun', '13:00', '21:00'],
    ],
  },

  // Every Minneapolis rink is lit daily 4:30-9 pm. (x17)
  'us-mn-minneapolis-40th-street': { lights_until: '21:00' },

  // 7 am-9 pm in season. No set opening date; depends on a run of very cold
  // days. (x15, Kingston)
  'ca-on-kingston-cataraqui-woods-park': {
    regular: [['daily', '07:00', '21:00']],
    cp: true,
  },

  // Daily 7 am-10 pm (2025-26). (x15, Laval)
  'ca-qc-laval-parc-champenois': { regular: [['daily', '07:00', '22:00']] },

  // Daily 9 am-10 pm, weather permitting. Crews keep the ice Mon-Thu 3-10 pm
  // and Fri-Sun noon-10 pm. (x12 — the crew shift is not a closure)
  'ca-qc-pointe-claire-anneau-du-village': {
    regular: [['daily', '09:00', '22:00']],
    cp: true,
  },

  // Open daily 5 am-11 pm when the ice is in. (x10, Okotoks)
  'ca-ab-okotoks-ardiel-park': {
    regular: [['daily', '05:00', '23:00']],
    cp: true,
  },

  // Lit 4-10 pm when open. (x10, St Cloud)
  'us-mn-st-cloud-centennial': { lights_until: '22:00', cp: true },

  // Mon-Fri 4-9 pm; Sat, Sun and school holidays noon-5 pm and 6-9 pm. (x9)
  'ca-qc-drummondville-patinoire-boisbriand': {
    regular: [
      ['mon-fri', '16:00', '21:00'],
      ['sat,sun', '12:00', '17:00'],
      ['sat,sun', '18:00', '21:00'],
    ],
  },

  // Daily 7 am-11 pm. (x8, Longueuil)
  'ca-qc-longueuil-parc-alain-forget': { regular: [['daily', '07:00', '23:00']] },

  // Daily 7 am-10 pm (2025-26). Chalet open and rink supervised Sat-Sun 10
  // am-9 pm. (x7)
  'ca-qc-laval-parc-chopin': { regular: [['daily', '07:00', '22:00']] },

  // Minnetonka: Sun noon-7 pm, Mon-Fri 4:30-9 pm, Sat noon-9 pm. (x7)
  'us-mn-minnetonka-covington': {
    regular: [
      ['mon-fri', '16:30', '21:00'],
      ['sat', '12:00', '21:00'],
      ['sun', '12:00', '19:00'],
    ],
    cp: true,
  },

  // 5 am-11 pm when weather and ice allow. (x6, Leduc)
  'ca-ab-leduc-caledonia-park': {
    regular: [['daily', '05:00', '23:00']],
    cp: true,
  },

  // Daily 10 am-11 pm when open. (x6, Rouyn-Noranda)
  'ca-qc-rouyn-noranda-ecole-iberville': {
    regular: [['daily', '10:00', '23:00']],
    cp: true,
  },

  // Lit rinks 4:45-10 pm. (x6, Brooklyn Park)
  'us-mn-brooklyn-park-brookdale': { lights_until: '22:00', cp: true },

  // Joint Hopkins-Minnetonka program, same timetable. (x6)
  'us-mn-hopkins-burnes': {
    regular: [
      ['mon-fri', '16:30', '21:00'],
      ['sat', '12:00', '21:00'],
      ['sun', '12:00', '19:00'],
    ],
    cp: true,
  },

  // Rink power 4:00-9:30 pm: press the ON button at the rink. (x6, Green Bay)
  'us-wi-green-bay-astor': { lights_until: '21:30', cp: true },

  // Park hours 5 am-10 pm. No rink hours or season dates published. (x6)
  'us-wi-middleton-esser-pond': { unposted: true },

  // Weekdays 3:30-10 pm, weekends 9 am-10 pm. No attendant. (x5, Levis)
  'ca-qc-levis-parc-de-la-pruchiere': {
    regular: [
      ['mon-fri', '15:30', '22:00'],
      ['sat,sun', '09:00', '22:00'],
    ],
  },

  // Closed 10 pm-8 am. Can open from mid-December, weather permitting. (x5)
  'ca-qc-westmount-jardins-queen-elizabeth': {
    regular: [['daily', '08:00', '22:00']],
    cp: true,
  },

  // Open 6 am-11 pm daily. Closed while staff maintain the ice in the morning,
  // and when it is too warm or below -23C. (x4)
  'ca-ab-fort-saskatchewan-mowat': {
    regular: [['daily', '06:00', '23:00']],
    cp: true,
  },

  // Mon-Fri 4-10 pm, Sat-Sun 10 am-10 pm (2025-26). (x4, Montreal)
  'ca-qc-montreal-parc-de-talcy': {
    regular: [
      ['mon-fri', '16:00', '22:00'],
      ['sat,sun', '10:00', '22:00'],
    ],
  },

  // Lit daily 4:30-9 pm, and often to 10:15 pm because of the broomball rinks.
  'us-mn-minneapolis-logan': { lights_until: '21:00' },

  // Mon-Fri 3-10 pm, Sat-Sun 10 am-10 pm, weather permitting. (x3)
  'ca-on-sault-ste-marie-anna-mccrea-rink': {
    regular: [
      ['mon-fri', '15:00', '22:00'],
      ['sat,sun', '10:00', '22:00'],
    ],
    cp: true,
  },

  // Open ice except 1-3 pm and 6-7 pm daily, which is recreational skating
  // only. (x3, Charlottetown)
  'ca-pe-charlottetown-gordie-griffin': {
    closures: [
      ['daily', '13:00', '15:00', 'public_skate_only'],
      ['daily', '18:00', '19:00', 'public_skate_only'],
    ],
  },

  // Mon-Fri 3:30-9 pm; Sat, Sun, holidays and school PD days 11 am-9 pm. (x3)
  'ca-qc-magog-hautes-sources': {
    regular: [
      ['mon-fri', '15:30', '21:00'],
      ['sat,sun', '11:00', '21:00'],
    ],
  },

  // Daily 10 am-9:30 pm; heated skate room 10 am-10 pm. (x3)
  'ca-qc-mont-tremblant-espace-public': { regular: [['daily', '10:00', '21:30']] },

  // Lights 5-10 pm daily once the ice is ready. (x3, Moose Jaw)
  'ca-sk-moose-jaw-kinsmen-east-end-park': { lights_until: '22:00', cp: true },

  // Skating only, no sticks or pucks: Thu 6-8 pm, Sat & Sun 1-3 pm. (x3)
  'ca-sk-saskatoon-archibald-mcdonald-park': {
    closures: [
      ['thu', '18:00', '20:00', 'public_skate_only'],
      ['sat,sun', '13:00', '15:00', 'public_skate_only'],
    ],
    unposted: true,
  },

  // Mon-Fri noon-10 pm, Sat-Sun 10 am-10 pm. Closed when the ice is soft. (x3)
  'us-mt-bozeman-beall': {
    regular: [
      ['mon-fri', '12:00', '22:00'],
      ['sat,sun', '10:00', '22:00'],
    ],
    cp: true,
  },

  // Open daily 9 am-9 pm when the ice is ready. (x2, Winnipeg)
  'ca-mb-winnipeg-harbourview-recreation-complex': {
    regular: [['daily', '09:00', '21:00']],
    cp: true,
  },

  // 2025-26 hours: daily 1-5 p.m. and 6-9 p.m., weather and ice permitting.
  'ca-nb-edmundston-bill-turgeon-oval': {
    regular: [
      ['daily', '13:00', '17:00'],
      ['daily', '18:00', '21:00'],
    ],
    cp: true,
  },

  // 10 am-10 pm in season, weather permitting. (x2, Brampton)
  'ca-on-brampton-mount-pleasant': {
    regular: [['daily', '10:00', '22:00']],
    cp: true,
  },

  // 10 am-10 pm daily, weather permitting. (x2, Richmond Hill)
  'ca-on-richmond-hill-bayview-hill': {
    regular: [['daily', '10:00', '22:00']],
    cp: true,
  },

  // Weekdays 3:30-10 pm, weekends 9 am-10 pm. No attendant. (x2, Levis)
  'ca-qc-levis-parc-du-carrefour-carrefour-des-ponts': {
    regular: [
      ['mon-fri', '15:30', '22:00'],
      ['sat,sun', '09:00', '22:00'],
    ],
  },

  // Daily 8 am-11 pm when open. (x2, Rouyn-Noranda)
  'ca-qc-rouyn-noranda-clericy': {
    regular: [['daily', '08:00', '23:00']],
    cp: true,
  },

  // Used by the school Mon-Fri 8 am-5 pm. (x2) — the school day is when the
  // rink is NOT available, which is a closure, not an opening.
  'ca-qc-saint-jerome-ecole-primaire-mariboise': {
    closures: [['mon-fri', '08:00', '17:00', 'booked']],
  },

  // Mon-Fri 5-9 pm, Sat-Sun and holidays 10 am-9 pm. (x2, Sherbrooke)
  'ca-qc-sherbrooke-parc-de-marie-mediatrice': {
    regular: [
      ['mon-fri', '17:00', '21:00'],
      ['sat,sun', '10:00', '21:00'],
    ],
  },

  // Skating only, no sticks or pucks: Sat 1-3 pm. (x2, Saskatoon)
  'ca-sk-saskatoon-achs-park': {
    closures: [['sat', '13:00', '15:00', 'public_skate_only']],
    unposted: true,
  },

  // Tue & Thu 6-8 pm, Sat 12-2 pm. (x2)
  'ca-sk-saskatoon-brunskill-school': {
    closures: [
      ['tue,thu', '18:00', '20:00', 'public_skate_only'],
      ['sat', '12:00', '14:00', 'public_skate_only'],
    ],
    unposted: true,
  },

  // Tue & Thu 7-9 pm, Sun 2-4 pm. (x2)
  'ca-sk-saskatoon-caswell-community-school': {
    closures: [
      ['tue,thu', '19:00', '21:00', 'public_skate_only'],
      ['sun', '14:00', '16:00', 'public_skate_only'],
    ],
    unposted: true,
  },

  // Wed & Fri 7-9 pm, Sun 2-4 pm. (x2)
  'ca-sk-saskatoon-dundonald-park': {
    closures: [
      ['wed,fri', '19:00', '21:00', 'public_skate_only'],
      ['sun', '14:00', '16:00', 'public_skate_only'],
    ],
    unposted: true,
  },

  // Wed 7-9 pm, Sat & Sun 1-3 pm. (x2)
  'ca-sk-saskatoon-henry-kelsey-school': {
    closures: [
      ['wed', '19:00', '21:00', 'public_skate_only'],
      ['sat,sun', '13:00', '15:00', 'public_skate_only'],
    ],
    unposted: true,
  },

  // Park hours 6 am - 10:30 pm daily; the rink is open weather permitting.
  'us-ia-ames-river-valley-park-figure': {
    regular: [['daily', '06:00', '22:30']],
    cp: true,
  },

  // Sun.-Thu. 7 am-9 pm, Fri.-Sat. 7 am-11 pm when open. (x2, Schaumburg)
  'us-il-schaumburg-timbercrest': {
    regular: [
      ['sun-thu', '07:00', '21:00'],
      ['fri,sat', '07:00', '23:00'],
    ],
    cp: true,
  },

  // Weather permitting: Mon-Fri 3-8 pm, Sat-Sun noon-8 pm. (x2, Petoskey)
  'us-mi-petoskey-winter-sports-park-hockey': {
    regular: [
      ['mon-fri', '15:00', '20:00'],
      ['sat,sun', '12:00', '20:00'],
    ],
    cp: true,
  },

  // Lit rinks 4:45-10 pm. Push-button lights stay on until 10 pm. (x2)
  'us-mn-brooklyn-park-norwood': { lights_until: '22:00', cp: true },

  // When open, every day 8 am-10 pm. (x2, Lebanon)
  'us-nh-lebanon-pat-walsh-park-hockey': {
    regular: [['daily', '08:00', '22:00']],
    cp: true,
  },

  // Park hours 6 am-10 pm. Weather closures on the hotline. (x2, Waukesha)
  'us-wi-waukesha-buchner': {
    regular: [['daily', '06:00', '22:00']],
    cp: true,
  },

  // Ice trail daily 10 am-11 pm, mid-November to mid-March, weather dependent.
  'ca-ab-calgary-bowness-park': {
    regular: [['daily', '10:00', '23:00']],
    cp: true,
  },

  // Ice trail daily 11 am-10 pm, weather dependent.
  'ca-ab-calgary-north-glenmore-park': {
    regular: [['daily', '11:00', '22:00']],
    cp: true,
  },

  // 5 am-11 pm when open.
  'ca-ab-calgary-princes-island-park': {
    regular: [['daily', '05:00', '23:00']],
    cp: true,
  },

  // 9 am-10 pm daily in winter, weather dependent.
  'ca-ab-calgary-west-confederation-park': {
    regular: [['daily', '09:00', '22:00']],
    cp: true,
  },

  // Lights on 4:30-10:30 pm every night.
  'ca-ab-camrose-st-pats': { lights_until: '22:30' },

  // IceWay and ice surface 10 am-10 pm; Rundle Family Centre 9 am-10 pm.
  'ca-ab-edmonton-rundle-park': { regular: [['daily', '10:00', '22:00']] },

  // Ice 8:30 am-10:30 pm.
  'ca-ab-edmonton-the-meadows': { regular: [['daily', '08:30', '22:30']] },

  // Drop-in typically Mon-Thu and Sat-Sun 11 am-4 pm; check the schedule.
  'ca-ab-red-deer-setters-place-oval': {
    regular: [
      ['mon-thu', '11:00', '16:00'],
      ['sat,sun', '11:00', '16:00'],
    ],
    cp: true,
    unposted: true,
  },

  // Sun-Thu 10 am-9 pm, Fri-Sat 10 am-10 pm.
  'ca-bc-kamloops-riverside-park-loop': {
    regular: [
      ['sun-thu', '10:00', '21:00'],
      ['fri,sat', '10:00', '22:00'],
    ],
    cp: true,
  },

  // Daily 9 am-10 pm when it opened in December 2024; the city's page gives no
  // hours now.
  'ca-mb-brandon-community-sportsplex': { unposted: true },

  // November-March, weather dependent. Mon-Fri 5-9 pm, Sat-Sun 1-9 pm. Outside
  // those hours skate at your own risk; lights off at 10 pm.
  'ca-mb-portage-la-prairie-koko-platz': {
    regular: [
      ['mon-fri', '17:00', '21:00'],
      ['sat,sun', '13:00', '21:00'],
    ],
    lights_until: '22:00',
    cp: true,
  },

  // Open daily 8 am-9:30 pm when the ice is ready.
  'ca-mb-winnipeg-kildonan-park-skating-pond': {
    regular: [['daily', '08:00', '21:30']],
    cp: true,
  },

  // 10 am-10 pm daily, weather permitting; cleared by staff each morning.
  'ca-on-barrie-circle-at-the-centre': {
    regular: [['daily', '10:00', '22:00']],
    cp: true,
  },

  // Open for hockey 10 am-10 pm daily, weather permitting.
  'ca-on-barrie-will-dwyer-park': {
    regular: [['daily', '10:00', '22:00']],
    cp: true,
  },

  // 9 am-10 pm in season, weather permitting.
  'ca-on-brampton-boreham-park': {
    regular: [['daily', '09:00', '22:00']],
    cp: true,
  },

  // Within 8 am-10 pm, on a weekly schedule of public skate, shinny by age
  // group and weekend parent-and-child shoot-around.
  'ca-on-brampton-gore-meadows': { regular: [['daily', '08:00', '22:00']] },

  // Mon-Fri 4-10 pm, Sat-Sun noon-10 pm; hours change with the temperature.
  'ca-on-greater-sudbury-queens-athletic-skating-oval': {
    regular: [
      ['mon-fri', '16:00', '22:00'],
      ['sat,sun', '12:00', '22:00'],
    ],
    cp: true,
  },

  // Mon-Fri 4-8 pm, Sat noon-8 pm, Sun noon-6 pm.
  'ca-on-greater-sudbury-ramsey-lake-skating-path': {
    regular: [
      ['mon-fri', '16:00', '20:00'],
      ['sat', '12:00', '20:00'],
      ['sun', '12:00', '18:00'],
    ],
  },

  // Daily 8 am-10 pm in season.
  'ca-on-kingston-springer-market-square': { regular: [['daily', '08:00', '22:00']] },

  // Daily 9 am-10 pm, weather dependent.
  'ca-on-kitchener-city-hall': {
    regular: [['daily', '09:00', '22:00']],
    cp: true,
  },

  // Daily 8 am-11 pm, weather dependent.
  'ca-on-kitchener-victoria-park': {
    regular: [['daily', '08:00', '23:00']],
    cp: true,
  },

  // Daily 10 am-10 pm, weather permitting.
  'ca-on-london-victoria-park': {
    regular: [['daily', '10:00', '22:00']],
    cp: true,
  },

  // Daily 8 am-10 pm, weather permitting.
  'ca-on-ottawa-jim-tubman': {
    regular: [['daily', '08:00', '22:00']],
    cp: true,
  },

  // Mon-Fri noon-10 pm, Sat-Sun 10 am-10 pm.
  'ca-on-sault-ste-marie-clergue-park-skating-trail': {
    regular: [
      ['mon-fri', '12:00', '22:00'],
      ['sat,sun', '10:00', '22:00'],
    ],
  },

  // Mon-Fri noon-9 pm, Sat-Sun 10 am-9 pm.
  'ca-on-sault-ste-marie-downtown-plaza': {
    regular: [
      ['mon-fri', '12:00', '21:00'],
      ['sat,sun', '10:00', '21:00'],
    ],
  },

  // Daily 9 am-10 pm in winter, weather permitting.
  'ca-on-waterloo-public-square': {
    regular: [['daily', '09:00', '22:00']],
    cp: true,
  },

  // Daily 7:30 am-10:30 pm, weather permitting.
  'ca-on-windsor-city-hall-square': {
    regular: [['daily', '07:30', '22:30']],
    cp: true,
  },

  // Mondays 5-7 pm and Sundays 12-2 pm, weather permitting.
  'ca-on-windsor-lanspeary-lions': {
    regular: [
      ['mon', '17:00', '19:00'],
      ['sun', '12:00', '14:00'],
    ],
    cp: true,
  },

  // Open ice except Sundays 2-4 p.m., recreational skating only.
  'ca-pe-charlottetown-elmer-macfadyen': {
    closures: [['sun', '14:00', '16:00', 'public_skate_only']],
  },

  // Open ice except 11 a.m.-1 p.m. and 7-9 p.m. daily, recreational skating
  // only.
  'ca-pe-charlottetown-winsloe-lions-club': {
    closures: [
      ['daily', '11:00', '13:00', 'public_skate_only'],
      ['daily', '19:00', '21:00', 'public_skate_only'],
    ],
  },

  // Daily 1-9 p.m. in the Winter 2025 guide; an older page says 1-10 p.m.
  'ca-pe-cornwall-terry-fox': {
    regular: [['daily', '13:00', '21:00']],
    cp: true,
  },

  // Mon-Fri 3-9 pm (Tue from 4:15 pm); Sat, Sun and school holidays 10 am-9 pm.
  'ca-qc-drummondville-patinoire-guillemette': {
    regular: [
      ['mon,wed,thu,fri', '15:00', '21:00'],
      ['tue', '16:15', '21:00'],
      ['sat,sun', '10:00', '21:00'],
    ],
  },

  // Mon-Fri 5-9 pm; Sat, Sun and school holidays 10 am-9 pm.
  'ca-qc-drummondville-patinoire-jean-gamelin': {
    regular: [
      ['mon-fri', '17:00', '21:00'],
      ['sat,sun', '10:00', '21:00'],
    ],
  },

  // Mon-Fri 4:15-9:15 pm; Sat and Sun 11 am-8 pm; school holidays noon-9 pm.
  'ca-qc-drummondville-patinoire-michel-houle': {
    regular: [
      ['mon-fri', '16:15', '21:15'],
      ['sat,sun', '11:00', '20:00'],
    ],
  },

  // Mon-Fri 4-9 pm; Sat and Sun noon-5 pm and 6-9 pm.
  'ca-qc-drummondville-sentier-parc-bellevue': {
    regular: [
      ['mon-fri', '16:00', '21:00'],
      ['sat,sun', '12:00', '17:00'],
      ['sat,sun', '18:00', '21:00'],
    ],
  },

  // Mon-Fri noon-9 pm; Sat and Sun 9:30 am-9 pm.
  'ca-qc-drummondville-sentier-parc-de-la-seigneurie': {
    regular: [
      ['mon-fri', '12:00', '21:00'],
      ['sat,sun', '09:30', '21:00'],
    ],
  },

  // Daily 9 am-9 pm. (The city's overview page says 10 pm.)
  'ca-qc-gatineau-parc-des-cedres': { regular: [['daily', '09:00', '21:00']] },

  // Daily 9 am-9 pm; early-season hours may vary.
  'ca-qc-granby-parc-daniel-johnson': { regular: [['daily', '09:00', '21:00']] },

  // Mon-Fri 4-9 pm; Sat and Sun 9 am-9 pm.
  'ca-qc-granby-place-du-marche': {
    regular: [
      ['mon-fri', '16:00', '21:00'],
      ['sat,sun', '09:00', '21:00'],
    ],
  },

  // Daily 7 am-10 pm (2025-26). Chalet open and rink supervised Sat-Sun 9:30
  // am-6 pm.
  'ca-qc-laval-berge-aux-quatre-vents': { regular: [['daily', '07:00', '22:00']] },

  // Daily 11:30 am-10 pm (2025-26).
  'ca-qc-laval-centre-de-la-nature-bandes': { regular: [['daily', '11:30', '22:00']] },

  // Daily 9:30 am-10 pm (2025-26).
  'ca-qc-laval-centre-de-la-nature-lac': { regular: [['daily', '09:30', '22:00']] },

  // Daily 7 am-10 pm (2025-26). Chalet open and rink supervised daily 9:30
  // am-5 pm.
  'ca-qc-laval-parc-bernard-landry': { regular: [['daily', '07:00', '22:00']] },

  // Daily 7 am-10 pm (2025-26). Chalet open and rinks supervised Sat-Sun 9
  // am-4 pm.
  'ca-qc-laval-parc-jolibourg': { regular: [['daily', '07:00', '22:00']] },

  // Daily 8 am-9:45 pm. Outside supervised hours the rink stays open at your
  // own risk.
  'ca-qc-magog-pointe-merry': { regular: [['daily', '08:00', '21:45']] },

  // Mon-Fri 4-9 pm; Sat, Sun, holidays and school PD days 11 am-9 pm.
  'ca-qc-magog-princess-elizabeth': {
    regular: [
      ['mon-fri', '16:00', '21:00'],
      ['sat,sun', '11:00', '21:00'],
    ],
  },

  // Daily 8 am-9:45 pm (lit in the evening), weather and ice permitting.
  'ca-qc-magog-sentier-glace': {
    regular: [['daily', '08:00', '21:45']],
    cp: true,
  },

  // Daily 10 am-11 pm from Dec 19, 2026. Ice work before 10 am, at noon and
  // about 3 pm.
  'ca-qc-montreal-jean-drapeau': { regular: [['daily', '10:00', '23:00']] },

  // Mon-Thu 3-10 pm, Fri-Sun 10 am-10 pm.
  'ca-qc-montreal-parc-maisonneuve': {
    regular: [
      ['mon-thu', '15:00', '22:00'],
      ['fri,sat,sun', '10:00', '22:00'],
    ],
  },

  // The square is open daily 6 am-11 pm.
  'ca-qc-montreal-place-du-village': { regular: [['daily', '06:00', '23:00']] },

  // Mon-Thu 10 am-9:30 pm, Fri-Sat 10 am-10 pm, weather permitting; the list
  // omits Sunday, so Sunday is left out here too.
  'ca-qc-quebec-parc-de-la-chanterelle': {
    regular: [
      ['mon-thu', '10:00', '21:30'],
      ['fri,sat', '10:00', '22:00'],
    ],
    cp: true,
  },

  // Daily 11 am-9 pm, weather permitting; closes 6 pm Dec. 24 and 31.
  'ca-qc-saint-hyacinthe-parc-casimir-dessaulles': {
    regular: [['daily', '11:00', '21:00']],
    cp: true,
  },

  // Mon-Fri 8:30 am-9:30 pm, weekends and school holidays 9 am-9:30 pm.
  'ca-qc-sherbrooke-bbb-alfred-elie-dufresne': {
    regular: [
      ['mon-fri', '08:30', '21:30'],
      ['sat,sun', '09:00', '21:30'],
    ],
  },

  // Mon-Fri 5:30-9 pm, Sat-Sun and holidays 10 am-9 pm.
  'ca-qc-sherbrooke-parc-de-saint-charles-garnier': {
    regular: [
      ['mon-fri', '17:30', '21:00'],
      ['sat,sun', '10:00', '21:00'],
    ],
  },

  // Mon-Fri 4:30-9 pm, Sat-Sun and holidays 10 am-9 pm.
  'ca-qc-sherbrooke-parc-olivier-chauveau': {
    regular: [
      ['mon-fri', '16:30', '21:00'],
      ['sat,sun', '10:00', '21:00'],
    ],
  },

  // Daily 9 am-9 pm in set blocks; schools have the ice some weekday mornings.
  'ca-qc-trois-rivieres-bleu-blanc-bouge': { regular: [['daily', '09:00', '21:00']] },

  // Velogare Mon-Fri noon-9 pm, Sat and school holidays 10 am-9 pm, Sun 10
  // am-5 pm.
  'ca-qc-victoriaville-sentier-glace-velogare': {
    regular: [
      ['mon-fri', '12:00', '21:00'],
      ['sat', '10:00', '21:00'],
      ['sun', '10:00', '17:00'],
    ],
  },

  // Saskatoon's skating-only windows. Each is a closure to hockey, not an
  // opening: the rink is there the rest of the time.
  'ca-sk-saskatoon-bishop-pocock-school': {
    closures: [
      ['tue,thu', '18:00', '20:00', 'public_skate_only'],
      ['sun', '14:00', '16:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-brevoort-park-school': {
    closures: [
      ['fri', '18:00', '20:00', 'public_skate_only'],
      ['sat,sun', '13:00', '15:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-briarwood-park': {
    closures: [
      ['tue', '18:30', '21:30', 'public_skate_only'],
      ['sun', '16:00', '19:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-dr-john-g-egnatoff-school': {
    closures: [
      ['mon,wed', '16:00', '18:00', 'public_skate_only'],
      ['sat', '10:00', '12:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-ecole-canadienne-francaise': {
    closures: [
      ['wed', '16:00', '18:00', 'public_skate_only'],
      ['sat,sun', '10:00', '12:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-ecole-river-heights-school': {
    closures: [
      ['mon,wed', '18:30', '20:30', 'public_skate_only'],
      ['sat', '12:00', '15:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-funk-park': {
    closures: [
      ['thu', '18:00', '20:00', 'public_skate_only'],
      ['sat,sun', '10:00', '12:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-greystone-heights-school': {
    closures: [
      ['tue,thu', '18:00', '20:00', 'public_skate_only'],
      ['sun', '13:00', '15:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-hugh-cairns-school': {
    closures: [
      ['thu', '19:00', '21:00', 'public_skate_only'],
      ['fri', '15:30', '17:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-john-lake-school': {
    closures: [
      ['mon,wed,fri', '18:00', '20:00', 'public_skate_only'],
      ['sun', '13:00', '15:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-lakeview-park': {
    closures: [
      ['sat', '11:30', '14:30', 'public_skate_only'],
      ['sun', '12:00', '15:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-meadowgreen-park': {
    closures: [
      ['tue,thu', '18:00', '20:00', 'public_skate_only'],
      ['sun', '13:00', '16:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-montgomery-park': {
    closures: [
      ['fri', '18:00', '21:00', 'public_skate_only'],
      ['sat,sun', '13:00', '16:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-north-park-wilson-school': {
    closures: [
      ['tue,thu', '18:00', '20:00', 'public_skate_only'],
      ['sat', '13:00', '15:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-silverspring-school': {
    closures: [
      ['wed', '19:00', '21:00', 'public_skate_only'],
      ['sat,sun', '14:00', '16:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-st-augustine-school': {
    closures: [
      ['mon,wed,fri', '18:30', '20:30', 'public_skate_only'],
      ['sat,sun', '13:00', '15:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-st-marguerite-school': {
    closures: [
      ['mon,wed', '19:00', '21:00', 'public_skate_only'],
      ['sun', '14:00', '16:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-victoria-school': {
    closures: [
      ['wed', '18:00', '20:00', 'public_skate_only'],
      ['sat,sun', '14:00', '16:00', 'public_skate_only'],
    ],
    unposted: true,
  },
  'ca-sk-saskatoon-westmount-school': {
    closures: [
      ['tue,thu', '16:00', '18:00', 'public_skate_only'],
      ['sat', '14:00', '16:00', 'public_skate_only'],
    ],
    unposted: true,
  },

  // Public skating 10 am-3 pm; open ice with sticks and pucks 3-10 pm.
  'ca-sk-weyburn-jubilee-park': {
    regular: [['daily', '10:00', '22:00']],
    closures: [['daily', '10:00', '15:00', 'public_skate_only']],
  },

  // 8 am-10 pm daily while conditions allow; lit 4-10 pm.
  'us-co-frisco-meadow-creek-pond': {
    regular: [['daily', '08:00', '22:00']],
    lights_until: '22:00',
    cp: true,
  },

  // Tuesdays through Sundays, 11 am - 8 pm.
  'us-ct-hartford-winterfest-bushnell-park': {
    regular: [['tue-sun', '11:00', '20:00']],
  },

  // Daily 9 am - 9:30 pm. Lights 4-9:30 pm.
  'us-ia-dubuque-allison-henderson-park': {
    regular: [['daily', '09:00', '21:30']],
    lights_until: '21:30',
  },

  // Park hours 6 am - 11 pm.
  'us-ia-mason-city-ray-rorick-park': { regular: [['daily', '06:00', '23:00']] },

  // 9 am-9 pm daily, lit by the park lights. May close for snow removal or
  // unsafe ice.
  'us-il-highland-park-sunset-woods': {
    regular: [['daily', '09:00', '21:00']],
    cp: true,
  },

  // Daily 9 am-10 pm once the ice is 4-5 inches thick.
  'us-il-rockford-eclipse-lagoon': {
    regular: [['daily', '09:00', '22:00']],
    cp: true,
  },

  // Wed-Fri 4-9 pm, Sat-Sun noon-9 pm.
  'us-in-fort-wayne-headwaters-park': {
    regular: [
      ['wed-fri', '16:00', '21:00'],
      ['sat,sun', '12:00', '21:00'],
    ],
  },

  // When the city calls the ice safe: Sat and Sun 9 am-4:30 pm, Mon-Fri 2-4:30
  // pm.
  'us-ma-newton-auburndale-cove': {
    regular: [
      ['mon-fri', '14:00', '16:30'],
      ['sat,sun', '09:00', '16:30'],
    ],
    cp: true,
  },

  // Fri 5-9 pm, Sat and Sun 1-6 pm, longer in school vacations.
  'us-ma-worcester-common-oval': {
    regular: [
      ['fri', '17:00', '21:00'],
      ['sat,sun', '13:00', '18:00'],
    ],
  },

  // Dawn to 10 pm when open. Midcoast Youth Hockey practices Tue and Thu 6-9
  // pm and Sat 6-10 am.
  'us-me-brunswick-lishness': {
    closures: [
      ['tue,thu', '18:00', '21:00', 'booked'],
      ['sat', '06:00', '10:00', 'booked'],
    ],
    cp: true,
  },

  // Dawn to 10 pm when open. No hockey Mon-Fri 3-6 pm or Sat-Sun 10 am-5 pm.
  'us-me-brunswick-mall': {
    closures: [
      ['mon-fri', '15:00', '18:00', 'public_skate_only'],
      ['sat,sun', '10:00', '17:00', 'public_skate_only'],
    ],
    cp: true,
  },

  // Lights off at 9 pm. Warming room M-F 9 am-8:30 pm, Sa-Su 9 am-6:30 pm.
  'us-mn-saint-paul-battle-creek': { lights_until: '21:00' },

  // Lights off at 9 pm. Warming room M-Th 9 am-8:30 pm, Fr 9 am-5:30 pm.
  'us-mn-saint-paul-edgcumbe': { lights_until: '21:00' },

  // Mon-Fri 5-8 pm, Sat-Sun noon-6 pm, non-school days noon-8 pm. Closed at
  // wind chill -15 or colder.
  'us-mn-white-bear-lake-mariner': {
    regular: [
      ['mon-fri', '17:00', '20:00'],
      ['sat,sun', '12:00', '18:00'],
    ],
    cp: true,
  },

  // 11 am-10 pm.
  'us-nh-nashua-labine-park': { regular: [['daily', '11:00', '22:00']] },

  // General skate 10 am-8 pm.
  'us-nh-nashua-roby-park': { regular: [['daily', '10:00', '20:00']] },

  // Thu 5-9 pm, Fri 5-10 pm, Sat noon-10 pm, Sun noon-9 pm; closed Mon-Wed.
  'us-nj-cherry-hill-winterfest-cooper-river': {
    regular: [
      ['thu', '17:00', '21:00'],
      ['fri', '17:00', '22:00'],
      ['sat', '12:00', '22:00'],
      ['sun', '12:00', '21:00'],
    ],
    unposted: true,
  },

  // Daily 8 am-10 pm; 8 am-midnight Nov. 19-Jan. 3.
  'us-ny-new-york-bryant-park': { regular: [['daily', '08:00', '22:00']] },

  // Fri 4-10 pm; Sat noon-4 and 6-10 pm; Sun noon-6 pm.
  'us-ny-new-york-clove-lakes': {
    regular: [
      ['fri', '16:00', '22:00'],
      ['sat', '12:00', '16:00'],
      ['sat', '18:00', '22:00'],
      ['sun', '12:00', '18:00'],
    ],
  },

  // Mon-Thu noon-9 pm, Fri noon-11 pm, Sat 11:30 am-11 pm, Sun 11:30 am-9 pm.
  'us-pa-philadelphia-dilworth-park': {
    regular: [
      ['mon-thu', '12:00', '21:00'],
      ['fri', '12:00', '23:00'],
      ['sat', '11:30', '23:00'],
      ['sun', '11:30', '21:00'],
    ],
  },

  // Public skating daily 10 am-10 pm, with special hours for holidays.
  'us-ri-providence-the-providence-rink': {
    regular: [['daily', '10:00', '22:00']],
    cp: true,
  },

  // Open with the Rotary Lights display (5-10 pm) when the weather allows.
  'us-wi-la-crosse-riverside': {
    regular: [['daily', '17:00', '22:00']],
    cp: true,
  },

  // Weather permitting, 10 am-9 pm; lights on until 9 pm.
  'us-wi-sun-prairie-renstone': {
    regular: [['daily', '10:00', '21:00']],
    lights_until: '21:00',
    cp: true,
  },
};

/**
 * Notes the parser got windows out of that are not promoted, and why.
 *
 * The counts matter more here than on the price side: these 39 notes cover
 * about a hundred rinks, and every one of them is a rink the parser would have
 * given hours that are not the rink's.
 */
export const DECLINED = {
  'ca-on-greater-sudbury-carol-richard': 'fieldhouse hours; the note says the ice is open any time once ready (x16)',
  'ca-on-greater-sudbury-antwerp': 'fieldhouse hours; the ice is open any time once ready (x14)',
  'ca-sk-regina-assiniboine-park': 'shelter hours, not ice hours (x10)',
  'us-wi-superior-allouez': 'warming sheds staffed; the note says the rinks may be used outside those hours (x7)',
  'ca-qc-levis-parc-de-lerabliere': '90-minute blocks 6-10 pm plus "Saturday from 10 am" with no closing time (x6)',
  'ca-on-barrie-ferndale-park': 'the window is when staff plow and flood, Mon-Fri 7:30 am-4 pm (x5)',
  'us-wi-eau-claire-boyd': 'warming shelter hours (x5)',
  'us-mn-burnsville-neill': 'staffed hours; whether the rink is open outside them is not stated (x3)',
  'ca-qc-drummondville-patinoire-de-la-seigneurie': 'building hours, and the ice runs on set periods (x2)',
  'ca-sk-regina-elsie-dorsey-school': 'shelter hours (x2)',
  'ca-ab-lake-louise-chateau-lake-louise-rink': '"peak times are 9 am-6 pm" is not an opening hour',
  'ca-bc-penticton-outdoor-rink': 'closed with no 2026-27 date; the hours given are last season\'s',
  'ca-bc-vancouver-robson-square': 'reopening planned, dates not posted; hours given are last season\'s',
  'ca-mb-winkler-emerado-park': 'warming shack hours',
  'ca-mb-winnipeg-the-forks-canopy': 'skate rental hours; the trail\'s own state is on a conditions page',
  'ca-on-london-covent-garden-market': 'hours are explicitly 2025-26 and the run ended Mar 4',
  'ca-qc-montreal-parc-jarry': 'skaters\' cabin hours',
  'ca-qc-victoriaville-terre-des-jeunes': 'the window is the restrooms, 7:30 am-9 pm',
  'ca-sk-regina-coronation-park-school': 'shelter hours',
  'ca-sk-regina-fairchild-park': 'shelter hours',
  'ca-sk-regina-gocki-park': 'shelter hours',
  'ca-sk-regina-grassick-playground': 'shelter hours',
  'ca-sk-regina-imperial-school': 'shelter hours',
  'ca-sk-regina-lakeview-park': 'shelter hours',
  'ca-sk-regina-leslie-park': 'shelter hours',
  'ca-sk-regina-mable-brown-park': 'shelter hours',
  'ca-sk-regina-mcnab-park': 'shelter hours',
  'ca-sk-regina-mcveety-park': 'shelter hours',
  'ca-sk-regina-rosemont-school-park': 'shelter hours',
  'ca-sk-regina-ruth-m-buck-park': 'shelter hours',
  'ca-sk-regina-stan-oxelgren-memorial-park': 'shelter hours',
  'us-in-south-bend-howard-park-ice-trail': 'session start times, not a window',
  'us-me-carrabassett-valley-sugarloaf-outdoor-center': 'only a Thursday pick-up hockey slot and "extended hours" on Saturdays',
  'us-me-scarborough-municipal-pond': 'hours are explicitly last season\'s',
  'us-mn-st-cloud-lake-george': 'warming shelter hours',
  'us-ny-lake-placid-speed-skating-oval': '"mostly 7-8:30 pm" with weekend sessions; approximate by its own wording',
  'us-sd-spearfish-madison-ice-rink': 'last published hours are from January 2025',
  'us-wi-stevens-point-iverson': 'lodge and lights hours differ by day, which lights_until cannot say',
};
