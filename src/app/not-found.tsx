import Link from 'next/link';
import '../styles/globals.css';

export const metadata = {
  title: '404 — Page introuvable · Tivela Immobilier'
};

export default function NotFound() {
  return (
    <html lang="fr" dir="ltr">
      <body className="bg-[#FAF9F6] text-[#111111] antialiased">
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="max-w-md text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">Tivela</p>
            <p className="mt-4 font-display text-6xl tracking-tight">404</p>
            <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight md:text-3xl">
              Cette adresse n&apos;existe pas — ou pas encore.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">
              Casablanca ↔ Dubaï — le chemin existe, pas cette page.
            </p>
            <Link
              href="/"
              className="mt-8 inline-flex border border-[#111111] bg-[#111111] px-5 py-3 text-sm font-semibold text-[#FAF9F6]"
            >
              Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
