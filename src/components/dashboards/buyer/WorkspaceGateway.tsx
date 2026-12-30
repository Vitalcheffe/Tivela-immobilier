'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Link, useRouter } from '@/i18n/navigation';
import { TivelaLogo } from '@/components/brand/TivelaLogo';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { buyerCopy } from './copy';
import { workspaceHomeForRole } from './model';

function readKnownRole(queryRole: string | null): string | null {
  if (queryRole && workspaceHomeForRole(queryRole)) return queryRole;
  if (typeof window === 'undefined') return null;
  const stored = window.localStorage.getItem('tivela-auth-role') ?? window.localStorage.getItem('tivela-role');
  return stored && workspaceHomeForRole(stored) ? stored : null;
}

export function WorkspaceGateway({ locale }: { locale: string }) {
  const copy = buyerCopy(locale);
  const router = useRouter();
  const params = useSearchParams();
  const [ready, setReady] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const role = readKnownRole(params.get('role'));
    const home = workspaceHomeForRole(role);
    if (home) {
      setRedirecting(true);
      router.replace(home);
      return;
    }
    setReady(true);
  }, [params, router]);

  if (!ready || redirecting) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#FAF9F6] text-sm text-[#736E66]">
        {copy.redirecting}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111111]">
      <header className="border-b border-[#E7E3DC] bg-white">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-4 py-4 md:px-8">
          <Link href="/" className="flex items-center gap-2" aria-label={copy.brand}>
            <TivelaLogo variant="mark" size="sm" theme="light" />
            <span className="text-sm font-semibold tracking-[0.18em]">{copy.brand}</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-full border border-[#E7E3DC] px-3 py-1.5 text-xs font-medium">
              {copy.login}
            </Link>
            <Link href="/signup" className="rounded-full bg-[#111111] px-3 py-1.5 text-xs font-semibold text-white">
              {copy.gatewayAccount}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-4 py-12 md:px-8 md:py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.gatewayEyebrow}</p>
        <MixedHeading
          as="h1"
          before={copy.gatewayBefore}
          accent={locale === 'en' ? `${copy.gatewayAccent}?` : locale === 'ar' ? `${copy.gatewayAccent}؟` : copy.gatewayAccent}
          after={locale === 'fr' ? '?' : undefined}
          className="mt-3 text-4xl leading-[1.05] md:text-6xl"
          accentClassName="text-[#111111]"
        />
        <p className="mt-4 max-w-2xl text-base leading-8 text-[#736E66]">{copy.gatewayLead}</p>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {copy.personas.map((persona) => (
            <article key={persona.id} className="overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-white">
              <div className="relative h-40">
                <Image src={persona.photo} alt={persona.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
              </div>
              <div className="p-5">
                <h2 className="text-xl font-semibold">{persona.title}</h2>
                <p className="mt-2 text-sm leading-7 text-[#736E66]">{persona.body}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={persona.href} className="rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white">
                    {copy.gatewayOpen}
                  </Link>
                  <Link
                    href={`/signup?role=${persona.signupRole}`}
                    className="rounded-full border border-[#E7E3DC] px-4 py-2 text-xs font-semibold"
                  >
                    {copy.gatewayAccount}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
