// build.js - generates the static site: one real HTML file per page with its own
// title, description, canonical, Open Graph, Twitter card and JSON-LD in the served HTML.
const fs = require('fs');
const path = require('path');

const BASE = 'https://roadmaps-bpc-core.vercel.app';
const ROOT = __dirname;
const OUT = path.join(ROOT, 'public');

let sharp = null;
try { sharp = require('sharp'); } catch (e) { sharp = null; }

async function build() {

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'roadmaps.json'), 'utf8'));
const profile = JSON.parse(fs.readFileSync(path.join(ROOT, 'profile.json'), 'utf8'));
let arData = null;
try { arData = JSON.parse(fs.readFileSync(path.join(ROOT, 'roadmaps.ar.json'), 'utf8')); } catch (e) { arData = null; }
const arById = {};
if (arData) for (const p of arData) arById[p.id] = p;
const shell = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}
function jsonld(obj) {
  return '<script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, '\\u003c') + '</script>';
}
function page(opts) {
  const { title, description, canonical, ogImage, ogType, ld, robots, lang, altUrl, note } = opts;
  let html = shell;
  if (lang === 'ar') {
    html = html.replace('<html lang="en">', '<html lang="ar" dir="rtl">');
    html = html.replace('<script src="/app.js">', '<script>window.__RM_LANG="ar";</script><script src="/app.js">');
    if (note) html = html.replace('<body>', '<body><div class="ar-note">' + esc(note) + '</div>');
  }
  // drop the generic social tags from the shell so each page carries exactly one set
  html = html.replace(/<meta property="og:[^>]*>\s*/g, '')
             .replace(/<meta name="twitter:[^>]*>\s*/g, '')
             .replace(/<link rel="canonical"[^>]*>\s*/g, '');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '<title>' + esc(title) + '</title>');
  html = html.replace(/<meta name="description"[^>]*>/i, '<meta name="description" content="' + esc(description) + '">');
  const extra = [
    '<link rel="canonical" href="' + canonical + '">',
    altUrl ? '<link rel="alternate" hreflang="' + (lang === 'ar' ? 'en' : 'ar') + '" href="' + altUrl + '">' : '',
    altUrl ? '<link rel="alternate" hreflang="' + (lang === 'ar' ? 'ar' : 'en') + '" href="' + canonical + '">' : '',
    altUrl ? '<link rel="alternate" hreflang="x-default" href="' + (lang === 'ar' ? altUrl : canonical) + '">' : '',
    robots ? '<meta name="robots" content="' + robots + '">' : '',
    '<meta property="og:site_name" content="ROADMAP">',
    '<meta property="og:type" content="' + (ogType || 'website') + '">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(description) + '">',
    '<meta property="og:url" content="' + canonical + '">',
    '<meta property="og:image" content="' + ogImage + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + esc(title) + '">',
    '<meta name="twitter:description" content="' + esc(description) + '">',
    '<meta name="twitter:image" content="' + ogImage + '">',
    (ld || []).map(jsonld).join('')
  ].filter(Boolean).join('\n');
  html = html.replace(/<\/head>/i, extra + '\n</head>');
  return html;
}
function write(rel, html) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
  return rel;
}
function copy(rel) {
  const from = path.join(ROOT, rel);
  const to = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

// clean output
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// static assets
['app.js', 'styles.css', 'rm.css', 'rm-config.js', 'rm-cloud.js', 'rm-cert.js', 'rm-disclaimer.js', 'rm-credential.js', 'rm-pages.js',
 'roadmaps.json', 'roadmaps.ar.json', 'profile.json', 'profile.ar.json', 'og.png'].forEach(copy);
for (const f of fs.readdirSync(path.join(ROOT, 'covers'))) copy(path.join('covers', f));
if (fs.existsSync(path.join(ROOT, 'og'))) for (const f of fs.readdirSync(path.join(ROOT, 'og'))) copy(path.join('og', f));

const urls = [{ loc: BASE + '/', pri: '1.0', freq: 'weekly' }];

// home
const homeTitle = 'ROADMAP - free learning paths for computer science careers in Egypt';
const homeDesc = 'Twenty-one free learning paths: backend, mobile, DevOps, cloud, AI, data, offensive and defensive security, design, QA, networking, embedded, games and SAP. Real resources, milestone tasks, and the projects that make a portfolio.';
const org = {
  '@context': 'https://schema.org', '@type': 'Organization', name: 'ROADMAP', url: BASE,
  logo: BASE + '/og.png', description: homeDesc, areaServed: 'EG'
};
const itemList = {
  '@context': 'https://schema.org', '@type': 'ItemList', name: 'Learning paths',
  numberOfItems: data.length,
  itemListElement: data.map((p, i) => ({
    '@type': 'ListItem', position: i + 1, name: p.title, url: BASE + '/roadmap/' + p.id
  }))
};
write('index.html', page({
  title: homeTitle, description: homeDesc, canonical: BASE + '/', ogImage: BASE + '/og.png',
  ld: [org, itemList], altUrl: arData ? BASE + '/ar' : null
}));

// one real file per roadmap
for (const p of data) {
  const url = BASE + '/roadmap/' + p.id;
  const title = p.title + ' - free roadmap, milestones and projects | ROADMAP';
  const desc = (p.description + ' ' + p.stops.length + ' milestones, free resources only, and ' +
    (p.projects ? p.projects.length : 0) + ' portfolio projects. Built for students in Egypt.').slice(0, 300);
  const course = {
    '@context': 'https://schema.org', '@type': 'Course',
    name: p.title, description: p.description, url: url,
    provider: { '@type': 'Organization', name: 'ROADMAP', url: BASE },
    educationalLevel: p.level,
    teaches: p.stops.filter(s => s.skill).map(s => s.skill).slice(0, 12),
    hasCourseInstance: {
      '@type': 'CourseInstance', courseMode: 'online',
      courseWorkload: p.duration, name: p.title + ' learning path'
    },
    isAccessibleForFree: true,
    inLanguage: 'en'
  };
  const crumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Learning paths', item: BASE + '/#paths' },
      { '@type': 'ListItem', position: 3, name: p.title, item: url }
    ]
  };
  const share = sharp ? BASE + '/og/' + p.id + '.png' : BASE + '/og.png';
  write(path.join('roadmap', p.id, 'index.html'), page({
    title, description: desc, canonical: url, ogImage: share, ogType: 'article',
    ld: [course, crumbs]
  }));
  urls.push({ loc: url, pri: '0.9', freq: 'monthly' });

  if (arData && arById[p.id]) {
    const a = arById[p.id];
    const arUrl = BASE + '/ar/roadmap/' + a.id;
    const done = a.stops.filter(s => s.translated === true).length;
    const arDesc = (a.description + ' ' + a.stops.length + ' مرحلة، مصادر مجانية، و' +
      (a.projects ? a.projects.length : 0) + ' مشروع للبورتفوليو. لطلبة مصر.').slice(0, 300);
    write(path.join('ar', 'roadmap', a.id, 'index.html'), page({
      lang: 'ar',
      title: a.title + ' - خريطة تعلّم مجانية، مراحل ومشاريع | ROADMAP',
      description: arDesc, canonical: arUrl, ogImage: share, ogType: 'article',
      altUrl: url,
      note: done < a.stops.length
        ? 'المراحل في المسار ده لسه بالإنجليزي (' + done + ' من ' + a.stops.length + ' متترجمة) - بنترجم مسار ورا مسار.'
        : '',
      ld: [{ ...course, name: a.title, description: a.description, url: arUrl, inLanguage: 'ar' },
           { ...crumbs, itemListElement: [
             { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: BASE + '/ar' },
             { '@type': 'ListItem', position: 2, name: 'المسارات', item: BASE + '/ar#paths' },
             { '@type': 'ListItem', position: 3, name: a.title, item: arUrl }] }]
    }));
    urls.push({ loc: arUrl, pri: '0.9', freq: 'monthly' });
  }
}

