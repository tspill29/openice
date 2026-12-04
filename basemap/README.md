# Open Ice basemap — `tiles.fjallout.com`

Serves the map. Four things, all out of the `openice-tiles` R2 bucket:

    /{z}/{x}/{y}.mvt            vector tiles, read out of one PMTiles archive
    /fonts/{stack}/{range}.pbf  Noto Sans Regular, Medium and Italic
    /sprites/v4/light[@2x].*    the POI icons
    /style.json                 built by ../scripts/map-style.mjs

`/tiles.json` reports the archive's bounds and zoom range, which is the quickest
way to see what is actually deployed.

## Why this exists

`react-native-maps` draws Apple Maps on iOS, and Apple's offline maps are not
exposed to third-party apps — so "download this area", which is the whole point
of Open Ice 2.0, is impossible on that engine. MapLibre can download an area,
but only from tiles we host. See `../docs/V2-PLAN.md`.

Plain `z/x/y` rather than pointing the app at a `pmtiles://` URL because
MapLibre's offline pack downloader works by walking tile URLs, and a single
archive read over HTTP range requests is not something that walker can
enumerate. The archive stays on this side of the wire.

## Cutting a new basemap

The extract is the slow part, and it is cut to the rinks rather than to North
America: a continental box is 12.8 million tiles at z0–14, while a quarter-degree
box around each of the 1,901 rinks is 309,537. Forty times less, because almost
all of that rectangle is ocean, tundra and places nobody is going skating.

    # 1. the region, from the dataset
    cd ..
    node scripts/tile-region.mjs          # writes tiles/region.geojson

    # 2. the extract, from the latest Protomaps daily build.
    #    Needs the pmtiles CLI: github.com/protomaps/go-pmtiles/releases
    #    Check https://build-metadata.protomaps.dev/builds.json for the newest.
    pmtiles extract https://build.protomaps.com/YYYYMMDD.pmtiles \
      tiles/openice.pmtiles --region tiles/region.geojson --maxzoom 14
    # --dry-run first; it reports the tile count and transfer before moving any.

    # 3. the style, which carries the host and the palette
    node scripts/map-style.mjs            # writes tiles/style.json

`tiles/` is gitignored: the region and the style are regenerated in seconds, and
gigabytes do not belong in git.

## Publishing

Both scripts want `BASEMAP_HOST` and `BASEMAP_INGEST_SECRET`; the secret is in
`.dev.vars`, which is gitignored, and is set on the Worker with
`wrangler secret put INGEST_SECRET`.

    git clone --depth 1 https://github.com/protomaps/basemaps-assets ../../basemaps-assets
    npm run publish:assets -- --from ../../basemaps-assets
    npm run publish:archive -- --file ../tiles/openice.pmtiles --key openice-YYYYMMDD.pmtiles

Then set `ARCHIVE` in `wrangler.jsonc` to the new key, `npm run deploy`, and
delete the old object once the new one is serving. Dating the key means there is
never a window where neither archive is whole.

Finally:

    npm run verify:coverage

`npm run verify` checks the plumbing — the style, the glyph ranges the style
actually asks for, the sprite sheet, and that a tile outside the cut region is a
204 rather than something MapLibre will retry forever. `verify:coverage` adds
the check that matters for the product: a region whose boxes went missing from
the extract is not a bad status code anywhere, it is a rink that opens to a
blank screen in one province, and nothing else complains.

The archive goes through `/_ingest`, a secret-gated multipart route on this
Worker, because `wrangler r2 object put` refuses anything over 300 MiB and R2's
own multipart API is S3-only — which would mean minting an R2 access key and
finding somewhere to keep it. The Worker's R2 binding does multipart natively,
so the only new credential is one secret that can write this one bucket.

The fonts are not optional. A MapLibre style names its glyph endpoint, and a
missing fontstack is a map with no labels at all — not a fallback font, nothing.
They are copied into R2 rather than hotlinked from `protomaps.github.io` because
the point of all this is a map that draws with the phone in airplane mode.

## Tiles go out uncompressed, and that is not an oversight

Cloudflare does not compress `application/vnd.mapbox-vector-tile`. Its
automatic compression covers a fixed list of content types and this is not one
of them. Measured on the wire 2026-12-04, asking for gzip and brotli both:
`/12/855/1567.mvt` answers 72,902 bytes with `Vary: Accept-Encoding` set and no
`Content-Encoding` at all. The archive holds that tile gzipped at 52,823.

So there is roughly 30% of tile bandwidth sitting on the table. Over 315 tiles
sampled around five towns with rinks, stored is 34,055 bytes mean against
48,313 inflated — 1.42x, not the 5x the archive's 5.4 KB mean entry size
suggests, because that average is 298,423 entries over a region which is mostly
ocean and tundra. A tile with a town in it is 25-57 KB stored.

Serving the stored bytes from the Worker was tried and reverted, twice, and
both failures are worth knowing about:

  * Setting `Content-Encoding: gzip` on an ordinary `Response` does not work.
    The runtime does not believe the header: it strips it and treats the body
    as identity content. A client asking for gzip gets the tile gzipped a
    second time; a client asking for nothing gets gzip bytes labelled as plain
    MVT. Both measured live.
  * `encodeBody: 'manual'` fixes that, and the cold path then verifies
    byte-for-byte on both paths — but `caches.default` does not preserve the
    encoding. Every warm hit serves the compressed body with the header gone,
    which is the mislabelled case again and this time cached for a week.

Keeping it would mean re-applying the encoding on the way out of the cache by
hand, i.e. a bespoke content-negotiation layer in front of the edge cache,
where every mistake is a blank map on a phone. Not worth 30% unprompted.

The right fix is a **Cloudflare Compression Rule on the zone** adding this
content type, which needs no code and no cache games. It is a zone-level change
on fjallout.com, which carries other sites, so it is Trey's call rather than
something to do in passing. Until then the app downloads inflated tiles, and
`app/src/lib/offline.ts` sizes its estimates from the inflated numbers above.

For the record, the pmtiles library would cooperate: the header and directories
are inflated by the *cache*, which keeps its own decompress function, so a
passthrough `decompress` on a `PMTiles` built over a shared `SharedPromiseCache`
yields raw tile bodies while directory reads still work. `getMetadata` is the
other caller of the instance's decompress, and nothing here reads it.

## Licences

The tileset is OpenStreetMap data under **ODbL**; attribution is in the style and
is rendered by the app. The style code is Protomaps' `@protomaps/basemaps`, and
the sprites are theirs too, both **BSD-3-Clause**. The fonts are Noto Sans under
the **SIL Open Font License**, whose text is published at `/fonts/OFL.txt`.
