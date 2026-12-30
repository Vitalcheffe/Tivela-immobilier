import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import {
  getRelatedGuides,
  locGuide,
  type Guide,
  type GuideLocale
} from '@/data/guides';
import { guideArticleCopy, guidesHubCopy } from './copy';

export function GuideArticle({ guide, locale }: { guide: Guide; locale: GuideLocale }) {
  const copy = guideArticleCopy(locale);
  const hub = guidesHubCopy(locale);
  const related = getRelatedGuides(guide);

  return (
    <article className="bg-[#FAF9F6] text-[#111111]">
      <header className="border-b border-[#E7E3DC]">
        <div className="mx-auto max-w-[860px] px-4 py-10 md:px-6 md:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">
            <Link href="/guides" className="hover:text-[#111111]">
              {copy.hub}
            </Link>
            <span className="mx-2" aria-hidden="true">
              /
            </span>
            {hub.categories[guide.categories[0]]}
          </p>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight md:text-5xl">
            {locGuide(locale, guide.title)}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-[#5C5852]">{locGuide(locale, guide.dek)}</p>
          <p className="mt-5 text-[11px] uppercase tracking-[0.16em] text-[#6B6B6B]">
            {guide.readingMinutes} {copy.reading}
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            {copy.updated} {guide.updated}
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-[1080px] px-4 md:px-6">
        <div className="relative mt-8 aspect-[16/8] overflow-hidden border border-[#E7E3DC] bg-[#E7E3DC]">
          <Image
            src={guide.image}
            alt={locGuide(locale, guide.imageAlt)}
            fill
            priority
            sizes="(max-width: 1080px) 100vw, 1080px"
            className="object-cover"
          />
        </div>
      </div>

      <div className="mx-auto max-w-[760px] px-4 py-10 md:px-6 md:py-14">
        <aside className="border border-[#E7E3DC] bg-white p-5 md:p-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.takeaways}</p>
          <ul className="mt-4 space-y-3">
            {guide.takeaways.map((item) => (
              <li key={item.fr} className="flex gap-3 text-sm leading-relaxed text-[#111111]">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#111111]" aria-hidden="true" />
                <span>{locGuide(locale, item)}</span>
              </li>
            ))}
          </ul>
        </aside>

        {guide.sections.map((section) => (
          <section key={section.id} id={section.id} className="mt-12">
            <h2 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
              {locGuide(locale, section.heading)}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.fr} className="mt-4 text-[17px] leading-[1.75] text-[#3F3C38]">
                {locGuide(locale, paragraph)}
              </p>
            ))}
            {section.bullets ? (
              <ul className="mt-5 space-y-2">
                {section.bullets.map((bullet) => (
                  <li key={bullet.fr} className="flex gap-3 text-[16px] leading-relaxed text-[#3F3C38]">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#111111]" aria-hidden="true" />
                    <span>{locGuide(locale, bullet)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {section.table ? (
              <div className="mt-6 overflow-x-auto border border-[#E7E3DC] bg-white">
                <table className="min-w-full text-start text-sm">
                  <caption className="border-b border-[#E7E3DC] px-4 py-3 text-start text-[11px] uppercase tracking-[0.14em] text-[#5C5852]">
                    {locGuide(locale, section.table.caption)}
                  </caption>
                  <thead>
                    <tr className="border-b border-[#E7E3DC] bg-[#FAF9F6]">
                      {section.table.headers.map((header) => (
                        <th key={header.fr} className="px-4 py-3 font-semibold text-[#111111]">
                          {locGuide(locale, header)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row) => (
                      <tr key={row.map((cell) => cell.fr).join('|')} className="border-b border-[#E7E3DC] last:border-b-0">
                        {row.map((cell) => (
                          <td key={cell.fr} className="px-4 py-3 align-top text-[#3F3C38]">
                            {locGuide(locale, cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>
        ))}

        <section className="mt-14">
          <h2 className="font-display text-2xl font-semibold tracking-tight">{copy.faq}</h2>
          <div className="mt-5 divide-y divide-[#E7E3DC] border border-[#E7E3DC] bg-white">
            {guide.faq.map((item) => (
              <details key={item.q.fr} className="group px-5 py-4">
                <summary className="cursor-pointer list-none font-semibold text-[#111111] marker:content-none">
                  {locGuide(locale, item.q)}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">{locGuide(locale, item.a)}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.next}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {guide.conversions.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="border border-[#E7E3DC] bg-white p-5 transition-colors hover:border-[#111111]"
              >
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#5C5852]">{locGuide(locale, card.kicker)}</p>
                <h3 className="mt-2 font-display text-xl font-semibold tracking-tight">{locGuide(locale, card.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C5852]">{locGuide(locale, card.body)}</p>
                <span className="mt-4 inline-block text-sm font-semibold underline-offset-4 hover:underline">
                  {locGuide(locale, card.cta)}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {related.length > 0 ? (
          <section className="mt-14">
            <h2 className="font-display text-2xl font-semibold tracking-tight">{copy.related}</h2>
            <ul className="mt-4 space-y-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link href={`/guides/${item.slug}`} className="text-sm font-semibold underline-offset-4 hover:underline">
                    {locGuide(locale, item.title)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="mt-12 text-sm leading-relaxed text-[#6B6B6B]">{copy.disclaimer}</p>
      </div>
    </article>
  );
}
