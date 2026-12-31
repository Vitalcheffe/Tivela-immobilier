'use client';

import { useState } from 'react';
import { catalogFetch, uploadCatalogFile } from './catalog-client';

export function BrochureIngest({ locale, admin = false }: { locale: string; admin?: boolean }) {
  const fr = locale !== 'en' && locale !== 'ar';
  const ar = locale === 'ar';
  const [message, setMessage] = useState('');
  const [jobId, setJobId] = useState<string | null>(null);
  const [programmeId, setProgrammeId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function poll(id: string) {
    for (let i = 0; i < 40; i += 1) {
      const path = admin ? `/api/admin/catalog/jobs/${id}` : `/api/workspace/catalog/jobs/${id}`;
      const res = await catalogFetch(path, undefined, admin);
      if (!res?.ok) {
        setMessage(fr ? 'Suivi du job impossible. Reconnectez-vous puis réessayez.' : ar ? 'تعذّر متابعة المهمة. أعد تسجيل الدخول ثم حاول مجددًا.' : 'Could not poll the job.');
        return;
      }
      const body = await res.json();
      if (body?.job?.status === 'succeeded') {
        setProgrammeId(body.job.result?.programme_id ?? null);
        setMessage(fr ? 'Brouillon prêt à relire.' : ar ? 'المسودة جاهزة للمراجعة.' : 'Draft ready for review.');
        return;
      }
      if (body?.job?.status === 'failed') {
        setMessage(body.job.error || (fr ? 'Extraction impossible.' : ar ? 'فشل الاستخراج.' : 'Extraction failed.'));
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    setMessage(fr ? 'Traitement encore en cours. Revenez dans un instant.' : ar ? 'المعالجة لا تزال جارية. عُد بعد لحظات.' : 'Still processing.');
  }

  async function onFile(file: File) {
    setBusy(true);
    setMessage(fr ? 'Envoi de la brochure…' : ar ? 'جارٍ إرسال الكتيّب…' : 'Uploading brochure…');
    try {
      if (file.size > 50 * 1024 * 1024) throw new Error('too_large');
      const path = await uploadCatalogFile(file, 'brochure', admin);
      const startPath = admin ? '/api/admin/catalog/brochure' : '/api/workspace/catalog/brochure';
      const res = await catalogFetch(startPath, { method: 'POST', body: JSON.stringify({ path }) }, admin);
      const body = res ? await res.json() : null;
      if (!res?.ok || !body?.job?.id) throw new Error(body?.error || 'job_failed');
      setJobId(body.job.id);
      setMessage(fr ? 'Extraction en cours…' : ar ? 'جارٍ الاستخراج…' : 'Extracting…');
      await poll(body.job.id);
    } catch (error) {
      const code = error instanceof Error ? error.message : 'error';
      const labels: Record<string, string> = {
        too_large: fr ? 'Le PDF dépasse 50 Mo.' : ar ? 'ملف PDF يتجاوز 50 ميغابايت.' : 'PDF exceeds 50 MB.',
        sign_failed: fr ? 'Préparation de l’envoi impossible.' : ar ? 'تعذّر تحضير عملية الإرسال.' : 'Could not prepare the upload.',
        upload_failed: fr ? 'Envoi du PDF refusé.' : ar ? 'رُفض إرسال ملف PDF.' : 'PDF upload rejected.',
        job_failed: fr ? 'Lancement de l’extraction impossible.' : ar ? 'تعذّر بدء الاستخراج.' : 'Could not start extraction.',
        migration_required: fr ? 'Migration catalogue requise.' : ar ? 'يلزم ترحيل الكتالوج أولًا.' : 'Catalog migration required.'
      };
      setMessage(labels[code] || (fr ? 'Extraction impossible.' : ar ? 'فشل الاستخراج.' : 'Extraction failed.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">PDF → programme</p>
      <h2 className="mt-2 font-display text-2xl tracking-tight">{fr ? 'Déposer une brochure' : ar ? 'تحميل الكتيّب' : 'Upload a brochure'}</h2>
      <p className="mt-2 text-sm text-[#736E66]">
        {fr
          ? 'PDF jusqu’à 50 Mo. Texte, images, prix et lots sont extraits, puis relus avant la modération.'
          : ar
            ? 'ملف PDF حتى 50 ميغابايت. يُستخرج النص والصور والأسعار والوحدات، ثم تُراجَع قبل الاعتماد.'
            : 'PDF up to 50 MB. Text, images, prices and units are extracted, then reviewed before moderation.'}
      </p>
      <label className="mt-4 inline-flex cursor-pointer inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">
        {busy ? (fr ? 'Traitement…' : ar ? 'جارٍ العمل…' : 'Working…') : fr ? 'Choisir un PDF' : ar ? 'اختر ملف PDF' : 'Choose a PDF'}
        <input
          type="file"
          accept="application/pdf"
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void onFile(file);
          }}
        />
      </label>
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
      {jobId ? <p className="mt-1 text-xs text-[#736E66]">Job {jobId}</p> : null}
      {programmeId ? (
        <a className="mt-3 inline-flex text-sm font-semibold underline" href={admin ? `/admin/catalog?programme=${programmeId}` : `?review=${programmeId}`}>
          {fr ? 'Ouvrir la relecture' : ar ? 'فتح المراجعة' : 'Open review'}
        </a>
      ) : null}
    </section>
  );
}
