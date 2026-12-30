import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { AgencyWorkspace } from './AgencyWorkspace';
import { agencyCopy } from './copy';

export function AgencyLanding({ locale }: { locale: string }) {
  const copy = agencyCopy(locale);

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <section className="border-b border-[#E7E3DC]">
        <div className="mx-auto grid max-w-site items-center gap-10 px-4 py-12 md:grid-cols-2 md:px-6 md:py-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.landingEyebrow}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-6xl">
              {copy.landingTitle} <em className="font-editorial">{copy.landingAccent}</em>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#736E66] md:text-base">{copy.landingLead}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/workspace/agence" className="rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
                {copy.landingCta}
              </Link>
              <a href="#preview" className="rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold">
                {copy.landingPreview}
              </a>
            </div>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] border border-[#E7E3DC] md:aspect-[5/6]">
            <Image
              src="/media/editorial/villa-white-pool.jpg"
              alt=""
              fill
              className="object-cover"
              sizes="(min-width: 768px) 40vw, 100vw"
              priority
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-site px-4 py-14 md:px-6">
        <h2 className="font-display text-3xl font-semibold md:text-4xl">
          {copy.corridorTitle.split(' ').slice(0, -1).join(' ')}{' '}
          <em className="font-editorial">{copy.corridorTitle.split(' ').slice(-1)}</em>
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-[#736E66]">{copy.corridorLead}</p>
        <ol className="mt-8 grid gap-4 md:grid-cols-5">
          {copy.corridor.map((item) => (
            <li key={item.step} className="rounded-[24px] border border-[#E7E3DC] bg-white p-4">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#736E66]">{item.step}</p>
              <h3 className="mt-2 text-sm font-semibold">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#736E66]">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="preview" className="scroll-mt-28 border-y border-[#E7E3DC] bg-white">
        <div className="mx-auto max-w-[92rem] px-4 py-12 md:px-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.previewEyebrow}</p>
          <h2 className="mt-2 font-display text-3xl font-semibold md:text-4xl">
            {copy.previewTitle.split(',')[0]}, <em className="font-editorial">{copy.previewTitle.split(',').slice(1).join(',').trim()}</em>
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-[#736E66]">{copy.previewLead}</p>
          <div className="mt-8 overflow-hidden rounded-[32px] border border-[#E7E3DC]">
            <AgencyWorkspace locale={locale} variant="preview" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-site px-4 py-14 md:px-6">
        <h2 className="font-display text-3xl font-semibold">{copy.faqTitle}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {copy.faq.map((item) => (
            <article key={item.q} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <h3 className="text-sm font-semibold">{item.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#736E66]">{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-[#E7E3DC]">
        <div className="mx-auto flex max-w-site flex-col gap-6 px-4 py-14 md:flex-row md:items-end md:justify-between md:px-6">
          <div>
            <h2 className="font-display text-3xl font-semibold">
              {copy.closeTitle.split(' ').slice(0, -2).join(' ')}{' '}
              <em className="font-editorial">{copy.closeTitle.split(' ').slice(-2).join(' ')}</em>
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[#736E66]">{copy.closeLead}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/signup?role=agency" className="rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
              {copy.createAccount}
            </Link>
            <Link href="/workspace/agence" className="rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold">
              {copy.openWorkspace}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
