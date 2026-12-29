import Link from 'next/link';

export default function NotFound() {
  return (
    <html lang="fr" dir="ltr">
      <body className="bg-white text-ink antialiased">
        <div className="min-h-screen flex items-center justify-center px-6">
          <div className="max-w-md text-center">
            <p className="text-6xl font-bold text-line mb-4">404</p>
            <p className="text-2xl font-bold">Cette adresse n&apos;existe pas — ou pas encore.</p>
            <Link href="/" className="btn-primary mt-8">Retour à l&apos;accueil</Link>
          </div>
        </div>
      </body>
    </html>
  );
}
