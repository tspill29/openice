import { directionsUrl, fallbackMapUrl, shareMessage, type Place } from '../links';

const RINK: Place = {
  id: 'us-co-rink-3',
  name: 'Rink #3',
  lat: 38.8339,
  lon: -104.8214,
  city: 'Colorado Springs',
  region: 'CO',
};

describe('directionsUrl', () => {
  it('uses Apple Maps on iOS', () => {
    expect(directionsUrl(RINK, 'ios')).toBe('maps://?daddr=38.8339,-104.8214&q=Rink%20%233');
  });

  it('uses a geo: intent elsewhere', () => {
    expect(directionsUrl(RINK, 'android')).toBe('geo:38.8339,-104.8214?q=38.8339,-104.8214(Rink%20%233)');
  });

  it('escapes a name that would otherwise break the query', () => {
    // A bare # ends the URL and a bare & starts a new parameter, so an
    // unescaped name silently sends you to the wrong place or nowhere.
    const url = directionsUrl({ id: 'us-mn-bell-howe-2', name: 'Bell & Howe #2', lat: 1, lon: 2 }, 'ios');
    expect(url).toContain('Bell%20%26%20Howe%20%232');
    expect(url).not.toContain('& Howe');
  });

  it('keeps a negative longitude intact', () => {
    expect(directionsUrl({ id: 'us-ak-a', name: 'A', lat: 61.2, lon: -149.9 }, 'ios')).toContain('daddr=61.2,-149.9');
  });
});

describe('fallbackMapUrl', () => {
  it('points at an OpenStreetMap pin', () => {
    expect(fallbackMapUrl(RINK)).toBe(
      'https://www.openstreetmap.org/?mlat=38.8339&mlon=-104.8214#map=16/38.8339/-104.8214',
    );
  });
});

describe('shareMessage', () => {
  it("names the rink, the town and the rink's own page", () => {
    expect(shareMessage(RINK)).toBe(
      'Rink #3 — Colorado Springs, CO\nhttps://rinks.fjallout.com/r/us-co-rink-3',
    );
  });

  it('leaves out the dash when there is no town', () => {
    expect(shareMessage({ id: 'ca-on-pond', name: 'Pond', lat: 1, lon: 2 })).toBe(
      'Pond\nhttps://rinks.fjallout.com/r/ca-on-pond',
    );
  });

  it('still reads when only the region is known', () => {
    expect(
      shareMessage({ id: 'ca-mb-pond', name: 'Pond', lat: 1, lon: 2, region: 'MB' }),
    ).toContain('Pond — MB');
  });

  // The share page is also the universal link, so the host is not cosmetic: a
  // link on any other host opens Safari instead of the app, and nothing in the
  // app would look broken while it was happening.
  it('shares the host the app claims in its entitlement', () => {
    expect(shareMessage(RINK)).toContain('https://rinks.fjallout.com/r/');
    expect(shareMessage(RINK)).not.toContain('maps.apple.com');
  });
});
