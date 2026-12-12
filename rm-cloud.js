/* ============ ROADMAP accounts: sign in, cloud progress, the account page ============
   Loaded after app.js and rm-config.js. app.js itself is not edited: this layer
   swaps where progress lives (this browser -> the visitor's own account in
   Supabase) and adds the account UI on top of the site's own renderers.
   The anon key in rm-config.js is public by design; every table behind it is
   guarded by row-level security, so a visitor only ever reaches their own rows. */
(function () {
  'use strict';

  var CFG = window.RM_CONFIG || {};
  var AR = document.documentElement.lang === 'ar';
  function L(en, ar) { return AR ? ar : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var GUEST_KEY = 'rm.progress.v1';
  function cacheKey(uid) { return 'rm.progress.cache.' + uid; }

  var sb = null;
  var session = null;
  var state = {};
  var saveTimer = null;
  var authReady = false;
  var listeners = [];

  /* ---------- storage ---------- */
  function readJSON(key) { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; } }
  function writeJSON(key, o) { try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) { } }

  function mergeProgress() {
    var out = {};
    for (var k = 0; k < arguments.length; k++) {
      var src = arguments[k] || {};
      for (var pid in src) {
        var a = out[pid] || (out[pid] = {});
        var b = src[pid] || {};
        for (var idx in b) {
          var cur = a[idx] || (a[idx] = { t: {}, skip: false });
          var inc = b[idx] || {};
          if (inc.skip) cur.skip = true;
          var t = inc.t || {};
          cur.t = cur.t || {};
          for (var j in t) if (t[j]) cur.t[j] = true;
        }
      }
    }
    return out;
  }

  /* app.js reads and writes progress through pAll() and pSave(). Swapping these
     two puts every tick in the signed-in visitor's account instead of the browser. */
  pAll = function () { return state; };
  pSave = function (o) { state = o || {}; persistLocal(); queueSave(); };

  function persistLocal() {
    if (session) writeJSON(cacheKey(session.user.id), state);
    else writeJSON(GUEST_KEY, state);
  }
  function queueSave() {
    if (!session || !sb) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(pushProgress, 700);
  }
  function pushProgress() {
    if (!session || !sb) return Promise.resolve();
    return sb.from('progress').upsert({
      user_id: session.user.id, data: state, updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' }).then(function (r) {
      if (r && r.error) console.error('progress save failed:', r.error.message);
    });
  }

  function loadProgress() {
    if (!session) { state = readJSON(GUEST_KEY); return Promise.resolve(); }
    var cached = readJSON(cacheKey(session.user.id));
    var guest = readJSON(GUEST_KEY);
    var hadGuest = Object.keys(guest).length > 0;
    state = cached;                       // paint fast, then reconcile with the account
    return sb.from('progress').select('data').eq('user_id', session.user.id).maybeSingle().then(function (r) {
      var cloud = (r && r.data && r.data.data) || {};
      if (r && r.error) { console.error('progress load failed:', r.error.message); return; }
      var merged = mergeProgress(cloud, cached, guest);
      state = merged;
      writeJSON(cacheKey(session.user.id), merged);
      if (hadGuest) { try { localStorage.removeItem(GUEST_KEY); } catch (e) { } }
      if (JSON.stringify(merged) !== JSON.stringify(cloud)) return pushProgress();
    });
  }

  /* ---------- auth ---------- */
  function userName() {
    if (!session) return '';
    var u = session.user || {};
    var meta = u.user_metadata || {};
    return (meta.full_name || meta.name || (u.email || '').split('@')[0] || '').trim();
  }
  function firstName() { return userName().split(/\s+/)[0] || ''; }

  function init() {
    state = readJSON(GUEST_KEY);
    if (!CFG.url || !CFG.anonKey || !window.supabase) {
      authReady = true;
      console.warn('ROADMAP: no backend configured, progress stays in this browser.');
      return;
    }
    try {
      sb = window.supabase.createClient(CFG.url, CFG.anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    } catch (e) { console.error('ROADMAP: could not start the account client', e); authReady = true; return; }

    sb.auth.getSession().then(function (r) {
      session = (r && r.data && r.data.session) || null;
      return loadProgress();
    }).then(function () {
      authReady = true;
      announce();
    }).catch(function (e) { console.error('ROADMAP: account start failed', e); authReady = true; });

    sb.auth.onAuthStateChange(function (evt, s) {
      var had = !!session;
      session = s || null;
      if (!!session === had) { return; }
      setTimeout(function () {
        loadProgress().then(announce);
      }, 0);
    });
  }

  function announce() {
    for (var i = 0; i < listeners.length; i++) { try { listeners[i](); } catch (e) { } }
    try { render(); } catch (e) { }
  }

  function signUp(email, password, name) {
    return sb.auth.signUp({
      email: email, password: password,
      options: { data: { full_name: name } }
    }).then(function (r) {
      if (r.error) throw r.error;
      return r.data;
    });
  }
  function signIn(email, password) {
    return sb.auth.signInWithPassword({ email: email, password: password }).then(function (r) {
      if (r.error) throw r.error;
      return r.data;
    });
  }
  function signOut() {
    return sb.auth.signOut().then(function () {
      session = null;
      state = readJSON(GUEST_KEY);
      announce();
    });
  }

  function friendly(e) {
    var m = (e && (e.message || e.error_description || e.msg)) || '';
    if (/invalid login credentials/i.test(m)) return L('That email and password do not match an account.', 'البريد أو كلمة السر مش مطابقين لحساب.');
    if (/already registered|already exists/i.test(m)) return L('That email already has an account. Sign in instead.', 'البريد ده عليه حساب بالفعل. ادخل بيه.');
    if (/password should be at least/i.test(m)) return L('Use a longer password (at least 8 characters).', 'خلي كلمة السر 8 حروف على الأقل.');
    if (/invalid email/i.test(m)) return L('That does not look like a valid email address.', 'ده مش بريد إلكتروني صحيح.');
    if (/rate limit|too many/i.test(m)) return L('Too many attempts just now. Wait a minute and try again.', 'محاولات كتير في وقت قصير. استنى دقيقة وجرب تاني.');
    if (/fetch|network|Failed to fetch/i.test(m)) return L('Could not reach the account server. Check your connection.', 'مش قادر أوصل لسيرفر الحسابات. اتأكد من النت.');
    return m || L('Something went wrong. Try again.', 'حصلت مشكلة. جرب تاني.');
  }

  /* ---------- header button ---------- */
  var baseHeader = header;
  header = function () {
    var h = baseHeader();
    var label = session ? (firstName() || L('Account', 'حسابك')) : L('Sign in', 'دخول');
    var btn = '<a class="accountbtn' + (session ? ' is-user' : '') + '" href="/account" title="' +
      esc(session ? userName() : L('Sign in or create an account', 'ادخل أو اعمل حساب')) + '">' + esc(label) + '</a>';
    return h.replace('</nav>', btn + '</nav>');
  };

  /* ---------- progress panel copy: where progress is saved ---------- */
  var baseProgressPanel = progressPanel;
  progressPanel = function (r) {
    var html = baseProgressPanel(r);
    var foot = session
      ? '<span>' + L('Saved to your account', 'محفوظ في حسابك') + (firstName() ? ' · ' + esc(firstName()) : '') + '</span><a class="linkish" href="/account">' + L('Your account', 'حسابك') + '</a>'
      : '<span>' + L('Not saved yet — it lives in this browser only', 'مش محفوظ — في المتصفح ده بس') + '</span><a class="linkish" href="/account">' + L('Sign in to keep it', 'ادخل عشان يتحفظ') + '</a>';
    return html.replace(/<div class="pp-foot">[\s\S]*?<\/div>/, '<div class="pp-foot">' + foot + '</div>');
  };

  /* ---------- the account page ---------- */
  function shell(inner) {
    return header() + '<main class="detail"><a class="back" href="/">← ' + L('All roadmaps', 'كل المسارات') + '</a>' + inner + '</main>' + footer();
  }

  function accountPage() {
    document.title = L('Your account · ROADMAP', 'حسابك · رود ماب');
    if (!sb) {
      document.getElementById('app').innerHTML = shell('<div class="auth-wrap"><div class="auth-card"><div class="eyebrow">' + L('ACCOUNT', 'الحساب') + '</div><h2>' +
        L('Accounts are not switched on yet.', 'الحسابات لسه متشغلتش.') + '</h2><p class="note">' +
        L('Progress is still kept in this browser. Try again in a little while.', 'التقدم لسه محفوظ في المتصفح ده. جرب تاني بعد شوية.') + '</p></div></div>');
      return;
    }
    if (session) return accountHome();
    return authForms();
  }

  function accountHome() {
    var name = userName() || L('there', 'يا صديقي');
    var html = '<div class="auth-wrap"><div class="auth-card"><div class="who"><div class="who-main"><div class="avatar">' +
      esc((name[0] || 'R').toUpperCase()) + '</div><div><b>' + esc(name) + '</b><small>' + esc(session.user.email || '') + '</small></div></div>' +
      '<button class="filter" id="signOut">' + L('Sign out', 'خروج') + '</button></div>' +
      '<p class="note" style="margin-top:16px">' + L('Your progress is saved to this account, so it follows you to any device and your certificate belongs to you.', 'تقدمك محفوظ في الحساب ده، فبيمشي معاك على أي جهاز وشهادتك بقت باسمك.') + '</p>' +
      '<div id="myCerts"><p class="note">' + L('Loading your certificates…', 'بجيب شهاداتك…') + '</p></div></div></div>';
    document.getElementById('app').innerHTML = shell(html);
    var out = document.getElementById('signOut');
    if (out) out.onclick = function () { out.disabled = true; out.textContent = L('Signing out…', 'بخرج…'); signOut(); };
    if (window.RMCert && window.RMCert.listMine) window.RMCert.listMine(document.getElementById('myCerts'));
  }

  function authForms() {
    var next = nextUrl();
    var html = '<div class="auth-wrap"><div class="auth-card">' +
      '<div class="eyebrow">' + L('YOUR ACCOUNT', 'حسابك') + '</div>' +
      '<h2 id="authTitle">' + L('Sign in to keep your progress.', 'ادخل عشان تقدمك يتحفظ.') + '</h2>' +
      '<p class="note" id="authNote">' + L('An account keeps your milestones on every device and puts your name on the certificate you earn.', 'الحساب بيخلي مراحلك محفوظة على كل جهاز، وبيحط اسمك على الشهادة اللي تاخدها.') + '</p>' +
      '<div class="auth-tabs"><button id="tabIn" class="on">' + L('Sign in', 'دخول') + '</button><button id="tabUp">' + L('Create account', 'حساب جديد') + '</button></div>' +
      '<form id="authForm" autocomplete="on">' +
      '<label class="field" id="nameField" hidden><span>' + L('Your name (goes on the certificate)', 'اسمك (هيتكتب على الشهادة)') + '</span><input id="authName" type="text" maxlength="60" autocomplete="name" placeholder="' + L('Mohamed Ahmed', 'محمد أحمد') + '"></label>' +
      '<label class="field"><span>' + L('Email', 'البريد الإلكتروني') + '</span><input id="authEmail" type="email" required autocomplete="email" placeholder="you@example.com"></label>' +
      '<label class="field"><span>' + L('Password', 'كلمة السر') + '</span><input id="authPass" type="password" required minlength="8" autocomplete="current-password" placeholder="' + L('at least 8 characters', '8 حروف على الأقل') + '"></label>' +
      '<button class="primary" id="authSubmit" type="submit">' + L('Sign in', 'دخول') + '</button>' +
      '</form><div class="auth-msg" id="authMsg"></div></div></div>';
    document.getElementById('app').innerHTML = shell(html);

    var mode = 'in';
    var form = document.getElementById('authForm');
    var title = document.getElementById('authTitle');
    var note = document.getElementById('authNote');
    var nameField = document.getElementById('nameField');
    var submit = document.getElementById('authSubmit');
    var msg = document.getElementById('authMsg');
    var tabIn = document.getElementById('tabIn'), tabUp = document.getElementById('tabUp');

    function setMode(m) {
      mode = m;
      var up = m === 'up';
      tabIn.className = up ? '' : 'on';
      tabUp.className = up ? 'on' : '';
      nameField.hidden = !up;
      submit.textContent = up ? L('Create my account', 'اعمل حسابي') : L('Sign in', 'دخول');
      title.textContent = up ? L('Create your account.', 'اعمل حسابك.') : L('Sign in to keep your progress.', 'ادخل عشان تقدمك يتحفظ.');
      note.textContent = up
        ? L('Free, no card. Your milestones are saved to this account from now on.', 'مجاني، من غير كارت. مراحلك هتتحفظ في الحساب من دلوقتي.')
        : L('An account keeps your milestones on every device and puts your name on the certificate you earn.', 'الحساب بيخلي مراحلك محفوظة على كل جهاز، وبيحط اسمك على الشهادة اللي تاخدها.');
      msg.className = 'auth-msg';
    }
    tabIn.onclick = function () { setMode('in'); };
    tabUp.onclick = function () { setMode('up'); };

    form.onsubmit = function (e) {
      e.preventDefault();
      var email = document.getElementById('authEmail').value.trim();
      var pass = document.getElementById('authPass').value;
      var name = (document.getElementById('authName').value || '').trim();
      if (mode === 'up' && name.length < 2) {
        msg.className = 'auth-msg err show';
        msg.textContent = L('Write your name as you want it on the certificate.', 'اكتب اسمك زي ما تحبه على الشهادة.');
        return;
      }
      if (pass.length < 8) {
        msg.className = 'auth-msg err show';
        msg.textContent = L('Use at least 8 characters for the password.', 'كلمة السر 8 حروف على الأقل.');
        return;
      }
      submit.disabled = true;
      submit.textContent = L('One moment…', 'لحظة…');
      var p = mode === 'up' ? signUp(email, pass, name) : signIn(email, pass);
      p.then(function () {
        if (!sb.auth.getSession) return;
        return sb.auth.getSession().then(function (r) {
          var s = r && r.data && r.data.session;
          if (!s) throw new Error(L('Check your email to confirm the account, then sign in.', 'اتأكد من بريدك لتأكيد الحساب وبعدين ادخل.'));
        });
      }).then(function () {
        msg.className = 'auth-msg ok show';
        msg.textContent = L('You are in. Taking you back…', 'دخلت. برجعك…');
        setTimeout(function () { location.href = next || '/'; }, 500);
      }).catch(function (err) {
        submit.disabled = false;
        submit.textContent = mode === 'up' ? L('Create my account', 'اعمل حسابي') : L('Sign in', 'دخول');
        msg.className = 'auth-msg err show';
        msg.textContent = friendly(err);
      });
    };
  }

  function nextUrl() {
    var m = location.search.match(/[?&]next=([^&]+)/);
    if (!m) return '';
    var v = decodeURIComponent(m[1]);
    return v.charAt(0) === '/' ? v : '';
  }

  /* ---------- routing: /account ---------- */
  var baseRender = render;
  render = function () {
    var p = (location.pathname.replace(/^\/ar(?=\/|$)/, '').replace(/\/$/, '') || '/');
    if (p === '/account') { accountPage(); return; }
    baseRender();
  };

  window.RMCloud = {
    client: function () { return sb; },
    session: function () { return session; },
    user: function () { return session ? session.user : null; },
    name: userName,
    ready: function () { return authReady; },
    accountUrl: function (next) { return '/account' + (next ? '?next=' + encodeURIComponent(next) : ''); },
    onReady: function (fn) { listeners.push(fn); if (authReady) { try { fn(); } catch (e) { } } },
    esc: esc,
    L: L,
    isArabic: AR
  };

  init();
})();
