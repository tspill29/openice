import { directionsUrl, fallbackMapUrl, shareMessage, type Place } from '../links';

const RINK: Place = { name: 'Rink #3', lat: 38.8339, lon: -104.8214, city: 'Colorado Springs', region: 'CO' };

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
    const url = directionsUrl({ name: 'Bell & Howe #2', lat: 1, lon: 2 }, 'ios');
    expect(url).toContain('Bell%20%26%20Howe%20%232');
    expect(url).not.toContain('& Howe');
  });

  it('keeps a negative longitude intact', () => {
    expect(directionsUrl({ name: 'A', lat: 61.2, lon: -149.9 }, 'ios')).toContain('daddr=61.2,-149.9');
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
  it('names the rink, the town and a link anybody can open', () => {
    expect(shareMessage(RINK)).toBe(
      'Rink #3 — Colorado Springs, CO\nhttps://maps.apple.com/?ll=38.8339,-104.8214&q=Rink%20%233',
    );
  });

  it('leaves out the dash when there is no town', () => {
    expect(shareMessage({ name: 'Pond', lat: 1, lon: 2 })).toBe(
      'Pond\nhttps://maps.apple.com/?ll=1,2&q=Pond',
    );
  });

  it('still reads when only the region is known', () => {
    expect(shareMessage({ name: 'Pond', lat: 1, lon: 2, region: 'MB' })).toContain('Pond — MB');
  });
});
