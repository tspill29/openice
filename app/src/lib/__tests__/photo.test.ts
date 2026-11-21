import { photoUrl } from '../api';
import { config } from '../config';

describe('photoUrl', () => {
  it('turns the stored path into something an Image can load', () => {
    // The API stores a path so the host stays out of the database. The client
    // is the only place that knows which host it is talking to.
    expect(photoUrl('/v1/photos/0123456789abcdef0123456789abcdef')).toBe(
      `${config.apiBase}/v1/photos/0123456789abcdef0123456789abcdef`,
    );
  });

  it('leaves an absolute URL alone', () => {
    // Older rows, or a future CDN, may carry a full URL. Prefixing one would
    // produce a broken address rather than a broken image, which is worse.
    const absolute = 'https://example.com/photo.jpg';
    expect(photoUrl(absolute)).toBe(absolute);
  });

  it('has nothing to show when there is no photo', () => {
    // A report without a photo is the normal case, not an error.
    expect(photoUrl(null)).toBeNull();
    expect(photoUrl(undefined)).toBeNull();
    expect(photoUrl('')).toBeNull();
  });
});
