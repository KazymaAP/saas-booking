// служебное/scripts/shoot-gallery.cjs — визуальный обход сайта: скриншоты страниц всех типов
// и самодостаточная HTML-галерея для просмотра.
//
// Запуск (из корня проекта, там где node_modules):
//   node служебное/scripts/shoot-gallery.cjs            # десктоп 1440 + телефон 390
//   node служебное/scripts/shoot-gallery.cjs 1440        # только одна ширина
//
// Результат: служебное/out/gallery/  (папка в .gitignore)
//   index.html      — галерея, открывается двойным щелчком
//   manifest.json   — что снято, коды ответов, заголовки
//   <ширина>/*.png  — полные страницы
//
// Почему снимаем прод, а не localhost: страницы с данными (витрины, раздел копий)
// на локальной машине требуют рабочей базы и переменных, а прод всегда в актуальном виде.

const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const CHROME = 'C:/Users/rrrme/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = process.env.GALLERY_BASE || 'https://www.zapishisya.ru';
const OUT = path.join('служебное', 'out', 'gallery');

const WIDTHS = process.argv[2]
  ? [{ key: 'w' + process.argv[2], width: Number(process.argv[2]), height: 900, label: 'ширина ' + process.argv[2] }]
  : [
      { key: 'desktop', width: 1440, height: 900, label: 'Десктоп 1440' },
      { key: 'mobile', width: 390, height: 844, label: 'Телефон 390' },
    ];

// group — раздел галереи, click — текст, по которому надо щёлкнуть перед съёмкой.
const PAGES = [
  { group: 'Лендинг и правовые документы', name: 'home', url: '/', label: 'Главная страница' },
  { group: 'Лендинг и правовые документы', name: 'oferta', url: '/oferta', label: 'Оферта' },
  { group: 'Лендинг и правовые документы', name: 'privacy', url: '/privacy', label: 'Политика конфиденциальности' },
  { group: 'Лендинг и правовые документы', name: 'dogovor', url: '/dogovor-porucheniya', label: 'Договор поручения' },

  { group: 'Витрины клиентов', name: 'sf-detailing', url: '/d/vippro', label: 'Витрина: детейлинг (vippro)' },
  { group: 'Витрины клиентов', name: 'sf-beauty', url: '/d/siyanie', label: 'Витрина: салон (siyanie)' },
  { group: 'Витрины клиентов', name: 'sf-wash', url: '/d/begemot', label: 'Витрина: автомойка (begemot)' },
  { group: 'Витрины клиентов', name: 'sf-branch', url: '/d/bumerang-lipetsk', label: 'Витрина: филиал (bumerang-lipetsk)' },

  { group: 'Запись и клиентский кабинет', name: 'booking-sheet', url: '/d/vippro', label: 'Шторка записи', click: 'Записаться' },
  { group: 'Запись и клиентский кабинет', name: 'my-login', url: '/d/vippro/my/login', label: 'Вход клиента' },
  { group: 'Запись и клиентский кабинет', name: 'data-request', url: '/data-request', label: 'Запрос на удаление данных' },

  { group: 'Вход и кабинеты', name: 'cabinet-login', url: '/d/vippro/admin/login', label: 'Вход в кабинет владельца' },
  { group: 'Вход и кабинеты', name: 'partner', url: '/partner', label: 'Партнёрам' },
  { group: 'Вход и кабинеты', name: 'admin-login', url: '/admin/login', label: 'Вход супер-админа' },
  { group: 'Вход и кабинеты', name: 'auth', url: '/auth', label: 'Единый вход (/auth)' },

  { group: 'Служебные разделы', name: 'copy-hub', url: '/test/ful/sts', label: 'Раздел копий' },
  { group: 'Служебные разделы', name: 'gera', url: '/GERA', label: 'База лидов (GERA)' },
  { group: 'Служебные разделы', name: 'not-found', url: '/nesushchestvuyushchaya-stranica', label: 'Страница 404' },
  { group: 'Служебные разделы', name: 'blocked', url: '/blocked', label: 'Заглушка «заблокировано»' },
];

// Баннер cookie перекрывает низ каждого снимка — прячем.
const HIDE_COOKIE = () => {
  document.querySelectorAll('[class*="cookie" i], [id*="cookie" i]').forEach((el) => {
    const box = el.getBoundingClientRect();
    if (box.bottom > window.innerHeight - 220) el.style.display = 'none';
  });
};

