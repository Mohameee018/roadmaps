/* ============ ROADMAP: about and FAQ ============
   Two plain pages in both languages. Every answer here describes what the site
   actually does, including the parts that are not flattering. */
(function () {
  'use strict';

  var AR = document.documentElement.lang === 'ar';
  function L(en, ar) { return AR ? ar : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var ABOUT = {
    en: {
      eyebrow: 'ABOUT',
      title: 'A map, not a pile of videos.',
      lead: 'ROADMAP is a free collection of learning paths for computer-science careers, built around what you can actually do at the end of each one.',
      blocks: [
        { h: 'What the site is', p: 'Twenty-one paths, from backend and mobile to cloud, data, security and games. Each one is a road of milestones in a fixed order, and each milestone asks for something you build or prove rather than something you watch. Underneath them sit 160 milestones and 480 tasks.' },
        { h: 'Why it exists', p: 'Most advice for people starting out is a list of courses. A list is not a plan: it does not say what comes first, what to skip, or what finished looks like. Each path here answers those three questions, and it points at material that is free and real — mostly courses by people who already publish them, chosen one by one, in the order that works.' },
        { h: 'Who stands behind it', p: 'BPC Core, a technology company that builds software products. This site is one of the things it publishes: the paths are maintained by the same people, and they are the site\u2019s own work rather than a collection of other people\u2019s pages. The courses we link to belong to their authors, and we say so on every path.' },
        { h: 'How to use it properly', p: 'Pick one path. Read the destination line at the top — that is the job the path is aimed at. Start at milestone one and do the tasks in order; they are short and they are the point. When you finish, the portfolio projects at the end are what you show people, and the certificate records that you finished. One path done beats five paths started.' },
        { h: 'What it costs', p: 'Nothing. There is no paid tier, no card, no advertising, and no upsell. Some optional third-party exams that paths mention do cost money, and those belong to the companies that run them, not to us.' },
        { h: 'How it is kept honest', p: 'A path is only useful if it is right. Tracks are reviewed, links are checked, and mistakes get fixed when someone reports them. If a task, a link or an instruction on this site looks wrong or unsafe, say so — that is how the site gets better.' }
      ]
    },
    ar: {
      eyebrow: 'عن الموقع',
      title: 'خريطة، مش كومة فيديوهات.',
      lead: 'رود ماب مجموعة مسارات تعلّم مجانية لوظايف علوم الحاسب، مبنيّة على اللي تقدر تعمله فعلًا في آخر كل مسار.',
      blocks: [
        { h: 'الموقع إيه', p: 'واحد وعشرين مسار، من الباك إند والموبايل للسحابة والبيانات والأمن والألعاب. كل مسار طريق من مراحل بترتيب ثابت، وكل مرحلة بتطلب منك حاجة تتبنيها أو تثبتها، مش حاجة تتفرج عليها. تحتهم 160 مرحلة و480 مهمة.' },
        { h: 'ليه موجود', p: 'معظم النصايح للي بيبدأ هو ليستة كورسات. الليستة مش خطة: مش بتقول تبدأ بإيه، وتعدّي إيه، والجاهز شكله إيه. كل مسار هنا بيجاوب التلات أسئلة دول، وبيوجّهك لمحتوى مجاني وحقيقي — أكتره كورسات لناس بتنشرها فعلًا، مختارة واحدة واحدة وبالترتيب اللي بيشتغل.' },
        { h: 'مين واقف وراه', p: 'BPC Core، شركة تقنية بتبني منتجات سوفتوير. الموقع ده واحد من اللي بتنشره: المسارات بيتابعها نفس الناس، وهي شغل الموقع نفسه مش تجميع صفحات ناس تانية. الكورسات اللي بننشر لينكاتها ملك أصحابها، وبنقول ده في كل مسار.' },
        { h: 'إزاي تستخدمه صح', p: 'اختار مسار واحد. اقرأ سطر الوجهة في الأول — ده الوظيفة اللي المسار مستهدفها. ابدأ من المرحلة الأولى واعمل المهام بالترتيب؛ هي قصيرة وهي المقصد. لما تخلص، مشاريع البورتفوليو في الآخر هي اللي توريها للناس، والشهادة بتسجّل إنك خلّصت. مسار واحد مخلّص أحسن من خمسة مبدوءين.' },
        { h: 'بكام', p: 'ببلاش. مفيش نسخة مدفوعة، ولا كارت، ولا إعلانات، ولا بيع زيادة. فيه امتحانات اختيارية من جهات تانية المسارات بتذكرها وبتكلّف فلوس، ودي بتاعة الشركات اللي بتعملها مش بتاعتنا.' },
        { h: 'إزاي بيفضل دقيق', p: 'المسار مفيد بس لو صح. المسارات بتراجع، واللينكات بتتفحص، والأخطاء بتتصلح لما حد يبلّغ عنها. لو مهمة أو لينك أو تعليمات هنا باينة غلط أو مش آمنة، قول — كده الموقع بيتحسن.' }
      ]
    }
  };

  var FAQ = {
    en: {
      eyebrow: 'FAQ',
      title: 'Questions people actually ask.',
      lead: 'Short answers, including the awkward ones.',
      items: [
        { q: 'Is it free, and will it stay free?', a: 'Yes, and yes. There is no paid tier and no plan to add one. Some paths mention optional certificates from companies like Oracle, Cisco or CompTIA; those exams are paid and belong to those companies, not to us. You can finish every path here without paying anyone.' },
        { q: 'Do I need an account?', a: 'Not to read. You can browse every path and tick tasks without signing in. What an account gets you is that your progress stops living in one browser: it is saved to you, so it follows you to another device, and it is what lets you claim the certificate in your name. Without an account, ticks stay in that browser and are lost if you clear it.' },
        { q: 'How does progress work, and does it follow me between devices?', a: 'Every task you tick is saved to your account as you go. Sign in on a phone and you see the same ticks you left on a laptop. If you ticked things before creating the account, those ticks are merged into it the first time you sign in.' },
        { q: 'What is the certificate, and is it recognised?', a: 'It is this site\u2019s own certificate of completion for one path. It is issued once, to one account, when every milestone\u2019s tasks in that path are ticked. It carries your name, the path, the date and an ID with a QR code. It is not an Oracle, CompTIA or Microsoft certification, and it is not recognised by employers as one. What it honestly proves is that you completed this site\u2019s path.' },
        { q: 'What does the verification page actually prove?', a: 'That a certificate with that ID exists in our records, who it was issued to, for which path and date, and which evidence they attached to each milestone. It proves the person finished this site\u2019s path and handed in that work. It does not prove the work is good, that they can do the job, or anything beyond this path.' },
        { q: 'How is the evidence checked?', a: 'Each milestone needs one piece of evidence: a link to the work, or a written note if the work is private and cannot be linked. Links are checked when the certificate is issued and a link that no longer exists does not count. Notes are stored with the certificate and shown on its verification page. The signature on the credential covers the evidence list, so it cannot be changed after issue.' },
        { q: 'Why can\u2019t I mark a milestone done straight away?', a: 'Because clicking is not finishing. A milestone counts only after every task is ticked, one evidence item exists, and at least 20 minutes have passed since you first opened it. You can still read ahead as far as you like; reading ahead just does not count as done.' },
        { q: 'How long does a track take?', a: 'Each path shows its own estimate at the top, from a few months to over a year, and those estimates assume steady part-time study, not full-time. Your pace depends on how much you already know and how much you build. The estimates are honest about the size of the field, not promises.' },
        { q: 'I already know part of this. Can I skip?', a: 'Yes — nothing is locked. You can mark a milestone done without doing its tasks. But a skip does not count towards the certificate: the milestone shows as not done, and the certificate only unlocks when the tasks in every milestone are actually ticked. If you genuinely know a milestone, doing its tasks should be quick.' },
        { q: 'Are the courses and links yours?', a: 'No. Most of the courses, videos and labs are made by other people — Elzero, Oracle, Cisco and others — and we link to them in the order that works. They belong to their authors and follow their terms. If a link dies or changes, report it and it gets replaced.' },
        { q: 'How do I report a mistake in a track?', a: 'Say which path and which milestone, and what is wrong — a dead link, a wrong step, an unclear task. Reports are read and the tracks get fixed. A path that has been checked by someone following it is worth more than one that has not.' },
        { q: 'Who do I contact?', a: 'The site is run by BPC Core, and the BPC Core link sits in the footer of every page. The quickest route is the same channel where the site reached you, or through that footer link.' }
      ]
    },
    ar: {
      eyebrow: 'أسئلة شائعة',
      title: 'أسئلة الناس بتسألها فعلًا.',
      lead: 'إجابات قصيرة، وفيها الأسئلة المحرجة كمان.',
      items: [
        { q: 'الموقع ببلاش، وهيفضل ببلاش؟', a: 'أيوه، وأيوه. مفيش نسخة مدفوعة ومفيش خطة نضيف واحدة. بعض المسارات بتذكر شهادات اختيارية من شركات زي Oracle وCisco وCompTIA؛ الامتحانات دي بفلوس وبتاعة الشركات دي مش بتاعتنا. تقدر تخلّص كل مسار هنا من غير ما تدفع لحد.' },
        { q: 'محتاج حساب؟', a: 'مش لازم عشان تقرا. تقدر تتصفح كل مسار وتعلّم المهام من غير ما تدخل. الحساب بيعمل حاجة واحدة: تقدّمك بيبطّل يعيش في متصفح واحد — بيتحفظ عليك، فبيمشي معاك على جهاز تاني، وهو اللي بيخليك تستلم الشهادة باسمك. من غير حساب، التعلّم بيفضل في المتصفح ده وبيضيع لو مسحته.' },
        { q: 'التقدّم بيشتغل إزاي، وبيمشي معايا بين الأجهزة؟', a: 'كل مهمة بتعلّمها بتتحفظ في حسابك على طول. ادخل من الموبايل هتلاقي نفس اللي علّمته على اللابتوب. ولو علّمت حاجات قبل ما تعمل الحساب، بيتضمّوا للحساب أول مرة تدخل.' },
        { q: 'الشهادة إيه، ومعترف بيها؟', a: 'دي شهادة إتمام من الموقع ده لمسار واحد. بتطلع مرة واحدة، لحساب واحد، لما كل مهام المراحل في المسار تتعلّم. بتحمل اسمك والمسار والتاريخ ورقم معاه QR. هي مش شهادة Oracle ولا CompTIA ولا Microsoft، ومش معترف بيها عند أصحاب العمل كده. اللي بتثبته بصراحة إنك خلّصت مسار الموقع ده.' },
        { q: 'صفحة التحقق بتثبت إيه بالظبط؟', a: 'إن شهادة بالرقم ده موجودة في سجلاتنا، وباسم مين، ولأي مسار وتاريخ إيه. بتثبت إن الشخص خلّص مسار الموقع. مش بتثبت إنه شاطر في الشغل، ومش بتقول حاجة عن مهارات برّه المسار.' },
        { q: 'المسار بياخد وقت قد إيه؟', a: 'كل مسار بيحط تقديره في الأول، من كام شهر لأكتر من سنة، والتقديرات دي على أساس دراسة منتظمة جانب الشغل مش دوام كامل. سرعتك بتعتمد على اللي تعرفه أصلًا وعلى اللي بتبنيه. التقديرات صادقة في حجم المجال، مش وعود.' },
        { q: 'أنا عارف جزء منه. أقدر أعدّي؟', a: 'أيوه — مفيش حاجة مقفولة. تقدر تعلّم مرحلة إنها خلصت من غير ما تعمل مهامها. بس التخطي مش بيتحسب في الشهادة: المرحلة بتظهر إنها مش منجزة، والشهادة بتتفتح بس لما مهام كل مرحلة تتعلّم فعلًا. لو انت عارف المرحلة بجد، مهامها هتاخد منك وقت قصير.' },
        { q: 'الكورسات واللينكات بتاعتكم؟', a: 'لأ. معظم الكورسات والفيديوهات والمعامل معمولة بناس تانية — الزيرو وOracle وCisco وغيرهم — وإحنا بننشر لينكاتها بالترتيب اللي بيشتغل. هي ملك أصحابها وخاضعة لشروطهم. لو لينك مات أو اتغيّر، بلّغ عنه وبيتبدّل.' },
        { q: 'أبلّغ عن غلطة في مسار إزاي؟', a: 'قول المسار والمرحلة، وإيه الغلط — لينك ميّت، خطوة غلط، مهمة مش واضحة. البلاغات بتتقري والمسارات بتتصلح. مسار اتفحص بواحد مشي فيه بيسوى أكتر من مسار محدش مشي فيه.' },
        { q: 'أتواصل مع مين؟', a: 'الموقع بيتشغّل بواسطة BPC Core، ولينك BPC Core موجود في فوتر كل صفحة. أسرع طريق هو نفس القناة اللي وصلك منها الموقع، أو اللينك اللي في الفوتر.' }
      ]
    }
  };

  function aboutPage() {
    var c = AR ? ABOUT.ar : ABOUT.en;
    document.title = L('About ROADMAP', 'عن رود ماب');
    var body = c.blocks.map(function (b, i) {
      return '<section class="disc-sec"><div class="eyebrow">' + String(i + 1).padStart(2, '0') + '</div><h2>' + esc(b.h) + '</h2><p>' + esc(b.p) + '</p></section>';
    }).join('');
    document.getElementById('app').innerHTML = header() +
      '<main class="detail"><a class="back" href="/">' + (AR ? '→ ' : '← ') + L('All roadmaps', 'كل المسارات') + '</a>' +
      '<div class="disc-head"><div class="eyebrow">' + esc(c.eyebrow) + '</div><h1>' + esc(c.title) + '</h1><p class="lead">' + esc(c.lead) + '</p></div>' +
      '<div class="disc-body">' + body + '</div>' +
      '<div class="about-cta"><a class="primary" href="/#paths">' + L('Explore the roadmaps ↗', 'استكشف المسارات ↗') + '</a></div>' +
      '</main>' + footer();
  }

  function faqPage() {
    var c = AR ? FAQ.ar : FAQ.en;
    document.title = L('FAQ · ROADMAP', 'أسئلة شائعة · رود ماب');
    var items = c.items.map(function (it, i) {
      return '<details class="faq-item"' + (i === 0 ? ' open' : '') + '><summary><span>' + esc(it.q) + '</span><i>+</i></summary><p>' + esc(it.a) + '</p></details>';
    }).join('');
    document.getElementById('app').innerHTML = header() +
      '<main class="detail"><a class="back" href="/">' + (AR ? '→ ' : '← ') + L('All roadmaps', 'كل المسارات') + '</a>' +
      '<div class="disc-head"><div class="eyebrow">' + esc(c.eyebrow) + '</div><h1>' + esc(c.title) + '</h1><p class="lead">' + esc(c.lead) + '</p></div>' +
      '<div class="faq-body">' + items + '</div></main>' + footer();
  }

  /* footer links, added next to the disclaimer link */
  var baseFooter = footer;
  footer = function () {
    var html = baseFooter();
    if (html.indexOf('class="foot-page-link"') > -1) return html;
    var links = '<span class="foot-pages"><a class="foot-page-link" href="/about">' + L('About', 'عن الموقع') + '</a>' +
      '<a class="foot-page-link" href="/faq">' + L('FAQ', 'أسئلة شائعة') + '</a></span>';
    return html.replace('</footer>', links + '</footer>');
  };

  var baseRender = render;
  render = function () {
    var p = location.pathname.replace(/^\/ar(?=\/|$)/, '').replace(/\/$/, '') || '/';
    if (p === '/about') { aboutPage(); return; }
    if (p === '/faq') { faqPage(); return; }
    baseRender();
  };

  window.RMPages = { about: aboutPage, faq: faqPage };
})();
