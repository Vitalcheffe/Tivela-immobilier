'use client';

import { useEffect, useState } from 'react';
import { BrochureIngest } from './BrochureIngest';
import { BrochureReview } from './BrochureReview';
import { BulkImportDesk } from './BulkImportDesk';

export function CatalogDesk({ locale, admin = false }: { locale: string; admin?: boolean }) {
  const [review, setReview] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setReview(params.get('review') || params.get('programme'));
  }, []);

  return (
    <div>
      <BrochureIngest locale={locale} admin={admin} />
      {review ? <BrochureReview id={review} locale={locale} admin={admin} /> : null}
      {!admin ? <BulkImportDesk locale={locale} /> : null}
    </div>
  );
}
