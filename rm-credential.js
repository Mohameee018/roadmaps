/* ============ ROADMAP signed credential ============
   The certificate row is issued and signed by the site's own server; this layer
   shows the two things a verifier needs to keep apart:
     1. the record exists and names this holder
     2. the signature is valid, so the record has not been altered
   It also hands the holder the credential file itself, which can be checked
   against the issuer's published key without this site being reachable. */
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
  function cleanPath() { return (location.pathname.replace(/^\/ar(?=\/|$)/, '').replace(/\/$/, '') || '/'); }
  function fmtDate(iso) {
    var d = new Date(iso || Date.now());
    if (isNaN(d)) return '';
    try { return d.toLocaleDateString(AR ? 'ar-EG' : 'en-GB', { day: '2-digit', month: 'long', year: 'numeric' }); }
    catch (e) { return String(iso).slice(0, 10); }
  }

  /* ---------- the public verification page: two separate answers ---------- */
  function verifyPage(publicId) {
    var app = document.getElementById('app');
    document.title = L('Certificate verification · ROADMAP', 'التحقق من شهادة · رود ماب');
    function frame(inner) {
      app.innerHTML = header() + '<main class="detail"><div class="verify-wrap">' + inner + '</div></main>' + footer();
    }
    frame('<div class="verify-card"><div class="verify-state unknown">' + L('CHECKING…', 'بتحقق…') + '</div>' +
      '<h1>' + L('Checking certificate ' + publicId, 'بتحقق من الشهادة ' + publicId) + '</h1></div>');

    var client = sb();
    var recordPromise = client
      ? client.rpc('verify_certificate', { p_id: publicId }).then(function (r) { if (r.error) throw r.error; return r.data; })
      : Promise.reject(new Error('no client'));
    var evHtml = '';
    fetch('/api/roadmap?op=credential&id=' + encodeURIComponent(publicId))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        /* the endpoint returns the signed JWT; the payload is inside it */
        var vc = (d && (d.credential || d.payload)) || {};
        if (!vc.credentialSubject && d && d.jwt) {
          try {
            var b = String(d.jwt).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
            while (b.length % 4) b += '=';
            var dec = decodeURIComponent(escape(atob(b)));
            vc = JSON.parse(dec).vc || {};
          } catch (e) { vc = {}; }
        }
        var list = (vc.credentialSubject && vc.credentialSubject.evidence) || vc.evidence || [];
        if (!Array.isArray(list) || !list.length) return;
        evHtml = '<div class="eyebrow">' + L('THE EVIDENCE ON RECORD', 'الأدلة المسجّلة') + '</div>' +
          '<ul class="ev-list">' + list.map(function (e) {
            var label = esc(String(e.name || '').slice(0, 90));
            if (e.url) {
              var u = String(e.url);
              var short = u.replace(/^https?:\/\//, '').slice(0, 60);
              return '<li><b>' + label + '</b> <a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(short) + ' ↗</a></li>';
            }
            var note = esc(String(e.description || '').slice(0, 240));
            return '<li><b>' + label + '</b> <span class="ev-written">' + note + '</span></li>';
          }).join('') + '</ul>' +
          '<p class="verify-note">' + L('These are the items the holder attached to each milestone. The signature above covers this list, so it cannot be edited after issue.',
            'دي الحاجات اللي صاحب الشهادة ربطها بكل مرحلة. التوقيع اللي فوق بيغطي القايمة دي، فمش ممكن تتعدّل بعد الإصدار.') + '</p>';
        /* the card may already be on screen, or it may render later: cover both */
        var host = document.getElementById('ev-list');
        if (host) host.innerHTML = evHtml;
      })
      .catch(function () { });

    var sigPromise = fetch('/api/roadmap?op=verify&id=' + encodeURIComponent(publicId))
      .then(function (r) { return r.json(); })
      .catch(function () { return { unavailable: true }; });

    Promise.all([recordPromise.catch(function (e) { return { error: e }; }), sigPromise])
      .then(function (out) {
        var rec = out[0], sig = out[1] || {};
        if (rec && rec.error) {
          frame('<div class="verify-card"><div class="verify-state unknown">' + L('CANNOT VERIFY RIGHT NOW', 'مش قادر أتحقق دلوقتي') + '</div>' +
            '<h1>' + L('The records did not answer.', 'السجلات مردّتش.') + '</h1><p class="verify-note">' +
            L('This is a connection problem on our side, not a verdict on the certificate. Try again in a moment.',
              'دي مشكلة اتصال من عندنا، مش نتيجة عن الشهادة. جرب تاني بعد لحظة.') + '</p></div>');
          return;
        }
        if (!rec) {
          frame('<div class="verify-card"><div class="verify-state bad">' + L('NOT FOUND', 'مش موجودة') + '</div>' +
            '<h1>' + L('No certificate has this ID.', 'مفيش شهادة بالرقم ده.') + '</h1><p class="verify-note">' +
            L('Check the ID on the certificate for a typo. IDs look like RM-ABC-1234-5678.',
              'راجع الرقم اللي على الشهادة لو فيه غلطة. الأرقام شكلها RM-ABC-1234-5678.') + '</p></div>');
          return;
        }

        var claimedArabic = rec.lang === 'ar';
        var title = (AR === claimedArabic) ? rec.track_title : (rec.track_title_alt || rec.track_title);
        var sigHtml;
        if (sig.unavailable) {
          sigHtml = '<div class="vcheck unknown"><b>' + L('Signature check unavailable', 'فحص التوقيع مش متاح') + '</b><span>' +
            L('The record is real; the signature check could not run just now. Try again, or verify the credential file yourself against the published key.',
              'السجل حقيقي؛ فحص التوقيع مشتغلش دلوقتي. جرب تاني، أو افحص ملف الشهادة بنفسك بالمفتاح المنشور.') + '</span></div>';
        } else if (!sig.found) {
          sigHtml = '<div class="vcheck bad"><b>' + L('No signed record', 'مفيش سجل موقّع') + '</b><span>' + L('This ID has no signed credential.', 'الرقم ده مفيهوش شهادة موقّعة.') + '</span></div>';
        } else if (sig.signature && sig.signature.valid) {
          sigHtml = '<div class="vcheck good"><b>' + L('Signature valid', 'التوقيع صحيح') + '</b><span>' +
            L('EdDSA · key ' + esc(sig.signature.kid || '') + ' · the record has not been altered since it was issued.',
              'EdDSA · مفتاح ' + esc(sig.signature.kid || '') + ' · السجل متغيّرش بعد إصداره.') + '</span></div>';
        } else {
          sigHtml = '<div class="vcheck bad"><b>' + L('Signature invalid', 'التوقيع غير صحيح') + '</b><span>' +
            L('The record exists but its signature does not match. Treat this certificate as unverified.',
              'السجل موجود بس توقيعه مش مطابق. اعتبر الشهادة غير موثّقة.') + '</span></div>';
        }

        frame('<div class="verify-card">' +
          '<div class="verify-state good">' + L('RECORD FOUND', 'السجل موجود') + '</div>' +
          '<h1>' + esc(rec.holder_name) + '</h1>' +
          '<p class="verify-note" style="margin-top:4px">' + L('completed this ROADMAP learning path:', 'أتمّ مسار التعلّم ده في رود ماب:') + '</p>' +
          '<div style="font-size:20px;font-weight:800;margin:6px 0 18px">' + esc(title) + '</div>' +
          '<div class="vrow"><small>' + L('Milestones', 'المراحل') + '</small><span>' + rec.milestones_done + ' / ' + rec.milestones_total + '</span></div>' +
          '<div class="vrow"><small>' + L('Issued', 'تاريخ الإصدار') + '</small><span>' + esc(fmtDate(rec.issued_at)) + '</span></div>' +
          '<div class="vrow"><small>' + L('Certificate ID', 'رقم الشهادة') + '</small><span>' + esc(rec.public_id) + '</span></div>' +
          '<div class="vrow"><small>' + L('Issued by', 'جهة الإصدار') + '</small><span>ROADMAP</span></div>' +
          '<div style="margin-top:18px"><div class="eyebrow">' + L('THE TWO CHECKS', 'الفحصين') + '</div>' + sigHtml + '</div>' +
          '<div id="ev-list" style="margin-top:18px">' + evHtml + '</div>' +
          '<div class="modal-actions" style="margin-top:18px">' +
          '<a class="filter" href="/api/roadmap?op=credential&id=' + encodeURIComponent(publicId) + '">' + L('The credential file', 'ملف الشهادة') + '</a>' +
          '<a class="filter" href="/.well-known/roadmap-issuer.json">' + L('Issuer public keys', 'المفاتيح العامة للمُصدر') + '</a></div>' +
          '<p class="verify-note"><b>' + L('What this proves:', 'اللي ده بيثبته:') + '</b> ' +
          L('that this person completed this site\'s path. Nothing more: it is not an Oracle, CompTIA or Microsoft certification, and it is not an accreditation.',
            'إن الشخص ده خلّص مسار الموقع. مش أكتر: هي مش شهادة Oracle أو CompTIA أو Microsoft، ومش اعتماد.') + '</p>' +
          '<p class="verify-note"><b>' + L('If this site disappears:', 'لو الموقع اختفى:') + '</b> ' +
          L('the credential file carries its own signature and names its issuer, and the issuer\'s public key can be kept. Anyone holding both can still check that this certificate was issued by ROADMAP and has not been altered — without this page. What is lost is only the live record and the current status.',
            'ملف الشهادة فيه توقيعه وباسم المُصدر، والمفتاح العام للمُصدر ممكن يتحفظ. أي حد معاه الاتنين يقدر يتأكد إن الشهادة دي صادرة من رود ماب ومتغيّرتش — من غير الصفحة دي. اللي بيضيع هو السجل الحيّ والحالة الحالية بس.') + '</p>' +
          '</div>');
      });
  }

  /* ---------- the holder's own page: credential actions ---------- */
  function addCredentialActions(publicId) {
    var bar = document.querySelector('.cert-bar .btns');
    if (!bar || bar.querySelector('#credBtn')) return;
    var a = document.createElement('a');
    a.id = 'credBtn';
    a.href = '/api/roadmap?op=credential&id=' + encodeURIComponent(publicId);
    a.textContent = L('Credential file (.json)', 'ملف الشهادة (.json)');
    bar.insertBefore(a, bar.children[1] || null);

    var li = document.createElement('a');
    li.id = 'liBtn';
    li.href = 'https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME' +
      '&name=' + encodeURIComponent(L('ROADMAP completion', 'إتمام مسار في رود ماب')) +
      '&organizationName=' + encodeURIComponent('ROADMAP') +
      '&certUrl=' + encodeURIComponent(siteBase() + '/verify/' + publicId) +
      '&certId=' + encodeURIComponent(publicId);
    li.target = '_blank';
    li.rel = 'noopener';
    li.textContent = L('Add to LinkedIn', 'أضف على LinkedIn');
    bar.appendChild(li);

    var note = document.createElement('p');
    note.className = 'cred-note no-print';
    note.textContent = L('LinkedIn does not verify this for you: it adds a prefilled entry to your profile and you confirm it. Nobody reviews it on their side.',
      'LinkedIn مش بيتحقق من الشهادة: بيضيف خانة جاهزة في بروفايلك وانت اللي تأكدها. مفيش حد بيراجعها من عندهم.');
    var bar2 = document.querySelector('.cert-bar');
    if (bar2 && !bar2.querySelector('.cred-note')) bar2.insertAdjacentElement('afterend', note);
  }

  var baseRender = render;
  render = function () {
    var p = cleanPath();
    var m = p.match(/^\/verify\/(.+)$/);
    if (m) { verifyPage(decodeURIComponent(m[1])); return; }
    var c = p.match(/^\/certificate\/(.+)$/);
    if (c) {
      baseRender();
      setTimeout(function () { addCredentialActions(decodeURIComponent(c[1])); }, 400);
      return;
    }
    baseRender();
  };

  window.RMCredential = { verifyPage: verifyPage };
})();
