// North Dakota. Bismarck Parks & Recreation publishes the whole outdoor rink
// list with addresses, phone numbers and what each park holds — one of the
// cleanest sources in the dataset so far.
//
// `kind` is 'unknown' throughout: the page never says whether these are
// refrigerated or flooded. They are almost certainly flooded, and "almost
// certainly" is not a source.
/** These pages were read a day after the first seven states. */
const READ = '2026-11-21';

const BISPARKS = {
  name: 'Bismarck Parks & Recreation District — Outdoor Rinks',
  url: 'https://www.bisparks.org/parks-facilities/skating-rinks/outdoor-rinks/',
  retrieved: READ,
};

const WARMING =
  'Warming houses: M–F 3:30–9 pm, weekends and school holidays 1–9 pm. Christmas Eve 11 am–3 pm, closed Christmas Day.';

const PRACTICE =
  'Teams can book an hour of outdoor ice by emailing the district 48 hours ahead — one practice per rink per day. Not Jaycee or Solheim.';

/** A Bismarck park rink. `pleasure` means the park also has a general sheet beside the hockey rink. */
function bis({ slug, name, address, q, phone, pleasure, notes }) {
  return {
    id: `us-nd-bismarck-${slug}`,
    name,
    address,
    city: 'Bismarck',
    q: q ?? `${address}, Bismarck, ND`,
    kind: 'unknown',
    sheets: pleasure ? 2 : 1,
    boards: 'full',
    nets: true,
    pickup: true,
    warming_house: true,
    cost: 'unknown',
    hours_note: WARMING,
    maintainer: 'district',
    phone,
    notes: notes ?? `${pleasure ? 'A hockey rink and a pleasure rink.' : 'One hockey rink.'} ${PRACTICE}`,
    url: BISPARKS.url,
    sources: [BISPARKS],
    status: 'seasonal',
  };
}

export const region = {
  file: 'us-nd',
  region: 'ND',
  country: 'US',
  timezone: 'America/Chicago',
  records: [
    bis({
      slug: 'municipal-ballpark',
      name: 'Bismarck Municipal Ballpark',
      address: '303 W. Front Ave.',
      // West Front Avenue is long; the ballpark is its own feature.
      q: 'Bismarck Municipal Ballpark, Bismarck, North Dakota',
      phone: '701-222-6636',
      pleasure: false,
      notes: `One hockey rink and no pleasure sheet, so the whole surface is for hockey. ${PRACTICE}`,
    }),
    bis({ slug: 'jaycee-centennial', name: 'Jaycee Centennial Park', address: '321 E. Century Ave.', phone: '701-222-6632', pleasure: true }),
    bis({
      slug: 'lions',
      name: 'Lions Park',
      address: '1001 N. 17th St.',
      q: 'Lions Park, Bismarck, North Dakota',
      phone: '701-751-1827',
      pleasure: true,
    }),
    bis({
      slug: 'new-generations',
      name: 'New Generations Park',
      address: '1021 Mustang Dr.',
      phone: '701-751-0690',
      pleasure: true,
      notes: `A hockey rink and a pleasure rink. Team practices here are Tuesdays and Thursdays 6–7 pm only. ${PRACTICE}`,
    }),
    bis({ slug: 'north-central', name: 'North Central Park', address: '830 Central Ave.', phone: '701-221-6875', pleasure: true }),
    bis({
      slug: 'solheim-vfw',
      name: 'Solheim School / VFW Post #1326 Family Recreational Park',
      address: '325 Munich Dr.',
      phone: '701-221-3499',
      pleasure: true,
      notes: 'A hockey rink and a pleasure rink. The district does not take practice bookings at this one.',
    }),
    bis({ slug: 'tatley-eagles', name: 'Tatley-Eagles Park', address: '602 Airport Rd.', phone: '701-222-6634', pleasure: true }),
  ],
  pending: [],
};
