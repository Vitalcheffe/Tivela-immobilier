import { Link } from '@/i18n/navigation';

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <span className="pill-lilac">Workspace</span>
      <h1 className="mt-4 font-display text-4xl font-semibold">Connexion <em className="font-editorial text-cobalt">démo</em></h1>
      <p className="mt-3 text-sm leading-6 text-muted">L’espace de démonstration s’ouvre sans mot de passe. L’administration reste protégée.</p>
      <Link href="/workspace" className="btn-primary mt-6">Entrer dans l’espace démo</Link>
    </div>
  );
}
