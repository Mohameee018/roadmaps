// ROADMAP credential service.
// One serverless function, four operations:
//   POST /api/roadmap?op=issue       issue (or return) a signed credential
//   GET  /api/roadmap?op=credential  the signed JWT and its payload
//   GET  /api/roadmap?op=verify      does this credential exist, and is its signature valid
//   GET  /.well-known/roadmap-issuer.json   the public keys, for anyone to verify offline
//
// The signing key lives only in the Vercel environment (ROADMAP_SIGNING_KEY),
// never in the repo and never in the browser. The public half is published at
// the well-known URL so a third party can check a credential without asking us.
//
// No service-role key is used anywhere: the issuing call runs with the visitor's
// own token, so row-level security still decides what that person can touch. What
// makes a certificate trustworthy is the signature, not the database permission.

const crypto = require('crypto');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://embacqcpyvieeudzpmbe.supabase.co';
const ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_-WNr3Sjhib4GQfLsyLtqIg_9Z3_ccGU';
const ISSUER = process.env.ROADMAP_ISSUER || 'https://roadmaps-bpc-core.vercel.app';
const KID = process.env.ROADMAP_SIGNING_KID || 'roadmap-1';

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlJson(obj) { return b64url(Buffer.from(JSON.stringify(obj), 'utf8')); }

/* The stored secret is the 32-byte Ed25519 seed, base64. Wrap it in the fixed
   PKCS#8 header so Node imports it as a private key. */
function privateKey() {
  const raw = process.env.ROADMAP_SIGNING_KEY;
  if (!raw) throw new Error('no signing key configured');
  const seed = Buffer.from(raw.trim(), 'base64');
  if (seed.length !== 32) throw new Error('signing key must be a 32-byte seed');
  const der = Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), seed]);
  return crypto.createPrivateKey({ key: der, format: 'der', type: 'pkcs8' });
}
function publicJwk() {
  const jwk = crypto.createPublicKey(privateKey()).export({ format: 'jwk' });
  return { kty: jwk.kty, crv: jwk.crv, x: jwk.x, kid: KID, use: 'sig', alg: 'EdDSA' };
}

async function rest(path, token, opts = {}) {
  const res = await fetch(SUPABASE_URL + path, {
    ...opts,
    headers: {
      apikey: ANON_KEY,
      Authorization: 'Bearer ' + (token || ANON_KEY),
      'Content-Type': 'application/json',
      ...(opts.headers || {})
    }
  });
  const text = await res.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch (e) { body = text; }
  return { ok: res.ok, status: res.status, body };
}

function tokenOf(req) {
  return (req.headers.authorization || '').replace(/^Bearer\s+/i, '') || '';
}

async function userFromToken(token) {
  if (!token) return null;
  const res = await fetch(SUPABASE_URL + '/auth/v1/user', {
    headers: { apikey: ANON_KEY, Authorization: 'Bearer ' + token }
  });
  if (!res.ok) return null;
  return res.json();
}

/* Completion is decided here, on the server, from the visitor's saved progress
   and the track data the site publishes - not from what the page claims. */
function completion(track, progress) {
  const all = track.stops || [];
  let done = 0, total = 0;
  all.forEach((s, i) => {
    if (s.type === 'certificate') return;
    total++;
    const row = (progress || {})[i] || {};
    const tasks = Array.isArray(s.tasks) ? s.tasks : [];
    const ok = tasks.length ? tasks.every((_, j) => row.t && row.t[j]) : !!row.skip;
    if (ok) done++;
  });
  return { done, total, complete: total > 0 && done === total };
}

async function trackById(id) {
  const res = await fetch(ISSUER + '/roadmaps.json', { headers: { 'cache-control': 'no-cache' } });
  if (!res.ok) throw new Error('track data unavailable');
  const rows = await res.json();
  return (rows || []).filter(r => r.id === id)[0] || null;
}

