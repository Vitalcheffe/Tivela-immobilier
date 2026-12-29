import { Link } from '@/i18n/navigation';

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <h1 className="text-3xl font-semibold">Connexion</h1>
      <p className="mt-3 text-sm text-muted">L’espace de démonstration s’ouvre sans mot de passe. L’administration reste protégée.</p>
      <Link href="/workspace" className="btn-primary mt-6">Entrer dans l’espace démo</Link>
    </div>
  );
}