// Ленивые картинки не грузятся, пока до них не доскроллили: проходим страницу целиком.
const PRELOAD = async () => {
  const step = Math.round(window.innerHeight * 0.8);
  for (let y = 0; y < document.body.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 70));
  }
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 250));
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME });
  const manifest = [];

  for (const w of WIDTHS) {
    const dir = path.join(OUT, w.key);
    fs.mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();

    for (const p of PAGES) {
      const file = `${p.name}.png`;
      let status = 0;
      let title = '';
      let note = '';
      try {
        const resp = await page.goto(BASE + p.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        status = resp ? resp.status() : 0;
        await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => null);
        await page.waitForTimeout(400);
        await page.evaluate(HIDE_COOKIE);

        if (p.click) {
          const target = page.getByText(p.click, { exact: false }).first();
          const visible = await target.isVisible().catch(() => false);
          if (visible) {
            await target.click({ timeout: 5000 }).catch(() => null);
            await page.waitForTimeout(900);
            await page.evaluate(HIDE_COOKIE);
          } else {
            note = `не нашёл «${p.click}» на странице`;
          }
        }

        await page.evaluate(PRELOAD);
        title = (await page.title()).trim();
        await page.screenshot({ path: path.join(dir, file), fullPage: true });
      } catch (e) {
        note = String(e.message || e).slice(0, 200);
      }
      manifest.push({ ...p, width: w.width, widthKey: w.key, file: `${w.key}/${file}`, status, title, note });
      console.log(`${w.key} ${p.name}: ${status}${note ? ' — ' + note : ''}`);
    }
    await ctx.close();
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  fs.writeFileSync(path.join(OUT, 'index.html'), renderGallery(manifest, WIDTHS), 'utf8');
  console.log(`\nГотово: ${path.join(OUT, 'index.html')}`);
})();

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderGallery(items, widths) {
  const groups = [...new Set(items.map((i) => i.group))];
  const sections = groups
    .map((g) => {
      const cards = widths
        .map((w) => {
          const rows = items.filter((i) => i.group === g && i.widthKey === w.key);
          if (!rows.length) return '';
          const inner = rows
            .map((r) => {
              const bad = r.status >= 400 || r.status === 0;
              const badge = r.status === 0 ? 'нет ответа' : String(r.status);
              return `<figure class="card">
  <a href="${esc(r.file)}" target="_blank" rel="noreferrer"><img src="${esc(r.file)}" alt="${esc(r.label)}" loading="lazy"></a>
  <figcaption>
    <div class="row"><b>${esc(r.label)}</b><span class="badge ${bad ? 'bad' : 'ok'}">${esc(badge)}</span></div>
    <code>${esc(r.url)}</code>
    <div class="meta">${esc(r.title || '—')}${r.note ? ' · ' + esc(r.note) : ''}</div>
  </figcaption>
</figure>`;
            })
            .join('\n');
          return `<h3 class="width">${esc(w.label)}</h3>\n<div class="grid">\n${inner}\n</div>`;
        })
        .join('\n');
      return `<section><h2>${esc(g)}</h2>\n${cards}\n</section>`;
    })
    .join('\n');

  const nav = groups.map((g) => `<a href="#${encodeURIComponent(g)}">${esc(g)}</a>`).join('');

  return `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Страницы проекта — визуальный обход</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px 28px 64px; background: #14161a; color: #e6e8eb;
         font: 15px/1.5 "Segoe UI", system-ui, sans-serif; }
  h1 { font-size: 26px; margin: 0 0 6px; }
  .lead { color: #9aa3ad; margin: 0 0 20px; max-width: 900px; }
  nav { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 28px; }
  nav a { color: #cfd4da; text-decoration: none; border: 1px solid #2b3037; border-radius: 999px;
          padding: 5px 12px; font-size: 13px; background: #1b1f24; }
  nav a:hover { border-color: #4a5a6a; color: #fff; }
  section { margin: 0 0 40px; scroll-margin-top: 16px; }
  h2 { font-size: 19px; margin: 0 0 4px; padding-bottom: 8px; border-bottom: 1px solid #262b32; }
  h3.width { font-size: 13px; text-transform: uppercase; letter-spacing: .08em; color: #8b949e;
             margin: 18px 0 10px; font-weight: 600; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 18px; }
  .card { margin: 0; background: #1a1e23; border: 1px solid #262b32; border-radius: 12px; overflow: hidden; }
  .card img { display: block; width: 100%; height: 420px; object-fit: cover; object-position: top center;
              background: #0f1114; }
  .card a { display: block; }
  figcaption { padding: 10px 12px 12px; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .badge { font-size: 11px; padding: 2px 8px; border-radius: 999px; font-variant-numeric: tabular-nums; }
  .badge.ok { background: #14361f; color: #6fd08c; }
  .badge.bad { background: #3a1a1a; color: #f08a8a; }
  code { display: block; color: #7f8b99; font-size: 12px; margin-top: 3px; }
  .meta { color: #6f7883; font-size: 12px; margin-top: 4px; overflow: hidden; text-overflow: ellipsis;
          white-space: nowrap; }
  footer { color: #6f7883; font-size: 12px; border-top: 1px solid #262b32; padding-top: 14px; }
</style></head>
<body>
<h1>Страницы проекта «Запишись»</h1>
<p class="lead">Снято с живого сайта ${esc(BASE)} ${new Date().toLocaleString('ru-RU')}. Клик по картинке открывает
полную страницу в новой вкладке. Всего снимков: ${items.length}.</p>
<nav>${nav}</nav>
${sections}
<footer>Скрипт: служебное/scripts/shoot-gallery.cjs · полные PNG лежат рядом с этим файлом в папках desktop/ и mobile/</footer>
</body></html>`;
}
