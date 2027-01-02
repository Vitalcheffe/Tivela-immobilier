import dynamic from 'next/dynamic';
import type { ZoneMedian } from '@/lib/data';

/* ------------------------------------------------------------------ */
/* Le module décision de Tivela : ce qu'un budget achète de chaque côté */
/* de la Méditerranée, et le reçu du coût réel. Piloté par le visiteur   */
/* (curseur), jamais par le défilement.                                  */
/* ------------------------------------------------------------------ */

const BudgetAcrossMarkets = dynamic(() => import('@/components/arguments/BudgetAcrossMarkets').then((mod) => mod.BudgetAcrossMarkets));
const TrueCostReceipt = dynamic(() => import('@/components/arguments/TrueCostReceipt').then((mod) => mod.TrueCostReceipt));

export function HomeBudget({ locale, zones }: { locale: 'fr' | 'en' | 'ar'; zones: ZoneMedian[] }) {
  return (
    <section className="border-y border-[#E7E3DC] bg-[#FAF9F6]">
      <div className="mx-auto max-w-[1180px] px-4 py-14 md:px-8 md:py-24">
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-4 md:p-6">
            <BudgetAcrossMarkets locale={locale} zones={zones} />
          </div>
          <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-4 md:p-6">
            <TrueCostReceipt locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}
