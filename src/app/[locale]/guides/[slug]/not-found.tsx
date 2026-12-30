import { Link } from '@/i18n/navigation';

export default function GuideNotFound() {
  return (
    <div className="bg-[#FAF9F6] px-4 py-20 text-center text-[#111111]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">Tivela</p>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">Dossier introuvable</h1>
      <p className="mt-3 text-sm text-[#5C5852]">Ce guide n’existe pas ou n’est plus publié.</p>
      <Link href="/guides" className="mt-8 inline-flex border border-[#111111] px-5 py-3 text-sm font-semibold">
        Retour aux guides
      </Link>
    </div>
  );
}
