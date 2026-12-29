import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPreviewDemo, getProperty } from '@/lib/data';
import { PreviewExperience } from './PreviewExperience';

export const dynamic = 'force-dynamic';

/** Page « Cheval de Troie » — expérience privée sur mesure pour un promoteur prospect.
 *  Accès via /preview/[slug]?token=XXXX — jamais indexée (X-Robots-Tag). */
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Expérience privée — Tivela Studio IA',
    robots: { index: false, follow: false, nocache: true }
  };
}

export default async function PreviewPage({
  params,
  searchParams
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { slug } = await params;
  const { token } = await searchParams;

  const demo = await getPreviewDemo(slug);
  if (!demo) notFound();

  // Token obligatoire et strict (en démo : valeurs du seed ; en prod : générées par /admin)
  if (!token || token !== demo.token) {
    return <InvalidToken />;
  }

  const property = await getProperty(demo.property_slug);
  if (!property) notFound();

  return <PreviewExperience demo={demo} property={property} />;
}

function InvalidToken() {
  return (
    <div className="min-h-screen bg-obsidian flex items-center justify-center px-6 grain relative overflow-hidden">
      <div className="absolute inset-0 opacity-15">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/library/interior-02.jpg" alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-obsidian/75" />
      </div>
      <div className="max-w-md text-center relative">
        <svg width="52" height="52" viewBox="0 0 64 64" className="mx-auto mb-8" aria-hidden="true">
          <rect width="64" height="64" rx="7" className="fill-charcoal" />
          <rect x="14" y="15" width="36" height="2.5" className="fill-brass/60" />
          <rect x="30.75" y="15" width="2.5" height="30" className="fill-brass/60" />
          <rect x="26" y="49" width="12" height="2.5" className="fill-brass-deep/50" opacity="0.55" />
        </svg>
        <p className="font-display text-5xl text-limestone/30 mb-4">403</p>
        <p className="text-alabaster/85 text-lg leading-relaxed">
          Lien de démonstration invalide ou expiré.
        </p>
        <p className="mt-3 text-slate text-[13px]">
          Contactez l&apos;équipe Tivela Studio pour un lien à jour.
        </p>
      </div>
    </div>
  );
}
