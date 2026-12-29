import Link from 'next/link';

export default function NotFound() {
  return (
    <html lang="fr" dir="ltr">
      <body className="bg-obsidian text-alabaster antialiased">
        <div className="min-h-screen flex items-center justify-center px-6">
          <div className="max-w-md text-center">
            <p className="font-display text-6xl text-limestone/25 mb-6">404</p>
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
