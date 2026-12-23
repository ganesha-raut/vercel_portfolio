'use client';

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next';

// Do not collect admin activity or sensitive query strings.
function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url, window.location.origin);
  if (url.pathname === '/lordthongs' || url.pathname.startsWith('/lordthongs/')) return null;
  url.search = '';
  url.hash = '';
  return { ...event, url: url.href };
}

export default function WebsiteAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