function credentialFor(row, jti) {
  const projects = Array.isArray(row.projects) ? row.projects : [];
  return {
    '@context': ['https://www.w3.org/ns/credentials/v2', 'https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json'],
    id: ISSUER + '/verify/' + row.public_id,
    type: ['VerifiableCredential', 'OpenBadgeCredential'],
    issuer: { id: ISSUER, type: ['Profile'], name: 'ROADMAP', url: ISSUER },
    validFrom: row.issued_at,
    credentialSubject: {
      id: 'urn:roadmap:holder:' + row.public_id,
      type: ['AchievementSubject'],
      name: row.holder_name,
      achievement: {
        id: ISSUER + '/roadmap/' + row.path_id,
        type: ['Achievement'],
        name: row.track_title,
        description: 'Completed every milestone and every task of this ROADMAP learning path.',
        criteria: { narrative: 'All ' + row.milestones_total + ' milestones, every task in each one.' },
        alignment: [{ type: ['Alignment'], targetUrl: ISSUER + '/roadmap/' + row.path_id, targetName: row.track_title }]
      },
      evidence: projects.map(p => ({ type: ['Evidence'], name: String(p) }))
    },
    credentialStatus: { id: ISSUER + '/verify/' + row.public_id, type: 'ROADMAPCertificateRecord' },
    disclaimer: 'Issued by ROADMAP for completing this site\'s learning path. Not an Oracle, CompTIA or Microsoft certification, and not an accreditation.'
  };
}

function sign(credential, publicId) {
  const header = { alg: 'EdDSA', typ: 'JWT', kid: KID };
  const payload = {
    iss: ISSUER, jti: publicId,
    iat: Math.floor(new Date(credential.validFrom).getTime() / 1000),
    vc: credential
  };
  const input = b64urlJson(header) + '.' + b64urlJson(payload);
  return input + '.' + b64url(crypto.sign(null, Buffer.from(input), privateKey()));
}

function verifyJwt(jwt) {
  try {
    const parts = String(jwt || '').split('.');
    if (parts.length !== 3) return { valid: false, reason: 'malformed' };
    const header = JSON.parse(Buffer.from(parts[0], 'base64').toString('utf8'));
    const ok = crypto.verify(null, Buffer.from(parts[0] + '.' + parts[1]),
      crypto.createPublicKey(privateKey()), Buffer.from(parts[2], 'base64'));
    return { valid: ok, kid: header.kid, alg: header.alg };
  } catch (e) { return { valid: false, reason: 'error' }; }
}

