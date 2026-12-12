// Video sitemap (https://developers.google.com/search/docs/crawling-indexing/sitemaps/video-sitemaps): one entry per
// watch page in each language, so Google can show these pages in video results. Listed in sitemap-index.xml through
// customSitemaps in astro.config.mjs.
import type { APIRoute } from 'astro';
import { VIDEOS, meta, title, cleanDesc } from '../data/videos';
import { CAT } from '../data/categories';
import { tr, href } from '../i18n/ui';
import { SITE } from '../config';
import type { Lang } from '../data/categories';

const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const clip = (s: string, n: number) => ([...s].length <= n ? s : [...s].slice(0, n - 1).join('') + '…');

export const GET: APIRoute = () => {
  const entries = (['bn', 'en'] as Lang[]).flatMap((lang) =>
    VIDEOS.map((v) => {
      const m = meta(v.id);
      const name = title(v, lang);
      const topic = CAT[v.cat][lang];
      // Same text as the page: the YouTube description on Bangla pages, the written summary on English ones.
      const desc = (lang === 'bn' && cleanDesc(m?.desc ?? '')) || tr(lang).watchMeta(name, topic);
      return [
        '<url>',
        `<loc>${x(new URL(href(lang, `watch/${v.id}`), SITE.url).href)}</loc>`,
        '<video:video>',
        `<video:thumbnail_loc>https://i.ytimg.com/vi/${v.id}/hqdefault.jpg</video:thumbnail_loc>`,
        `<video:title>${x(clip(name, 100))}</video:title>`,
        `<video:description>${x(clip(desc, 2048))}</video:description>`,
        `<video:player_loc>https://www.youtube.com/embed/${v.id}</video:player_loc>`,
        m?.secs ? `<video:duration>${m.secs}</video:duration>` : '',
        m?.date ? `<video:publication_date>${m.date}T00:00:00+06:00</video:publication_date>` : '',
        '<video:family_friendly>yes</video:family_friendly>',
        '</video:video>',
        '</url>',
      ].filter(Boolean).join('');
    }),
  );
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${entries.join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
