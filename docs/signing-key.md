# The certificate signing key

The credential signature is made with an Ed25519 private key that lives in one place only:

**`ROADMAP_SIGNING_KEY`** - a Vercel environment variable on this project, set for Production, Preview and Development.

It is a base64-encoded 32-byte seed. The API derives the public key from it and publishes that public key at
`/.well-known/roadmap-issuer.json`, under the key id `roadmap-1`.

## If you need to rotate it

1. Generate a new 32-byte seed.
2. Change `ROADMAP_SIGNING_KEY` in Vercel and redeploy.
3. Bump `KID` in `api/roadmap.js` and publish both the old and the new public key in the `keys` array, so credentials
   issued before the rotation still verify.
4. Never reuse a key id for a different key.

## About any vault entry

Any entry in a password vault whose name suggests it holds this signing key is **historical and must not be trusted**.
The vault is write-only: nobody can read a stored value back to check it against the deployed one, so a vault copy
cannot be verified and may be a different seed entirely. The environment variable above is the only authoritative key.
Signing with anything else produces credentials that fail verification against the published public key.

## What is published, and what is not

- Published: the public key, the key id, the algorithm, and the issuer URL. These are meant to be copied and kept.
- Never published: the seed, and anything derived from it other than the public key.
