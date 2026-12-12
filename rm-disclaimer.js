/* ============ ROADMAP disclaimer: how the material may be used ============
   A plain statement of intent and scope, shown at /disclaimer, linked from the
   footer, and pointed at from the top of the offensive-security paths. It is a
   statement, not a legal shield, and it says so. */
(function () {
  'use strict';

  var CFG = window.RM_CONFIG || {};
  var AR = document.documentElement.lang === 'ar';
  function L(en, ar) { return AR ? ar : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var SECURITY_TRACKS = { 'ethical-hacking': 1, 'red-team-black-hat': 1 };

  var COPY = {
    en: {
      title: 'Using this material responsibly',
      eyebrow: 'DISCLAIMER',
      lead: 'ROADMAP publishes free learning paths, including two on offensive security. This page says plainly what those paths are for, what they are not for, and where our responsibility ends.',
      blocks: [
        { h: 'What this site is', p: 'A free collection of learning paths: links to courses other people made, notes on what to practise, and tasks you do on your own machine. We do not run the courses we link to and we do not teach a live class.' },
        { h: 'What the security paths are for', p: 'Understanding how attacks work, so you can build and defend systems that survive them. That is the whole purpose. Every technique in those paths is meant for one place only: a system you own, or a system whose owner has given you written permission to test.' },
        { h: 'What we do not authorise', p: 'Nothing here is permission to touch anyone else\u2019s system. Scanning, accessing, copying, disrupting or holding to ransom a system you do not own, or have no written permission to test, is a crime in most countries and we do not encourage it, teach it for that purpose, or accept it. Reading these paths does not give you any right over any system.' },
        { h: 'The law is local, and it is yours to know', p: 'Computer-misuse law differs from country to country, and permission from one person is not permission from the owner. If you are not certain you are allowed to test something, ask the owner in writing first, or do not do it. Being unsure is not a defence, and "I was learning" is not one either.' },
        { h: 'Where our responsibility ends', p: 'We publish educational material and we are responsible for making it accurate and clearly scoped. We are not responsible for what a reader does with it, and we cannot supervise that. To the extent the law allows, ROADMAP and BPC accept no liability for any misuse of this material or for any loss caused by it.' },
        { h: 'What this page is, honestly', p: 'This is a clear statement of intent and scope, written by the people who publish the site. It is not a legal shield and it does not promise you protection from any law or any court. It tells you where we stand, so that nobody can claim they were misled about what this site is for.' },
        { h: 'Links to other people\u2019s work', p: 'Courses, videos, labs and tools we link to belong to their authors and are covered by their own terms and licences. A link is not an endorsement of everything on the other side of it, and it is not permission to use that material in ways its author forbids.' },
        { h: 'If something here looks wrong', p: 'If a task, a link or an instruction on this site asks you to do something you believe is illegal or unsafe, do not do it, and tell us so we can fix it.' }
      ],
      back: 'Back to the roadmaps',
      noticeTitle: 'Before you start this path',
      notice: 'This path teaches offensive security so you can defend systems. Every technique in it is for systems you own or have written permission to test.',
      noticeLink: 'Read the disclaimer'
    },
    ar: {
      title: 'الاستخدام المسؤول للمحتوى',
      eyebrow: 'تنبيه',
      lead: 'رود ماب بتنشر مسارات تعلّم مجانية، منها مسارين في الأمن الهجومي. الصفحة دي بتقول بصراحة المسارات دي ليه، ومش ليه، وفين مسؤوليتنا بتخلص.',
      blocks: [
        { h: 'الموقع ده إيه', p: 'مجموعة مسارات تعلّم مجانية: لينكات لكورسات عملها ناس تانية، وملاحظات عن اللي تتدرب عليه، ومهام بتنفذها على جهازك. إحنا مش بنقدّم الكورسات اللي بننشر لينكاتها، ومش بنعمل محاضرات مباشرة.' },
        { h: 'مسارات الأمن ليه', p: 'عشان تفهم الهجوم بيشتغل إزاي، فتقدر تبني أنظمة وتحميها منه. ده الغرض الوحيد. كل تقنية في المسارات دي معمولة لمكان واحد بس: نظام بتملكه، أو صاحبه إدّاك إذن مكتوب تختبره.' },
        { h: 'اللي إحنا مش بنسمح بيه', p: 'مفيش هنا أي إذن تلمس نظام حد تاني. إنك تفحص أو تدخل أو تنسخ أو تعطّل أو تطلب فدية من نظام مش بتاعك، أو مفيش إذن مكتوب باختباره، ده جريمة في معظم البلاد، وإحنا مش بنشجعه ولا بنعلّمه للغرض ده ولا بنقبله. قرايتك للمسارات دي مش بتديك أي حق على أي نظام.' },
        { h: 'القانون محلي، ومعرفته مسؤوليتك', p: 'قوانين جرائم الكمبيوتر بتختلف من بلد لبلد، وإذن من شخص واحد مش إذن من المالك. لو مش متأكد إنك مسموحلك تختبر حاجة، اطلب من المالك إذن مكتوب الأول، أو متنفذهاش. الشك مش دفاع، و"كنت بتعلم" مش دفاع كمان.' },
        { h: 'مسؤوليتنا بتخلص فين', p: 'إحنا بننشر محتوى تعليمي، ومسؤوليتنا إنه يكون دقيق وحدوده واضحة. إحنا مش مسؤولين عن اللي القارئ بيعمله بيه، ومش بنقدر نراقب ده. وبالقدر اللي القانون بيسمح بيه، رود ماب وBPC مش مسؤولين عن أي إساءة استخدام للمحتوى ده أو أي خسارة ناتجة عنه.' },
        { h: 'الصفحة دي إيه، بصراحة', p: 'دي صياغة واضحة لنية وحدود النشر، كتبها اللي بينشروا الموقع. هي مش درع قانوني ومش بتوعدك بحماية من أي قانون أو أي محكمة. هي بتقول موقفنا، عشان محدش يقول إنه اتضلل في الغرض من الموقع.' },
        { h: 'لينكات شغل ناس تانية', p: 'الكورسات والفيديوهات والمعامل والأدوات اللي بننشر لينكاتها ملك لأصحابها وخاضعة لشروطهم وتراخيصهم. اللينك مش تأييد لكل حاجة على الناحية التانية، ومش إذن تستخدم المحتوى ده بطرق صاحبه مانعها.' },
        { h: 'لو حاجة هنا باينة غلط', p: 'لو مهمة أو لينك أو تعليمات على الموقع ده بتطلب منك حاجة تفتكر إنها غير قانونية أو غير آمنة، متنفذهاش، وقولنا عشان نصلحها.' }
      ],
      back: 'رجوع للمسارات',
      noticeTitle: 'قبل ما تبدأ المسار ده',
      notice: 'المسار ده بيعلّم الأمن الهجومي عشان تحمي الأنظمة. كل تقنية فيه مخصصة لنظام بتملكه أو عندك إذن مكتوب باختباره.',
      noticeLink: 'اقرأ التنبيه'
    }
  };

  function copy() { return AR ? COPY.ar : COPY.en; }

  function disclaimerPage() {
    var c = copy();
    document.title = L('Using this material responsibly · ROADMAP', 'الاستخدام المسؤول للمحتوى · رود ماب');
    var body = c.blocks.map(function (b, i) {
      return '<section class="disc-sec"><div class="eyebrow">' + String(i + 1).padStart(2, '0') + '</div><h2>' + esc(b.h) + '</h2><p>' + esc(b.p) + '</p></section>';
    }).join('');
    document.getElementById('app').innerHTML = header() +
      '<main class="detail"><a class="back" href="/">' + (AR ? '→ ' : '← ') + esc(c.back) + '</a>' +
      '<div class="disc-head"><div class="eyebrow">' + esc(c.eyebrow) + '</div><h1>' + esc(c.title) + '</h1><p class="lead">' + esc(c.lead) + '</p></div>' +
      '<div class="disc-body">' + body + '</div></main>' + footer();
  }

  /* the footer carries the link, in both languages */
  var baseFooter = footer;
  footer = function () {
    var html = baseFooter();
    var link = '<a class="disc-link" href="/disclaimer">' + L('Disclaimer', 'تنبيه الاستخدام') + '</a>';
    if (html.indexOf('class="disc-link"') > -1) return html;
    return html.replace('</footer>', link + '</footer>');
  };

  /* a short notice at the top of the offensive-security paths */
  var baseDetail = detail;
  detail = function (id) {
    baseDetail(id);
    if (!SECURITY_TRACKS[id]) return;
    var main = document.querySelector('main.detail');
    var head = main && main.querySelector('.detail-head');
    if (!main || !head || main.querySelector('.disc-notice')) return;
    var c = copy();
    var n = document.createElement('div');
    n.className = 'disc-notice';
    n.innerHTML = '<div><b>' + esc(c.noticeTitle) + '</b><span>' + esc(c.notice) + '</span></div>' +
      '<a href="/disclaimer">' + esc(c.noticeLink) + ' ↗</a>';
    head.insertAdjacentElement('afterend', n);
  };

  var baseRender = render;
  render = function () {
    var p = location.pathname.replace(/^\/ar(?=\/|$)/, '').replace(/\/$/, '') || '/';
    if (p === '/disclaimer') { disclaimerPage(); return; }
    baseRender();
  };

  window.RMDisclaimer = { page: disclaimerPage, tracks: SECURITY_TRACKS };
})();