// Arabic home
if (arData) {
  const arHomeTitle = 'رود ماب - مسارات تعلّم مجانية لعلوم الحاسب ووظائفها في مصر';
  const arHomeDesc = 'واحد وعشرين مسار تعلّم مجاني: Backend وموبايل وDevOps والسحابة والذكاء الاصطناعي والبيانات والأمن الهجومي والدفاعي والتصميم وضمان الجودة والشبكات والأنظمة المدمجة والألعاب وSAP. مصادر حقيقية ومهام لكل مرحلة ومشاريع تبني بورتفوليو.';
  write(path.join('ar', 'index.html'), page({
    lang: 'ar', title: arHomeTitle, description: arHomeDesc,
    canonical: BASE + '/ar', ogImage: BASE + '/og.png', altUrl: BASE + '/',
    ld: [{
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'مسارات التعلّم',
      numberOfItems: arData.length,
      itemListElement: arData.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: BASE + '/ar/roadmap/' + p.id }))
    }]
  }));
  urls.push({ loc: BASE + '/ar', pri: '1.0', freq: 'weekly' });
  write(path.join('ar', 'profile', 'index.html'), page({
    lang: 'ar', title: 'ابنِ بروفايلك وقدّم على أول وظيفة - ROADMAP',
    description: 'الطريق من مسار خلصته لأول وظيفة: إيه اللي يدخل البروفايل، نماذج حقيقية، المشاريع اللي تخلصها، وإزاي تقدّم.',
    canonical: BASE + '/ar/profile', ogImage: BASE + '/og.png', altUrl: BASE + '/profile',
    note: ''
  }));
  urls.push({ loc: BASE + '/ar/profile', pri: '0.8', freq: 'monthly' });
}

