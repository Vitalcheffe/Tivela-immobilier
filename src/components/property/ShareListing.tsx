'use client';

import { useState } from 'react';

export function ShareListing({ title, locale }: { title: string; locale: 'fr' | 'en' | 'ar' }) {
  const [copied, setCopied] = useState(false);
  const label = locale === 'en' ? 'Share' : locale === 'ar' ? 'مشاركة' : 'Partager';
  const done = locale === 'en' ? 'Link copied' : locale === 'ar' ? 'تم نسخ الرابط' : 'Lien copié';

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }

  return (
    <button type="button" onClick={() => void share()} className="min-h-11 text-sm underline underline-offset-4">
      {copied ? done : label}
    </button>
  );
}
