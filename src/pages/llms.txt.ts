// /llms.txt (llmstxt.org): a plain summary of the site for AI assistants and answer engines, built from the same data
// as the pages so it never goes out of date. Google Search ignores it; it costs nothing to serve.
import type { APIRoute } from 'astro';
import { CATEGORIES, topicPath } from '../data/categories';
import { VIDEOS, byCat, title } from '../data/videos';
import { tr, href } from '../i18n/ui';
import { SITE } from '../config';

const hh = (h: number) => String(h).padStart(2, '0');
const url = (lang: 'bn' | 'en', p = '') => new URL(href(lang, p), SITE.url).href;

export const GET: APIRoute = () => {
  const en = tr('en');
  const H = SITE.helpline;
  const topics = CATEGORIES.map((c) => `- [${c.en}](${url('en', topicPath(c.id))}): ${c.descEn} (${byCat(c.id).length} videos; Bangla page: ${url('bn', topicPath(c.id))})`);
  const videos = CATEGORIES.flatMap((c) => [`### ${c.en}`, '', ...byCat(c.id).map((v) => `- [${title(v, 'en')}](${url('en', `watch/${v.id}`)}) (Bangla title: ${v.bn})`), '']);
  const body = [
    `# ${en.siteName} (${tr('bn').siteName})`,
    '',
    `> ${en.metaDescription} A non-profit YouTube channel (${SITE.youtube}) with ${VIDEOS.length} videos in Bangla. Bangla pages are at ${SITE.url}/, English pages at ${SITE.url}/en/.`,
    '',
    'The videos explain ideas in plain language. They are general education, not medical advice, diagnosis or treatment.',
    '',
    '## If someone is in crisis',
    '',
    `- Emergency in Bangladesh: call ${SITE.emergencyNumber}.`,
    `- Kaan Pete Roi, emotional support and suicide prevention helpline: ${H.display}, daily ${hh(H.openHour)}:00 to ${hh(H.closeHour)}:00 Bangladesh time.`,
    `- Find a mental health professional: ${url('en', 'professionals')}`,
    '',
    '## Main pages',
    '',
    `- [Home](${url('en')})`,
    `- [Video library](${url('en', 'videos')}): all videos, with search`,
    `- [Find a professional](${url('en', 'professionals')}): directory of mental health professionals in Bangladesh, checked by an admin before listing`,
    `- [About](${url('en', 'about')})`,
    `- [Contact](${url('en', 'contact')}): questions can be sent anonymously`,
    '',
    '## Topics',
    '',
    ...topics,
    '',
    '## Videos',
    '',
    ...videos,
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
