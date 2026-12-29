import Link from 'next/link';

export default function NotFound() {
  return (
    <html lang="fr" dir="ltr">
      <body className="bg-obsidian text-alabaster antialiased">
        <div className="min-h-screen flex items-center justify-center px-6 grain relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/library/facade-05.jpg" alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-obsidian/70" />
          </div>
          <div className="max-w-md text-center relative">
            <svg width="52" height="52" viewBox="0 0 64 64" className="mx-auto mb-8" aria-hidden="true">
              <rect width="64" height="64" rx="7" className="fill-charcoal" />
              <rect x="14" y="15" width="36" height="2.5" className="fill-brass" />
              <rect x="30.75" y="15" width="2.5" height="30" className="fill-brass" />
              <rect x="26" y="49" width="12" height="2.5" className="fill-brass-deep" opacity="0.55" />
            </svg>
            <p className="font-display text-6xl text-limestone/25 mb-4">404</p>
            <p className="font-display text-2xl leading-snug">
              Cette adresse n&apos;existe pas — ou pas encore.
            </p>
            <p className="mt-3 text-[13.5px] text-slate leading-relaxed">
              L&apos;off-market Tivela se partage uniquement sur rendez-vous.
            </p>
            <Link href="/" className="btn-primary mt-8">
              Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