// profile page
const profUrl = BASE + '/profile';
write(path.join('profile', 'index.html'), page({
  title: 'Build your profile and apply for your first job - ROADMAP',
  description: 'The map from finished path to first job: what goes in a profile, eight real profiles from Egypt to copy the shape of, the projects to finish, and how to apply.',
  canonical: profUrl, ogImage: BASE + '/og.png',
  ld: [{
    '@context': 'https://schema.org', '@type': 'HowTo',
    name: 'Build a professional profile and apply for your first tech job',
    description: profile.intro,
    step: (profile.parts || []).map((x, i) => ({ '@type': 'HowToStep', position: i + 1, name: x.h, text: x.p }))
  }]
}));
urls.push({ loc: profUrl, pri: '0.8', freq: 'monthly' });

// account, certificate sheet and verification: real files, filled in by app.js.
// These are per-visitor pages, so they are kept out of the index and the sitemap.
write(path.join('account', 'index.html'), page({
  title: 'Your account - ROADMAP',
  description: 'Sign in to keep your milestones on every device and to claim the certificate you earned.',
  canonical: BASE + '/account', ogImage: BASE + '/og.png', robots: 'noindex, follow'
}));
write(path.join('verify', 'index.html'), page({
  title: 'Verify a ROADMAP certificate',
  description: 'Check that a ROADMAP completion certificate is real, and who it belongs to.',
  canonical: BASE + '/verify', ogImage: BASE + '/og.png', robots: 'noindex, nofollow'
}));
write(path.join('certificate', 'index.html'), page({
  title: 'Your ROADMAP certificate',
  description: 'Your ROADMAP completion certificate, ready to download as a PDF.',
  canonical: BASE + '/certificate', ogImage: BASE + '/og.png', robots: 'noindex, nofollow'
}));

// the same three pages in Arabic: an Arabic reader must never land on an English sheet
write(path.join('ar', 'account', 'index.html'), page({
  lang: 'ar',
  title: 'حسابك - رود ماب',
  description: 'ادخل عشان تحفظ مراحلك على كل الأجهزة وتستلم الشهادة اللي استحقيتها.',
  canonical: BASE + '/ar/account', ogImage: BASE + '/og.png', robots: 'noindex, follow', altUrl: BASE + '/account'
}));
write(path.join('ar', 'verify', 'index.html'), page({
  lang: 'ar',
  title: 'التحقق من شهادة - رود ماب',
  description: 'اتأكد إن شهادة إتمام من رود ماب حقيقية، واعرف صاحبها والمراحل اللي خلّصها.',
  canonical: BASE + '/ar/verify', ogImage: BASE + '/og.png', robots: 'noindex, nofollow', altUrl: BASE + '/verify'
}));
write(path.join('ar', 'certificate', 'index.html'), page({
  lang: 'ar',
  title: 'شهادتك - رود ماب',
  description: 'شهادة إتمام مسارك في رود ماب، جاهزة تتنزّل PDF.',
  canonical: BASE + '/ar/certificate', ogImage: BASE + '/og.png', robots: 'noindex, nofollow', altUrl: BASE + '/certificate'
}));

