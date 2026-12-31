'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { ImmersiveProgramme } from './ImmersiveProgramme';
import { immersiveCopy, localizedTitle } from './copy';
import { sanitizeBrandAccent } from './tours';
import type { ImmersiveLocale, ImmersivePublicPayload } from './types';

export function MiniSite({ locale, slug }: { locale: ImmersiveLocale; slug: string }) {
  const t = immersiveCopy(locale);
  const [data, setData] = useState<ImmersivePublicPayload | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    void fetch(`/api/offplan-immersive/${slug}`, { cache: 'no-store' }).then(async (res) => {
      if (!res.ok) {
        setMissing(true);
        return;
      }
      setData((await res.json()) as ImmersivePublicPayload);
    });
  }, [slug]);

  if (missing) {
    return (
      <main className="mx-auto max-w-[880px] px-4 py-20">
        <p className="text-sm text-[#5C5852]">{t.noPlans}</p>
        <Link href="/programmes" className="mt-4 inline-block text-sm font-semibold">
          {locale === 'en' ? 'Programmes' : locale === 'ar' ? 'المشاريع' : 'Programmes'}
        </Link>
      </main>
    );
  }
  if (!data) return <main className="min-h-[50vh] bg-[#FAF9F6]" />;
  if (!data.project.minisite_enabled) {
    return (
      <main className="mx-auto max-w-[880px] px-4 py-20">
        <p>{locale === 'en' ? 'This mini-site is not published.' : locale === 'ar' ? 'هذا الموقع المصغر غير منشور.' : 'Ce mini-site n’est pas publié.'}</p>
      </main>
    );
  }

  const accent = sanitizeBrandAccent(data.project.brand_accent);
  const title = localizedTitle(locale, data.project);
  const headline =
    locale === 'ar'
      ? data.project.minisite_headline_ar
      : locale === 'en'
        ? data.project.minisite_headline_en
        : data.project.minisite_headline_fr;

  return (
    <main className="bg-[#FAF9F6] pb-20">
      <header className="border-b border-[#E7E3DC] bg-white">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-4 py-4 md:px-8">
          <div className="flex items-center gap-3">
            {data.project.brand_logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={data.project.brand_logo_url} alt="" className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <span className="grid h-10 w-10 place-items-center rounded-full text-sm font-semibold text-white" style={{ background: accent }}>
                {(data.project.developer_name || 'T').slice(0, 1)}
              </span>
            )}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{data.project.developer_name || 'Tivela'}</p>
              <p className="font-semibold">{title}</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-full border border-[#E7E3DC] px-3 py-1.5 text-sm font-semibold"
            onClick={() => {
              const url = window.location.href;
              if (navigator.share) void navigator.share({ title, url });
              else void navigator.clipboard.writeText(url);
            }}
          >
            {t.share}
          </button>
        </div>
      </header>
      <section className="relative min-h-[48vh] overflow-hidden bg-[#111111]">
        {data.project.cover_src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.project.cover_src} alt={title} className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/75 to-transparent" />
        <div className="relative mx-auto flex min-h-[48vh] max-w-[1180px] flex-col justify-end px-4 pb-10 md:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
            {data.project.city}
            {data.project.zone ? ` · ${data.project.zone}` : ''}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold tracking-tight text-white md:text-6xl">{headline || title}</h1>
        </div>
      </section>
      <div className="mx-auto max-w-[1180px] px-4 md:px-8">
        <ImmersiveProgramme locale={locale} slug={slug} minisite />
      </div>
    </main>
  );
}
