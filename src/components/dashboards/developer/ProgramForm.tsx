'use client';

import { useMemo, useState } from 'react';
import { authedFetch } from '@/lib/workspace-api';
import { developerCopy } from './copy';
import type { DashLocale } from './locale';
import { DevCard, DevEyebrow } from './ui';

const CITIES: Record<'MA' | 'AE', string[]> = {
  MA: ['Casablanca', 'Bouskoura', 'Rabat', 'Marrakech', 'Tanger', 'Agadir'],
  AE: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah']
};

function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function ProgramForm({
  locale,
  onCreated,
  collapsible = false
}: {
  locale: DashLocale;
  onCreated: () => void;
  collapsible?: boolean;
}) {
  const copy = developerCopy(locale);
  const [open, setOpen] = useState(!collapsible);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [country, setCountry] = useState<'MA' | 'AE'>('MA');
  const [city, setCity] = useState<string>(CITIES.MA[0]);
  const [zone, setZone] = useState('');
  const [unitsTotal, setUnitsTotal] = useState('');
  const [unitsAvailable, setUnitsAvailable] = useState('');
  const [price, setPrice] = useState('');
  const [delivery, setDelivery] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  const effectiveSlug = useMemo(() => (slugTouched ? slug : slugify(title)), [slug, slugTouched, title]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const total = Number(unitsTotal);
    const available = Number(unitsAvailable);
    const priceValue = price === '' ? null : Number(price);
    if (!title.trim() || !effectiveSlug || !Number.isInteger(total) || total < 0) {
      setNotice({ tone: 'err', text: copy.createFailed });
      return;
    }
    if (!Number.isInteger(available) || available < 0 || available > total) {
      setNotice({ tone: 'err', text: copy.createFailed });
      return;
    }
    if (country === 'MA' && priceValue == null) {
      setNotice({ tone: 'err', text: copy.createFailed });
      return;
    }
    if (priceValue != null && (!Number.isFinite(priceValue) || priceValue < 0)) {
      setNotice({ tone: 'err', text: copy.createFailed });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const res = await authedFetch('/api/developer/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          slug: effectiveSlug,
          city,
          zone: zone.trim() || null,
          country,
          units_total: total,
          units_available: available,
          ...(country === 'MA' ? { price_from_mad: priceValue } : { price_from_aed: priceValue }),
          delivery_quarter: delivery.trim() || null,
          status: 'draft'
        })
      });
      if (!res) {
        setNotice({ tone: 'err', text: copy.createFailed });
        return;
      }
      if (res.status === 401) {
        setNotice({ tone: 'err', text: copy.signInLead });
        return;
      }
      if (!res.ok) {
        setNotice({ tone: 'err', text: copy.createFailed });
        return;
      }
      setNotice({ tone: 'ok', text: copy.createdOk });
      setTitle('');
      setSlug('');
      setSlugTouched(false);
      setZone('');
      setUnitsTotal('');
      setUnitsAvailable('');
      setPrice('');
      setDelivery('');
      onCreated();
    } catch {
      setNotice({ tone: 'err', text: copy.createFailed });
    } finally {
      setBusy(false);
    }
  }

  return (
    <DevCard>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <DevEyebrow>{copy.createEyebrow}</DevEyebrow>
          <h2 className="tivela-os-title" style={{ fontSize: 28 }}>
            {copy.createTitle}
          </h2>
          <p className="tivela-os-lead">{copy.createLead}</p>
        </div>
        {collapsible ? (
          <button type="button" className="tivela-os-btn tivela-os-btn-ghost" onClick={() => setOpen((v) => !v)}>
            {open ? '−' : '+'} {copy.addProgram}
          </button>
        ) : null}
      </div>

      {open ? (
        <form onSubmit={submit} className="tivela-os-grid" style={{ marginTop: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <label>
            <span className="tivela-os-kicker">{copy.formTitle}</span>
            <input className="tivela-os-input" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={2} maxLength={160} />
          </label>
          <label>
            <span className="tivela-os-kicker">{copy.formSlug}</span>
            <input
              className="tivela-os-input"
              value={effectiveSlug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              required
            />
          </label>
          <label>
            <span className="tivela-os-kicker">{copy.formCountry}</span>
            <select
              className="tivela-os-input"
              value={country}
              onChange={(e) => {
                const next = e.target.value as 'MA' | 'AE';
                setCountry(next);
                setCity(CITIES[next][0]);
              }}
            >
              <option value="MA">Maroc</option>
              <option value="AE">Émirats</option>
            </select>
          </label>
          <label>
            <span className="tivela-os-kicker">{copy.formCity}</span>
            <select className="tivela-os-input" value={city} onChange={(e) => setCity(e.target.value)}>
              {CITIES[country].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="tivela-os-kicker">{copy.formZone}</span>
            <input className="tivela-os-input" value={zone} onChange={(e) => setZone(e.target.value)} maxLength={120} />
          </label>
          <label>
            <span className="tivela-os-kicker">{copy.formUnitsTotal}</span>
            <input className="tivela-os-input" inputMode="numeric" value={unitsTotal} onChange={(e) => setUnitsTotal(e.target.value)} required />
          </label>
          <label>
            <span className="tivela-os-kicker">{copy.formUnitsAvailable}</span>
            <input className="tivela-os-input" inputMode="numeric" value={unitsAvailable} onChange={(e) => setUnitsAvailable(e.target.value)} required />
          </label>
          <label>
            <span className="tivela-os-kicker">{country === 'MA' ? copy.formPriceMad : copy.formPriceAed}</span>
            <input className="tivela-os-input" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
          <label>
            <span className="tivela-os-kicker">{copy.formDelivery}</span>
            <input className="tivela-os-input" value={delivery} onChange={(e) => setDelivery(e.target.value)} maxLength={20} />
          </label>
          {notice ? (
            <p className={notice.tone === 'ok' ? 'tivela-os-chip tivela-os-chip-green' : 'tivela-os-chip tivela-os-chip-orange'} style={{ gridColumn: '1 / -1' }}>
              {notice.text}
            </p>
          ) : null}
          <div style={{ gridColumn: '1 / -1' }}>
            <button type="submit" disabled={busy} className="tivela-os-btn tivela-os-btn-ink">
              {busy ? copy.creating : copy.createCta}
            </button>
          </div>
        </form>
      ) : null}
    </DevCard>
  );
}