// disclaimer: a real page of its own, in both languages
write(path.join('disclaimer', 'index.html'), page({
  title: 'Using this material responsibly - ROADMAP',
  description: 'What the ROADMAP security paths are for, what they are not for, and where our responsibility ends.',
  canonical: BASE + '/disclaimer', ogImage: BASE + '/og.png', altUrl: BASE + '/ar/disclaimer'
}));
write(path.join('ar', 'disclaimer', 'index.html'), page({
  lang: 'ar',
  title: 'الاستخدام المسؤول للمحتوى - رود ماب',
  description: 'مسارات الأمن في رود ماب ليه، ومش ليه، وفين مسؤوليتنا بتخلص.',
  canonical: BASE + '/ar/disclaimer', ogImage: BASE + '/og.png', altUrl: BASE + '/disclaimer'
}));

// about and FAQ
write(path.join('about', 'index.html'), page({
  title: 'About ROADMAP - free learning paths, built as a map',
  description: 'What ROADMAP is, who stands behind it, why it exists, and how to use a path properly.',
  canonical: BASE + '/about', ogImage: BASE + '/og.png', altUrl: BASE + '/ar/about'
}));
write(path.join('ar', 'about', 'index.html'), page({
  lang: 'ar', title: 'عن رود ماب - مسارات تعلّم مجانية كخريطة',
  description: 'رود ماب إيه، ومين واقف وراه، وليه موجود، وإزاي تستخدم المسار صح.',
  canonical: BASE + '/ar/about', ogImage: BASE + '/og.png', altUrl: BASE + '/about'
}));
write(path.join('faq', 'index.html'), page({
  title: 'ROADMAP FAQ - free, accounts, progress, certificates',
  description: 'Is it free, do you need an account, how progress and certificates work, and what the verification page proves.',
  canonical: BASE + '/faq', ogImage: BASE + '/og.png', altUrl: BASE + '/ar/faq'
}));
write(path.join('ar', 'faq', 'index.html'), page({
  lang: 'ar', title: 'أسئلة شائعة - رود ماب',
  description: 'ببلاش؟ محتاج حساب؟ التقدّم والشهادة بيشتغلوا إزاي، وصفحة التحقق بتثبت إيه.',
  canonical: BASE + '/ar/faq', ogImage: BASE + '/og.png', altUrl: BASE + '/faq'
}));

// 404
write('404.html', page({
  title: 'Page not found - ROADMAP',
  description: 'That page does not exist. Start from the learning paths instead.',
  canonical: BASE + '/', ogImage: BASE + '/og.png', robots: 'noindex'
}));

// share cards: one 1200x630 PNG per path, drawn from its cover
if (sharp) {
  fs.mkdirSync(path.join(OUT, 'og'), { recursive: true });
  for (const p of data) {
    const svg = fs.readFileSync(path.join(ROOT, p.cover));
    const card = await sharp(svg, { density: 144 })
      .resize(1080, 486, { fit: 'contain', background: '#f2f2ee' }).png().toBuffer();
    await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#f2f2ee' } })
      .composite([{ input: card, top: 72, left: 60 }])
      .png({ compressionLevel: 9 }).toFile(path.join(OUT, 'og', p.id + '.png'));
  }
  console.log('share cards', data.length);
}

// sitemap + robots
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => '  <url><loc>' + u.loc + '</loc><lastmod>' + today + '</lastmod><changefreq>' + u.freq + '</changefreq><priority>' + u.pri + '</priority></url>').join('\n') +
  '\n</urlset>\n');
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + BASE + '/sitemap.xml\n');

console.log('built', urls.length, 'urls;', data.length, 'roadmap pages');
}

build().catch(e => { console.error(e); process.exit(1); });
// deploy note: share cards and page HTML are generated at build time on Vercel
