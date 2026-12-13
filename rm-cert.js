/* ============ ROADMAP certificate: claim once, download as PDF, prove it ============
   A certificate belongs to an account. It appears at the end of a track, just
   before the profile step, only when every milestone's tasks are ticked for
   real (skips do not count). One per person per track, enforced by the database,
   and every certificate has a public verification page behind its own ID. */
(function () {
  'use strict';

  var Cloud = window.RMCloud || null;
  var CFG = window.RM_CONFIG || {};
  var AR = document.documentElement.lang === 'ar';
  function L(en, ar) { return AR ? ar : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sb() { return Cloud ? Cloud.client() : null; }
  function signedIn() { return !!(Cloud && Cloud.session()); }
  function siteBase() { return (CFG.site || location.origin).replace(/\/$/, ''); }
  function P(path) { return (AR ? '/ar' : '') + path; }
  function accountUrl(next) { return P(Cloud ? Cloud.accountUrl(next) : '/account'); }
  function cleanPath() { return (location.pathname.replace(/^\/ar(?=\/|$)/, '').replace(/\/$/, '') || '/'); }

  /* ---------- is this track genuinely finished? ---------- */
  function milestoneIndexes(r) {
    var out = [];
    (r.stops || []).forEach(function (s, i) { if (s.type !== 'certificate') out.push(i); });
    return out;
  }
  /* A milestone counts only with every task ticked, one piece of evidence, and
     EV_FLOOR_MIN minutes since it was first opened. A skip never counts: you may
     read ahead freely, but a skipped milestone cannot carry a certificate. */
  var EV_FLOOR_MIN = 20, EV_NOTE_MIN = 200;
  function evGood(ev) {
    if (!ev) return false;
    if (ev.kind === 'link') return /^https?:\/\/\S+$/i.test(String(ev.url || '').trim());
    if (ev.kind === 'note') return String(ev.text || '').trim().length >= EV_NOTE_MIN;
    return false;
  }
  function floorOk(st) {
    var t = st && st.opened ? Date.parse(st.opened) : 0;
    if (!t) return false;
    return Date.now() - t >= EV_FLOOR_MIN * 60000;
  }
  function completion(r) {
    var idxs = milestoneIndexes(r), done = 0, missing = [];
    idxs.forEach(function (i) {
      var s = r.stops[i];
      var t = (typeof tasksOf === 'function') ? tasksOf(s) : (s.tasks || []);
      var st = (typeof pStop === 'function') ? pStop(r.id, i) : null;
      var tasksOk = t.length ? t.every(function (_, j) { return !!(st && st.t && st.t[j]); }) : false;
      var ok = !!st && !st.skip && tasksOk && evGood(st.ev) && floorOk(st);
      if (ok) done++; else missing.push(i);
    });
    return { done: done, total: idxs.length, missing: missing, complete: idxs.length > 0 && done === idxs.length };
  }
  /* The track data is read from the same file the page renders from, so this
     layer never depends on app.js internals. The browser has it cached already. */
  var TRACKS = null, tracksPromise = null;
  function loadTracks() {
    if (tracksPromise) return tracksPromise;
    var url = AR ? '/roadmaps.ar.json' : '/roadmaps.json';
    tracksPromise = fetch(url, { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (rows) {
        rows = Array.isArray(rows) ? rows : [];
        if (typeof normalize === 'function') { try { rows = normalize(rows); } catch (e) { } }
        TRACKS = rows;
        return TRACKS;
      })
      .catch(function (e) { console.error('track data failed to load:', e); TRACKS = []; return TRACKS; });
    return tracksPromise;
  }
  function trackById(id) {
    if (!TRACKS) return null;
    var r = TRACKS.filter(function (x) { return x.id === id; })[0];
    return r || null;
  }

  /* ---------- the certificate block at the end of a track ---------- */
  var baseDetail = detail;
  detail = function (id) {
    baseDetail(id);
    try { decorate(id); } catch (e) { console.error('certificate block failed:', (e && e.stack) || e); }
  };

  function decorate(id) {
    var certCta = document.querySelector('.cert-cta');
    var profCta = document.querySelector('.prof-cta');
    if (!certCta) return;
    /* the certificate sits immediately before the profile step */
    if (profCta && profCta.parentNode) profCta.parentNode.insertBefore(certCta, profCta);
    loadTracks().then(function () {
      var node = document.querySelector('.cert-cta');
      var r = trackById(id);
      if (node && r) paint(node, r);
    }).catch(function (e) { console.error('certificate block failed:', (e && e.stack) || e); });
  }

  function paint(certCta, r) {
    var el = completion(r);

    if (!el.complete) {
      var left = el.total - el.done;
      certCta.className = 'cert-cta';
      certCta.innerHTML = '<div><div class="eyebrow">' + L('CERTIFICATE LOCKED', 'الشهادة مقفولة') + '</div><b>' +
        L(left + (left === 1 ? ' milestone stands' : ' milestones stand') + ' between you and it.',
          (left === 1 ? 'مرحلة واحدة' : left + ' مراحل') + ' بينك وبينها.') + '</b><p>' +
        L('Every milestone has a short set of tasks. Tick them all and the certificate unlocks here. Skipped milestones do not count.',
          'كل مرحلة فيها شوية مهام. علّمهم كلهم والشهادة تتفتح هنا. المراحل اللي عدّيتها مش بتتحسب.') +
        '</p></div><span class="cta-lock">' + el.done + ' / ' + el.total + '</span>';
      return;
    }

    if (!signedIn()) {
      certCta.className = 'cert-cta ready';
      certCta.innerHTML = '<div><div class="eyebrow">' + L('PATH COMPLETE', 'المسار كامل') + '</div><b>' +
        esc(r.title) + L(' — every milestone proven.', ' — كل المراحل متثبتة.') + '</b><p>' +
        L('Your certificate carries your name and a verification ID anyone can check. Sign in and it is yours to keep.',
          'شهادتك بتحمل اسمك ورقم تحقق أي حد يقدر يتأكد منه. ادخل وهي بقت لك.') +
        '</p></div><a class="primary" href="' + accountUrl(location.pathname) + '">' +
        L('Sign in to claim it ↗', 'ادخل عشان تستلمها ↗') + '</a>';
      return;
    }

    certCta.className = 'cert-cta ready';
    certCta.innerHTML = '<div><div class="eyebrow">' + L('PATH COMPLETE', 'المسار كامل') + '</div><b>' +
      esc(r.title) + L(' — every milestone proven.', ' — كل المراحل متثبتة.') + '</b><p id="certState">' +
      L('Checking your certificate…', 'بشوف شهادتك…') + '</p></div><span id="certAction"></span>';

    existing(r.id).then(function (row) {
      var state = document.getElementById('certState');
      var action = document.getElementById('certAction');
      if (!state || !action) return;
      if (row) {
        state.textContent = L('Issued ' + fmtDate(row.issued_at, AR) + ' · ID ' + row.public_id,
          'صادرة في ' + fmtDate(row.issued_at, true) + ' · رقم ' + row.public_id);
        action.innerHTML = '<a class="primary" href="' + P('/certificate/') + encodeURIComponent(row.public_id) + '">' +
          L('Open your certificate ↗', 'افتح شهادتك ↗') + '</a>';
        return;
      }
      state.textContent = L('Your certificate is unlocked. Put your name on it and it is issued once, for good.',
        'شهادتك اتفتحت. اكتب اسمك عليها وتطلع مرة واحدة وخلاص.');
      action.innerHTML = '<button class="primary" id="claimBtn">' + L('Claim your certificate ↗', 'استلم شهادتك ↗') + '</button>';
      var b = document.getElementById('claimBtn');
      if (b) b.onclick = function () { openClaim(r); };
    }).catch(function () {
      var state = document.getElementById('certState');
      if (state) state.textContent = L('Could not reach your account just now. Refresh to try again.', 'مش قادر أوصل لحسابك دلوقتي. حدّث الصفحة وجرب تاني.');
    });
  }

  function existing(pathId) {
    if (!signedIn() || !sb()) return Promise.resolve(null);
    return sb().from('certificates').select('*').eq('user_id', Cloud.user().id).eq('path_id', pathId).maybeSingle()
      .then(function (r) { if (r.error && r.error.code !== 'PGRST116') throw r.error; return (r.data || null); });
  }

  /* ---------- claiming ---------- */
  var oldOpenCert = openCert;
  openCert = function (r) { openClaim(r); };

  function openClaim(r) {
    if (!signedIn()) {
      location.href = accountUrl(location.pathname);
      return;
    }
    var el = completion(r);
    if (!el.complete) { decorate(r.id); return; }
    var m = document.createElement('div');
    m.className = 'modal-bg';
    m.innerHTML = '<section class="modal claim-modal"><button class="close">×</button>' +
      '<div class="eyebrow">' + L('CERTIFICATE OF COMPLETION', 'شهادة إتمام') + '</div>' +
      '<h2>' + L('Put your name on it.', 'اكتب اسمك عليها.') + '</h2>' +
      '<p>' + L('This is issued once, for this track, on this account. The name you write here is the name anyone sees when they check it.',
        'الشهادة تطلع مرة واحدة، للمسار ده، على الحساب ده. الاسم اللي تكتبه هنا هو اللي أي حد هيشوفه لما يتأكد منها.') + '</p>' +
      '<label class="field"><span>' + L('Name on the certificate', 'الاسم على الشهادة') + '</span>' +
      '<input id="claimName" type="text" maxlength="60" value="' + esc(Cloud.name()) + '" placeholder="' + L('Your full name', 'اسمك بالكامل') + '"></label>' +
      '<div class="auth-msg" id="claimMsg"></div>' +
      '<button class="primary" id="claimGo">' + L('Issue my certificate ↗', 'طلع شهادتي ↗') + '</button>' +
      '<p class="note" style="font-size:11.5px;margin-top:12px">' + L(el.done + ' milestones · every task ticked · ' + (r.projects || []).length + ' portfolio projects listed',
        el.done + ' مرحلة · كل المهام متعلّمة · ' + (r.projects || []).length + ' مشروع بورتفوليو') + '</p>' +
      '</section>';
    m.onclick = function (e) { if (e.target === m || e.target.closest('.close')) m.remove(); };
    document.body.append(m);
    var inp = m.querySelector('#claimName');
    var btn = m.querySelector('#claimGo');
    var msg = m.querySelector('#claimMsg');
    inp.focus();
    btn.onclick = function () {
      var name = (inp.value || '').trim();
      if (name.length < 2) {
        msg.className = 'auth-msg err show';
        msg.textContent = L('Write your name as you want it on the certificate.', 'اكتب اسمك زي ما تحبه على الشهادة.');
        return;
      }
      btn.disabled = true; btn.textContent = L('Issuing…', 'بطّلع…');
      issue(r, name).then(function (row) {
        m.remove();
        location.href = P('/certificate/') + encodeURIComponent(row.public_id);
      }).catch(function (e) {
        btn.disabled = false; btn.textContent = L('Issue my certificate ↗', 'طلع شهادتي ↗');
        msg.className = 'auth-msg err show';
        msg.textContent = (e && e.message) ? e.message : L('Could not issue it just now. Try again.', 'مش قادر أطلعها دلوقتي. جرب تاني.');
      });
    };
  }

  function issue(r, name) {
    var token = (Cloud && Cloud.session()) ? Cloud.session().access_token : '';
    return otherTitle(r).then(function (alt) {
      return fetch('/api/roadmap?op=issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({
          path_id: r.id, holder_name: name.slice(0, 60),
          track_title_alt: alt || '', lang: AR ? 'ar' : 'en'
        })
      }).then(function (res) {
        return res.json().then(function (body) {
          if (res.ok && body && body.public_id) return body;
          if (body && body.error === 'not_complete') throw new Error(L('A milestone is not fully ticked yet. Open the path and finish it.', 'فيه مرحلة لسه مكملتش. افتح المسار وخلّصه.'));
          if (body && body.error === 'sign_in_required') throw new Error(L('Sign in again, then claim.', 'ادخل تاني وبعدين استلم.'));
          throw new Error(L('The issuing service did not answer. Try again in a moment.', 'خدمة الإصدار مردّتش. جرب تاني بعد لحظة.'));
        });
      });
    });
  }

  /* the track title in the other language, so a verifier reads it in their own */
  function otherTitle(r) {
    var other = AR ? '/roadmaps.json' : '/roadmaps.ar.json';
    return fetch(other, { cache: 'force-cache' }).then(function (x) { return x.json(); }).then(function (rows) {
      var m = (rows || []).filter(function (x) { return x.id === r.id; })[0];
      return (m && m.title) ? m.title : '';
    }).catch(function () { return ''; });
  }

  function newPublicId(pathId) {
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var bytes = new Uint8Array(8);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (var i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
    var s = '';
    for (var k = 0; k < 8; k++) { if (k === 4) s += '-'; s += alphabet[bytes[k] % alphabet.length]; }
    var code = String(pathId || '').replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase() || 'RM';
    return 'RM-' + code + '-' + s;
  }

  function fmtDate(iso, arabic) {
    var d = new Date(iso || Date.now());
    if (isNaN(d)) return '';
    try {
      return d.toLocaleDateString(arabic ? 'ar-EG' : 'en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
    } catch (e) { return d.toISOString().slice(0, 10); }
  }

  /* ---------- the sheet ---------- */
  function sheetHTML(row) {
    var ar = row.lang === 'ar';
    function S(en, a) { return ar ? a : en; }
    var url = siteBase() + '/verify/' + encodeURIComponent(row.public_id);
    var projects = Array.isArray(row.projects) ? row.projects : [];
    var projectLines = projects.length
      ? '<div class="cd-projects" style="margin-top:10px;font-size:10.5px;color:#6f7a72;line-height:1.65"><b style="color:#3f4a43">' +
        S('Portfolio built on this path:', 'شغل البورتفوليو في المسار:') + '</b> ' +
        projects.slice(0, 4).map(function (p) { return esc(String(p).slice(0, 96)); }).join(' · ') + '</div>'
      : '';
    var evCount = (Array.isArray(row.evidence) ? row.evidence.length : 0);
    var evLine = evCount
      ? '<div class="cd-evidence">' + S(evCount + ' evidence item' + (evCount === 1 ? '' : 's') + ' recorded, one per milestone. Each is listed on the verification page.',
          evCount + ' دليل مسجّل، واحد لكل مرحلة. كلها متسردة في صفحة التحقق.') + '</div>'
      : '';
    return '<div class="cert-doc"' + (ar ? ' dir="rtl"' : '') + '>' +
      '<div class="cd-top"><span class="cd-brand">ROADMAP<b>.</b></span><span class="cd-seal">R.</span></div>' +
      '<div class="cd-eyebrow">' + S('CERTIFICATE OF COMPLETION', 'شهادة إتمام مسار') + '</div>' +
      '<div class="cd-line">' + S('This certifies that', 'تشهد هذه الوثيقة أن') + '</div>' +
      '<div class="cd-name">' + esc(row.holder_name) + '</div>' +
      '<div class="cd-rule"></div>' +
      '<div class="cd-line">' + S('has completed all ' + row.milestones_total + ' milestones and every task in',
        'أتمّ كل المراحل (' + row.milestones_total + ') وكل مهام مسار') + '</div>' +
      '<div class="cd-path">' + esc(row.track_title) + '</div>' +
      '<div class="cd-road"><i></i><i></i><i></i></div>' +
      '<div class="cd-caption">' + S('every milestone · every task', 'كل مرحلة · كل مهمة') + '</div>' +
      projectLines + evLine +
      '<div class="cd-body"><div class="cd-facts">' +
      '<div><small>' + S('DATE', 'التاريخ') + '</small><span>' + esc(fmtDate(row.issued_at, ar)) + '</span></div>' +
      '<div><small>' + S('CERTIFICATE ID', 'رقم الشهادة') + '</small><span>' + esc(row.public_id) + '</span></div>' +
      '<div><small>' + S('ISSUED BY', 'جهة الإصدار') + '</small><span>ROADMAP</span></div>' +
      '</div><div class="cd-verify"><div class="cd-qr" id="certQr"></div><small>' + S('SCAN TO VERIFY', 'امسح للتحقق') + '</small></div></div>' +
      '<div class="cd-foot"><span>' + S('Verify at ', 'التحقق على ') + esc(url.replace(/^https?:\/\//, '')) + '</span>' +
      '<span>' + S('A ROADMAP completion certificate for this learning path. It is not an Oracle, CompTIA or Microsoft certification and is not affiliated with any of them.',
        'شهادة إتمام من رود ماب لهذا المسار. هي ليست شهادة Oracle أو CompTIA أو Microsoft وليست تابعة لأي منهم.') + '</span></div>' +
      '</div>';
  }

  function drawQR(container, text) {
    if (!container) return;
    try {
      if (!window.qrcode) return;
      var qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      container.innerHTML = qr.createSvgTag({ cellSize: 3, margin: 0, scalable: true });
      var svg = container.querySelector('svg');
      if (svg) { svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%'); }
    } catch (e) { console.error('QR failed:', e); }
  }

  /* ---------- /certificate/<id> : the printable sheet ---------- */
  function certPage(publicId) {
    var app = document.getElementById('app');
    document.title = L('Your ROADMAP certificate', 'شهادة رود ماب');
    document.body.classList.remove('cert-printing');
    if (!signedIn()) {
      app.innerHTML = header() + '<main class="detail"><div class="verify-wrap"><div class="verify-card"><div class="verify-state unknown">' +
        L('SIGN IN NEEDED', 'محتاج تدخل') + '</div><h1>' + L('Sign in to open your certificate.', 'ادخل عشان تفتح شهادتك.') +
        '</h1><p class="verify-note">' + L('The certificate belongs to your account. Anyone can still check it from its verification page.',
          'الشهادة مربوطة بحسابك. أي حد لسه يقدر يتأكد منها من صفحة التحقق.') + '</p>' +
        '<div class="modal-actions" style="margin-top:18px"><a class="primary" href="' + accountUrl(location.pathname) + '">' +
        L('Sign in ↗', 'دخول ↗') + '</a><a class="filter" href="' + P('/verify/') + encodeURIComponent(publicId) + '">' +
        L('Verification page', 'صفحة التحقق') + '</a></div></div></div></main>' + footer();
      return;
    }
    app.innerHTML = header() + '<main><div class="cert-page"><div class="cert-bar no-print"><span class="eyebrow">' +
      L('YOUR CERTIFICATE', 'شهادتك') + '</span><div class="btns"><button class="primary" id="printBtn">' +
      L('Download PDF', 'نزّل PDF') + '</button><a id="verifyLink" href="#">' + L('Verification page ↗', 'صفحة التحقق ↗') + '</a>' +
      '<a href="' + P('/account') + '">' + L('Your account', 'حسابك') + '</a></div></div><div id="certRoot"></div></div></main>' + footer();
    var root = document.getElementById('certRoot');
    root.innerHTML = '<p style="text-align:center;color:#707973">' + L('Loading…', 'بجيب…') + '</p>';
    sb().from('certificates').select('*').eq('public_id', publicId).maybeSingle().then(function (r) {
      if (r.error) throw r.error;
      if (!r.data) {
        root.innerHTML = '<div class="verify-card" style="max-width:640px;margin:0 auto"><div class="verify-state bad">' +
          L('NOT ON YOUR ACCOUNT', 'مش على حسابك') + '</div><h1>' + L('This certificate is not yours.', 'الشهادة دي مش على حسابك.') +
          '</h1><p class="verify-note">' + L('If someone shared it with you, use its verification page to check it.',
            'لو حد باعتها لك، استخدم صفحة التحقق بتاعتها.') + '</p></div>';
        return;
      }
      root.innerHTML = sheetHTML(r.data);
      drawQR(document.getElementById('certQr'), siteBase() + '/verify/' + encodeURIComponent(r.data.public_id));
      var vl = document.getElementById('verifyLink');
      if (vl) vl.href = P('/verify/') + encodeURIComponent(r.data.public_id);
      var pb = document.getElementById('printBtn');
      if (pb) pb.onclick = function () {
        document.body.classList.add('cert-printing');
        setTimeout(function () { window.print(); }, 60);
      };
    }).catch(function (e) {
      console.error(e);
      root.innerHTML = '<div class="verify-card" style="max-width:640px;margin:0 auto"><div class="verify-state unknown">' +
        L('CANNOT LOAD RIGHT NOW', 'مش قادر أجيبها دلوقتي') + '</div><h1>' + L('The account server did not answer.', 'سيرفر الحساب مردّش.') +
        '</h1><p class="verify-note">' + L('This is a connection problem, not a missing certificate. Try again in a moment.',
          'دي مشكلة اتصال، مش شهادة مش موجودة. جرب تاني بعد لحظة.') + '</p></div>';
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('cert-printing'); });
  }

  /* ---------- /verify/<id> : the public proof ---------- */
  function verifyPage(publicId) {
    var app = document.getElementById('app');
    document.title = L('Certificate verification · ROADMAP', 'التحقق من شهادة · رود ماب');
    var wrap = function (inner) {
      app.innerHTML = header() + '<main class="detail"><div class="verify-wrap">' + inner + '</div></main>' + footer();
    };
    wrap('<div class="verify-card"><div class="verify-state unknown">' + L('CHECKING…', 'بتحقق…') + '</div>' +
      '<h1>' + L('Checking certificate ' + publicId, 'بتحقق من الشهادة ' + publicId) + '</h1></div>');
    var client = sb();
    if (!client) {
      wrap('<div class="verify-card"><div class="verify-state unknown">' + L('CANNOT VERIFY RIGHT NOW', 'مش قادر أتحقق دلوقتي') + '</div>' +
        '<h1>' + L('Verification is offline.', 'التحقق واقف.') + '</h1><p class="verify-note">' +
        L('This is not a verdict on the certificate. The site could not reach its records. Try again later.',
          'دي مش نتيجة عن الشهادة. الموقع مش قادر يوصل لسجلاته. جرب تاني بعدين.') + '</p></div>');
      return;
    }
    client.rpc('verify_certificate', { p_id: publicId }).then(function (r) {
      if (r.error) throw r.error;
      var row = r.data;
      if (!row) {
        wrap('<div class="verify-card"><div class="verify-state bad">' + L('NOT FOUND', 'مش موجودة') + '</div>' +
          '<h1>' + L('No certificate has this ID.', 'مفيش شهادة بالرقم ده.') + '</h1><p class="verify-note">' +
          L('Check the ID on the certificate for a typo. IDs look like RM-ABC-1234-5678.',
            'راجع الرقم اللي على الشهادة لو فيه غلطة. الأرقام شكلها RM-ABC-1234-5678.') + '</p></div>');
        return;
      }
      var claimedArabic = row.lang === 'ar';
      var title = (AR === claimedArabic) ? row.track_title : (row.track_title_alt || row.track_title);
      wrap('<div class="verify-card"><div class="verify-state good">' + L('VERIFIED', 'تم التحقق') + '</div>' +
        '<h1>' + esc(row.holder_name) + '</h1>' +
        '<p class="verify-note" style="margin-top:4px">' + L('completed this ROADMAP learning path:', 'أتمّ مسار التعلّم ده في رود ماب:') + '</p>' +
        '<div style="font-size:20px;font-weight:800;margin:6px 0 18px">' + esc(title) + '</div>' +
        '<div class="vrow"><small>' + L('Milestones', 'المراحل') + '</small><span>' + row.milestones_done + ' / ' + row.milestones_total + '</span></div>' +
        '<div class="vrow"><small>' + L('Issued', 'تاريخ الإصدار') + '</small><span>' + esc(fmtDate(row.issued_at, AR)) + '</span></div>' +
        '<div class="vrow"><small>' + L('Certificate ID', 'رقم الشهادة') + '</small><span>' + esc(row.public_id) + '</span></div>' +
        '<div class="vrow"><small>' + L('Issued by', 'جهة الإصدار') + '</small><span>ROADMAP</span></div>' +
        '<p class="verify-note">' + L('This record is held by ROADMAP. It confirms the holder finished the path; it is not an Oracle, CompTIA or Microsoft certification.',
          'السجل ده محفوظ عند رود ماب. بيثبت إن صاحب الشهادة خلّص المسار، وهو مش شهادة Oracle أو CompTIA أو Microsoft.') + '</p></div>');
    }).catch(function (e) {
      console.error('verify failed:', e);
      wrap('<div class="verify-card"><div class="verify-state unknown">' + L('CANNOT VERIFY RIGHT NOW', 'مش قادر أتحقق دلوقتي') + '</div>' +
        '<h1>' + L('The records did not answer.', 'السجلات مردّتش.') + '</h1><p class="verify-note">' +
        L('This is a connection problem on our side, not a verdict on the certificate. Try again in a moment.',
          'دي مشكلة اتصال من عندنا، مش نتيجة عن الشهادة. جرب تاني بعد لحظة.') + '</p></div>');
    });
  }

  /* ---------- the list on /account ---------- */
  function listMine(container) {
    if (!container) return;
    if (!signedIn() || !sb()) { container.innerHTML = ''; return; }
    sb().from('certificates').select('*').order('issued_at', { ascending: false }).then(function (r) {
      if (r.error) throw r.error;
      var rows = r.data || [];
      if (!rows.length) {
        container.innerHTML = '<div class="eyebrow" style="margin-top:22px">' + L('YOUR CERTIFICATES', 'شهاداتك') + '</div>' +
          '<p class="note" style="margin-top:8px">' + L('None yet. Finish every task in a path and the certificate unlocks at the end of it.',
            'مفيش لسه. خلّص كل مهام مسار والشهادة تتفتح في آخره.') + '</p>';
        return;
      }
      container.innerHTML = '<div class="eyebrow" style="margin-top:22px">' + L('YOUR CERTIFICATES', 'شهاداتك') + '</div>' +
        '<div class="cert-list">' + rows.map(function (row) {
          return '<div class="cert-row"><div><b>' + esc(row.track_title) + '</b><small>' + esc(row.public_id) + ' · ' +
            esc(fmtDate(row.issued_at, AR)) + '</small></div><div style="display:flex;gap:14px;flex-wrap:wrap">' +
            '<a href="' + P('/certificate/') + encodeURIComponent(row.public_id) + '">' + L('Open', 'افتح') + '</a>' +
            '<a href="' + P('/verify/') + encodeURIComponent(row.public_id) + '">' + L('Verify', 'تحقق') + '</a></div></div>';
        }).join('') + '</div>';
    }).catch(function (e) {
      console.error(e);
      container.innerHTML = '<p class="note">' + L('Could not load your certificates just now.', 'مش قادر أجيب شهاداتك دلوقتي.') + '</p>';
    });
  }

  /* ---------- routing ---------- */
  var baseRender = render;
  render = function () {
    var p = cleanPath();
    var m = p.match(/^\/(verify|certificate)\/(.+)$/);
    if (m) {
      var id = decodeURIComponent(m[2]);
      if (m[1] === 'verify') verifyPage(id); else certPage(id);
      return;
    }
    baseRender();
  };

  /* re-check the certificate block whenever the account state changes */
  if (Cloud) {
    Cloud.onReady(function () {
      var p = cleanPath();
      if (p.indexOf('/roadmap/') === 0) {
        var id = decodeURIComponent(p.split('/')[2]);
        try { decorate(id); } catch (e) { }
      }
    });
  }

  window.RMCert = { completion: completion, listMine: listMine, sheetHTML: sheetHTML };
})();