function newPublicId(pathId) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(8);
  let s = '';
  for (let k = 0; k < 8; k++) { if (k === 4) s += '-'; s += alphabet[bytes[k] % alphabet.length]; }
  const code = String(pathId || '').replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase() || 'RM';
  return 'RM-' + code + '-' + s;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }

  const url = new URL(req.url, ISSUER);
  const op = url.searchParams.get('op') || 'keys';

  try {
    if (op === 'keys') {
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.status(200).json({ issuer: ISSUER, algorithm: 'EdDSA', kid: KID, keys: [publicJwk()] });
      return;
    }

    if (op === 'credential') {
      const id = url.searchParams.get('id') || '';
      const r = await rest('/rest/v1/rpc/credential_record', null, {
        method: 'POST', body: JSON.stringify({ p_id: id })
      });
      const rec = r.ok ? r.body : null;
      if (!rec) { res.status(404).json({ error: 'not_found' }); return; }
      /* a deleted certificate must stop answering at once: no shared cache */
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({
        public_id: rec.public_id, jwt: rec.credential_jwt || null,
        digest: rec.credential_sha256 || null, issued_at: rec.issued_at,
        issuer_keys: ISSUER + '/.well-known/roadmap-issuer.json'
      });
      return;
    }

    if (op === 'verify') {
      const id = url.searchParams.get('id') || '';
      const r = await rest('/rest/v1/rpc/credential_record', null, {
        method: 'POST', body: JSON.stringify({ p_id: id })
      });
      const rec = r.ok ? r.body : null;
      if (!rec) { res.setHeader('Cache-Control', 'no-store'); res.status(200).json({ found: false }); return; }
      if (!rec.credential_jwt) {
        res.status(200).json({ found: true, signature: { present: false, valid: false, reason: 'no_credential' } });
        return;
      }
      const v = verifyJwt(rec.credential_jwt);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({
        found: true,
        signature: {
          present: true, valid: !!v.valid, kid: v.kid || KID, algorithm: 'EdDSA',
          digest: rec.credential_sha256 || null,
          keys: ISSUER + '/.well-known/roadmap-issuer.json'
        }
      });
      return;
    }

    if (op === 'issue') {
      if (req.method !== 'POST') { res.status(405).json({ error: 'method_not_allowed' }); return; }
      const token = tokenOf(req);
      const user = await userFromToken(token);
      if (!user || !user.id) { res.status(401).json({ error: 'sign_in_required' }); return; }

      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const pathId = String(body.path_id || '');
      const holder = String(body.holder_name || '').trim().slice(0, 60);
      if (!pathId || holder.length < 2) { res.status(400).json({ error: 'bad_request' }); return; }

      const existing = await rest('/rest/v1/certificates?user_id=eq.' + user.id +
        '&path_id=eq.' + encodeURIComponent(pathId) + '&select=public_id,credential_jwt', token);
      if (existing.ok && Array.isArray(existing.body) && existing.body[0]) {
        res.status(200).json({ public_id: existing.body[0].public_id, jwt: existing.body[0].credential_jwt, existing: true });
        return;
      }

      const track = await trackById(pathId);
      if (!track) { res.status(404).json({ error: 'unknown_track' }); return; }

      const prog = await rest('/rest/v1/progress?user_id=eq.' + user.id + '&select=data', token);
      const progress = prog.ok && Array.isArray(prog.body) && prog.body[0] ? prog.body[0].data : {};
      const el = completion(track, progress[pathId] || {});
      if (!el.complete) { res.status(409).json({ error: 'not_complete', done: el.done, total: el.total }); return; }

      const publicId = newPublicId(pathId);
      const issuedAt = new Date().toISOString();
      const row = {
        public_id: publicId, user_id: user.id, path_id: pathId, holder_name: holder,
        track_title: track.title, track_title_alt: body.track_title_alt || '',
        milestones_done: el.done, milestones_total: el.total,
        projects: Array.isArray(track.projects) ? track.projects.slice(0, 12) : [],
        lang: body.lang === 'ar' ? 'ar' : 'en', issued_at: issuedAt
      };
      const credential = credentialFor(row, publicId);
      const jwt = sign(credential, publicId);
      row.credential_jwt = jwt;
      row.credential_payload = credential;
      row.credential_sha256 = crypto.createHash('sha256').update(jwt).digest('hex');
      row.credential_kid = KID;
      row.signed_at = issuedAt;

      const ins = await rest('/rest/v1/certificates', token, {
        method: 'POST', body: JSON.stringify(row), headers: { Prefer: 'return=representation' }
      });
      if (!ins.ok) {
        const again = await rest('/rest/v1/certificates?user_id=eq.' + user.id +
          '&path_id=eq.' + encodeURIComponent(pathId) + '&select=public_id,credential_jwt', token);
        if (again.ok && Array.isArray(again.body) && again.body[0]) {
          res.status(200).json({ public_id: again.body[0].public_id, jwt: again.body[0].credential_jwt, existing: true });
          return;
        }
        res.status(500).json({ error: 'issue_failed', detail: ins.body });
        return;
      }
      res.status(200).json({ public_id: publicId, jwt, credential });
      return;
    }

    res.status(400).json({ error: 'unknown_op' });
  } catch (e) {
    res.status(500).json({ error: 'server_error', message: String((e && e.message) || e) });
  }
};
