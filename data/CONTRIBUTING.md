# Adding a rink

The dataset is plain JSON, one file per state or province:
`data/rinks/us-co.json`, `data/rinks/ca-on.json`, and so on.

1. Find the file for the region, or create it with `{ "rinks": [] }`.
2. Add an entry. Required: `id`, `name`, `kind`, `lat`, `lon`, `city`,
   `region`, `country`, `timezone`, `sheets`, `boards`, `cost`, `maintainer`,
   `status`, and at least one entry in `sources`.
3. `id` is `<country>-<region>-<city>-<rink>`, lowercase, hyphens only. It is
   permanent — if a rink is renamed, keep the id and change `name`.
4. `lat`/`lon` point at the ice, not the parking lot. Five decimal places.
5. **Cite a source.** A city parks page, a rink association page, a news story,
   an OpenStreetMap node. `retrieved` is the date you looked.
6. Run `npm run validate` from the repo root. It must pass.

## What we don't take

- Indoor rinks. This is outdoor ice.
- Rinks you have not got a source for. "I'm pretty sure" isn't a source.
- Photos without a credit.
- Anything with visible alcohol in the photo (house rule).

## Correcting a rink

Same thing — edit the entry, bump `verified_at` to today, and add the source you
checked. Corrections from inside the app land as `submission` rows and get
promoted here by hand.
