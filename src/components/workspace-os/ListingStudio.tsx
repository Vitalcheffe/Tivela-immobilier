'use client';

import { useMemo, useState } from 'react';
import { lookupZone, allZoneRefs } from './zone-lookup';

const PHOTOS = ['facade', 'sejour', 'cuisine', 'chambre', 'exterieur', 'vue'] as const;

export function ListingStudio({ locale, role }: { locale: string; role: 'owner' | 'agent' }) {
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const zones = useMemo(() => allZoneRefs(), []);
  const [zoneSlug, setZoneSlug] = useState(zones[0]?.slug ?? '');
  const [surface, setSurface] = useState(120);
  const [beds, setBeds] = useState(3);
  const [price, setPrice] = useState(0);
  const [photos, setPhotos] = useState<Record<string, boolean>>({});
  const [city, setCity] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const zone = lookupZone(zoneSlug);
  const guide = zone ? Math.round(zone.medianPricePerSqm * surface) : null;
  const photoCount = PHOTOS.filter((id) => photos[id]).length;

  const descriptions = useMemo(() => {
    const zoneName = zone?.name ?? { fr: city || '—', en: city || '—', ar: city || '—' };
    const asking = price > 0 ? price : guide;
    return {
      fr: `${beds} chambres, ${surface} m² à ${zoneName.fr}. Prix demandé ${asking ? asking.toLocaleString() : '—'} ${zone?.currency ?? 'MAD'}. Texte généré à partir de vos saisies, à relire avant publication.`,
      en: `${beds} bedrooms, ${surface} sqm in ${zoneName.en}. Asking price ${asking ? asking.toLocaleString() : '—'} ${zone?.currency ?? 'MAD'}. Generated from your inputs — review before publishing.`,
      ar: `${beds} غرف، ${surface} م² في ${zoneName.ar}. السعر المطلوب ${asking ? asking.toLocaleString() : '—'} ${zone?.currency ?? 'MAD'}. نص مولّد من مدخلاتكم ويُراجع قبل النشر.`
    };
  }, [zone, city, beds, surface, price, guide]);

  async function submit() {
    if (name.trim().length < 2 || phone.trim().length < 6) {
      setNotice(lang === 'en' ? 'Name and phone are required to send the draft.' : 'Nom et téléphone requis pour envoyer le brouillon.');
      return;
    }
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          interest: `${role} listing studio · ${zoneSlug} · ${surface}m2 · ${beds}ch · ${price || guide || 0} · photos ${photoCount}/6 · ${descriptions.fr}`,
          interest_property: zoneSlug,
          source: 'web'
        })
      });
      setNotice(res.ok ? (lang === 'en' ? 'Draft sent to the desk.' : 'Brouillon envoyé au desk.') : lang === 'en' ? 'Could not send.' : 'Envoi impossible.');
    } catch {
      setNotice(lang === 'en' ? 'Could not send.' : 'Envoi impossible.');
    }
  }

  return (
    <section className="tivela-os-panel">
      <h2 className="tivela-os-bento-title">{lang === 'en' ? 'Listing' : 'Annonce'}</h2>
      <div className="tivela-os-lab-grid">
        <label>
          <span className="tivela-os-kicker">Zone</span>
          <select className="tivela-os-input" value={zoneSlug} onChange={(e) => setZoneSlug(e.target.value)}>
            {zones.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name[lang]} · {item.city}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="tivela-os-kicker">Surface m²</span>
          <input className="tivela-os-input" type="number" value={surface} onChange={(e) => setSurface(Number(e.target.value) || 0)} />
        </label>
        <label>
          <span className="tivela-os-kicker">{lang === 'en' ? 'Bedrooms' : 'Chambres'}</span>
          <input className="tivela-os-input" type="number" value={beds} onChange={(e) => setBeds(Number(e.target.value) || 0)} />
        </label>
        <label>
          <span className="tivela-os-kicker">{lang === 'en' ? 'Asking price' : 'Prix demandé'}</span>
          <input className="tivela-os-input" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
        </label>
        <label>
          <span className="tivela-os-kicker">{lang === 'en' ? 'City label' : 'Ville'}</span>
          <input className="tivela-os-input" value={city} onChange={(e) => setCity(e.target.value)} />
        </label>
      </div>
      <p className="tivela-os-kpi" style={{ fontSize: 28 }}>
        {guide == null ? '—' : `${guide.toLocaleString()} ${zone?.currency}`}
      </p>
      <p className="tivela-os-lead">
        {zone ? `${zone.medianPricePerSqm.toLocaleString()} ${zone.currency}/m²` : '—'}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '10px 0' }}>
        {PHOTOS.map((id) => (
          <button
            key={id}
            type="button"
            className={`tivela-os-btn ${photos[id] ? 'tivela-os-btn-ink' : 'tivela-os-btn-ghost'}`}
            onClick={() => setPhotos((prev) => ({ ...prev, [id]: !prev[id] }))}
          >
            {id}
          </button>
        ))}
      </div>
      <p className="tivela-os-lead">{photoCount}/6</p>
      <div className="tivela-os-grid" style={{ gap: 8 }}>
        <p className="tivela-os-lead">{descriptions.fr}</p>
        <p className="tivela-os-lead">{descriptions.en}</p>
        <p className="tivela-os-lead">{descriptions.ar}</p>
      </div>
      <div className="tivela-os-lab-grid">
        <input className="tivela-os-input" placeholder="Nom" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="tivela-os-input" placeholder="WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <button type="button" className="tivela-os-btn tivela-os-btn-ink" onClick={() => void submit()}>
        {lang === 'en' ? 'Send draft to the desk' : 'Envoyer le brouillon au desk'}
      </button>
      {notice ? <p className="tivela-os-lead">{notice}</p> : null}
    </section>
  );
}
