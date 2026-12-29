import { Link } from '@/i18n/navigation';

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <span className="pill-mint">Rôles</span>
      <h1 className="mt-4 font-display text-4xl font-semibold">Créer un <em className="font-editorial text-cobalt">accès</em></h1>
      <p className="mt-3 text-sm leading-6 text-muted">Choisissez un rôle pour explorer la démonstration. Aucun compte réel n’est créé.</p>
      <div className="mt-8 grid gap-3">
        {[
          ['seller', 'Vendeur'],
          ['buyer', 'Acheteur'],
          ['agent', 'Agent indépendant'],
          ['agency', 'Agence']
        ].map(([role, label]) => (
          <Link key={role} href={`/workspace?role=${role}`} className="rounded-[24px] bg-white px-4 py-4 text-sm font-medium shadow-card hover:shadow-lift">
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
