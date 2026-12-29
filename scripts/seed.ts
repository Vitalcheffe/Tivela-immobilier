/**
 * Seed Supabase — insère le jeu de démonstration Tivela (13 programmes, 13 quartiers,
 * 6 promoteurs, 11 indicateurs marché, 2 démos Trojan, 6 leads, 2 conversations).
 *
 * Usage : SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… npm run seed
 * (voir .env.example — les variables NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)
 */

import { createClient } from '@supabase/supabase-js';
import { developers } from '../src/lib/data/seed/developers';
import { neighborhoods } from '../src/lib/data/seed/neighborhoods';
import { properties } from '../src/lib/data/seed/properties';
import { marketSnapshots } from '../src/lib/data/seed/market';
import { demoConversations, demoLeads } from '../src/lib/data/seed/leads';
import { trojanDemos } from '../src/lib/data/seed/previews';

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.error(
      '\n✗ Variables manquantes.\n' +
        '  export NEXT_PUBLIC_SUPABASE_URL="https://xxxx.supabase.co"\n' +
        '  export SUPABASE_SERVICE_ROLE_KEY="service_role_..."\n' +
        '  (à trouver dans Settings → API du projet Supabase)\n'
    );
    process.exit(1);
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });

  console.log('→ Seed Tivela Immobilier\n');

  // Ordre : developers → neighborhoods → properties → trojan_demos → market → leads → conversations

  const upsert = async (table: string, rows: object[], label: string) => {
    const { error } = await supabase.from(table).upsert(rows, { onConflict: 'id', ignoreDuplicates: false });
    if (error) throw new Error(`${table}: ${error.message}`);
    console.log(`  ✓ ${label} — ${rows.length} lignes`);
  };

  await upsert('developers', developers, 'developers');
  await upsert('neighborhoods', neighborhoods, 'neighborhoods');
  await upsert('properties', properties, 'properties');
  await upsert('trojan_demos', trojanDemos, 'trojan_demos');
  await upsert('market_snapshots', marketSnapshots, 'market_snapshots');

  // leads : id texte défini dans le seed → upsert sur id
  const { error: leadsError } = await supabase.from('leads').upsert(demoLeads, { onConflict: 'id' });
  if (leadsError) throw new Error(`leads: ${leadsError.message}`);
  console.log(`  ✓ leads — ${demoLeads.length} lignes`);

  // conversations : id texte défini dans le seed
  const { error: convError } = await supabase.from('ai_conversations').upsert(demoConversations, { onConflict: 'id' });
  if (convError) throw new Error(`ai_conversations: ${convError.message}`);
  console.log(`  ✓ ai_conversations — ${demoConversations.length} lignes`);

  console.log('\n✓ Seed terminé — le site basculera automatiquement sur Supabase (NEXT_PUBLIC_SUPABASE_URL détecté).');
  console.log('  Démos Trojan :\n' + trojanDemos.map((d) => `  • /preview/${d.slug}?token=${d.token}`).join('\n'));
}

main().catch((e) => {
  console.error('\n✗ Seed échoué :', e instanceof Error ? e.message : e);
  process.exit(1);
});
