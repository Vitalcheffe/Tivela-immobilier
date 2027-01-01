-- Contexte de conversation du conseiller. Additif.
-- L'application dégrade si ces colonnes ne sont pas encore appliquées.

alter table public.ai_conversations add column if not exists page_path text;
alter table public.ai_conversations add column if not exists summary text;

comment on column public.ai_conversations.page_path is 'Chemin public de la page où le tour a été envoyé.';
comment on column public.ai_conversations.summary is 'Dernier résumé texte du conseiller pour l’admin.';
