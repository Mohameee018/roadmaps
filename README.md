# ROADMAP

A front-end-only learning roadmap platform with a winding interactive road, milestone details, playlist links, and a local admin studio.

## Run locally
Open `index.html` or run `npx serve .`.

## Routes
- `/` — public homepage
- `/roadmap/frontend` — example roadmap
- `/admin` — creator studio

## Storage
Progress is kept in the browser and, for a signed-in person, in a Supabase project so it follows them across devices. Certificates are rows in that database and are issued once per person per path.

A certificate carries a signed credential (Ed25519, VC-JWT shaped). The signature is made by `api/roadmap.js` with a key that lives only in the `ROADMAP_SIGNING_KEY` environment variable on Vercel; the matching public key is published at `/.well-known/roadmap-issuer.json`. See `docs/signing-key.md` for how the key is rotated and why a vault copy of it must not be trusted.

Each milestone needs one piece of evidence before it counts: a link to the work, or a written note when the work cannot be linked. Links that answer 404 or 410 are rejected at issue time. The evidence list is inside the signed credential, at `credentialSubject.evidence`, and is shown on the verification page.

The admin route is not protected by authentication.
