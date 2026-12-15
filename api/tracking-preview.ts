type PreviewRequest = {
  url?: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
};

type PreviewResponse = {
  status: (code: number) => PreviewResponse;
  setHeader: (name: string, value: string) => void;
  send: (body: string) => void;
};

function replaceOrInsertMeta(html: string, property: string, tag: string): string {
  const pattern = new RegExp(`<meta\\s+property=["']${property.replace(':', '\\:')}["'][^>]*>`, 'i');
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function removeMeta(html: string, attribute: 'name' | 'property', value: string): string {
  const pattern = new RegExp(`<meta\\s+[^>]*${attribute}=["']${value.replace(':', '\\:')}["'][^>]*>\\s*`, 'gi');
  return html.replace(pattern, '');
}

function removeLinkByRel(html: string, rel: string): string {
  const pattern = new RegExp(`<link\\s+[^>]*rel=["']${rel}["'][^>]*>\\s*`, 'gi');
  return html.replace(pattern, '');
}

const trackingImageUrl = 'https://admin.trustyyellowcabs.in/tracking-share.jpg';

export default async function handler(req: PreviewRequest, res: PreviewResponse) {
  const requestHost = req.headers?.['x-forwarded-host'] || req.headers?.host || 'admin.trustyyellowcabs.in';
  const host = Array.isArray(requestHost) ? requestHost[0] : requestHost;
  const origin = `https://${host}`;

  try {
    // Reuse the production app shell so the browser still receives the normal
    // React tracking page while crawlers receive metadata in the first HTML.
    const shellResponse = await fetch(new URL('/index.html', origin));
    if (!shellResponse.ok) throw new Error(`App shell request failed: ${shellResponse.status}`);

    let html = await shellResponse.text();
    html = html.replace(/<title>[^<]*<\/title>/i, '<title>Booking Confirmed</title>');
    html = removeMeta(html, 'name', 'description');
    html = removeMeta(html, 'property', 'og:title');
    html = removeMeta(html, 'property', 'og:description');
    html = removeMeta(html, 'property', 'og:site_name');
    html = removeMeta(html, 'property', 'og:url');
    html = removeMeta(html, 'name', 'twitter:title');
    html = removeMeta(html, 'name', 'twitter:description');
    html = removeMeta(html, 'name', 'twitter:card');
    html = removeMeta(html, 'name', 'twitter:image');
    html = removeMeta(html, 'property', 'og:image');
    html = removeMeta(html, 'property', 'og:image:secure_url');
    html = removeMeta(html, 'property', 'og:image:url');
    html = removeMeta(html, 'property', 'og:image:type');
    html = removeMeta(html, 'property', 'og:image:width');
    html = removeMeta(html, 'property', 'og:image:height');
    html = removeMeta(html, 'name', 'application-name');
    html = removeMeta(html, 'name', 'apple-mobile-web-app-title');
    html = removeLinkByRel(html, 'manifest');
    html = removeLinkByRel(html, 'icon');
    html = removeLinkByRel(html, 'apple-touch-icon');
    html = replaceOrInsertMeta(html, 'og:image', `<meta property="og:image" content="${trackingImageUrl}" />`);
    html = replaceOrInsertMeta(html, 'og:image:secure_url', `<meta property="og:image:secure_url" content="${trackingImageUrl}" />`);
    html = replaceOrInsertMeta(html, 'og:image:type', '<meta property="og:image:type" content="image/jpeg" />');
    html = replaceOrInsertMeta(html, 'og:type', '<meta property="og:type" content="website" />');

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.setHeader('CDN-Cache-Control', 'no-store');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(html);
  } catch (error) {
    console.error('Tracking preview shell generation failed:', error);
    res.status(503).send('Tracking preview unavailable');
  }
}
