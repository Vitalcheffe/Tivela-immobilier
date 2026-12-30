import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDemoProperty, getPreviewDemo } from '@/lib/data';
import { PreviewExperience } from './PreviewExperience';

export const dynamic = 'force-dynamic';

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

  if (!token || token !== demo.token) {
    return (
      <div className="min-h-screen grid place-items-center px-6">
        <div className="max-w-md text-center">
          <p className="text-5xl font-bold text-line mb-4">403</p>
          <p className="text-lg">Lien de démonstration invalide ou expiré. · Invalid or expired preview link. · رابط العرض غير صالح أو منتهٍ.</p>
        </div>
      </div>
    );
  }

  const property = await getDemoProperty(demo.property_slug);
  if (!property) notFound();

  return <PreviewExperience demo={demo} property={property} token={token} />;
}
