import type { UniverseLang, UniversePage } from './types';
import { pagePlaceKey, pageZoneSlug } from './catalog';
import { placeLabelOf } from './places';
import { emirateReceipt } from '@/lib/fees/emirates';

export interface SourcedFact {
  title: string;
  body: string;
  source: string;
  dated: string;
}

const GOLDEN_VISA = {
  source: 'ICP UAE Golden Visa, property threshold AED 2,000,000',
  dated: 'ICP public rule, checked 2026-12',
  href: 'https://icp.gov.ae/en/'
};

const DLD = {
  source: 'Dubai Land Department, sale registration 4% (Executive Council Resolution No. 30 of 2013)',
  dated: 'DLD schedule cited 2026-12',
  href: 'https://dubailand.gov.ae/en/eservices/property-sale-registration'
};

const ADM = {
  source: 'DARI / Department of Municipalities and Transport, Abu Dhabi registration 2%',
  dated: 'DARI schedule cited 2026-12',
  href: 'https://services.dari.ae/consumer-services/registration-of-sale-and-purchase-of-land-and-real-estate/'
};

const EMIRATE_KEYS = new Set(['abu-dhabi', 'sharjah', 'ajman', 'umm-al-quwain', 'ras-al-khaimah', 'fujairah']);

export function emirateFacts(place: string, lang: UniverseLang): SourcedFact[] {
  if (place === 'abu-dhabi') {
    return [
      {
        title: lang === 'fr' ? 'Enregistrement ADM' : 'ADM registration',
        body:
          lang === 'fr'
            ? 'Abu Dhabi publie un droit d’enregistrement de 2 % de la valeur du contrat. Ce n’est pas le barème DLD de Dubaï (4 %). Aucune médiane Tivela n’est encore publiée pour Abu Dhabi.'
            : 'Abu Dhabi publishes a 2% registration fee on the contract value. That is not Dubai’s 4% DLD schedule. Tivela has not yet published an Abu Dhabi median.',
        source: ADM.source,
        dated: ADM.dated
      },
      {
        title: lang === 'fr' ? 'Zones d’investissement' : 'Investment zones',
        body:
          lang === 'fr'
            ? 'Les zones d’investissement souvent citées pour un acheteur non-émirati comprennent Saadiyat Island, Yas Island et Al Reem Island. L’éligibilité freehold se vérifie titre par titre.'
            : 'Investment zones commonly cited for a non-UAE buyer include Saadiyat Island, Yas Island and Al Reem Island. Freehold eligibility is checked title by title.',
        source: 'Abu Dhabi investment-zone practice, DARI / DMT public guidance',
        dated: 'Public guidance cited 2026-12'
      },
      goldenVisaFact(lang)
    ];
  }
  if (place === 'ras-al-khaimah') {
    return [
      {
        title: lang === 'fr' ? 'Al Marjan et Al Hamra' : 'Al Marjan and Al Hamra',
        body:
          lang === 'fr'
            ? 'Ras Al Khaimah est une place suivie. Les communautés souvent citées sont Al Marjan Island et Al Hamra. Tivela n’y publie pas encore de médiane et n’en invente aucune.'
            : 'Ras Al Khaimah is a tracked place. Commonly cited communities are Al Marjan Island and Al Hamra. Tivela has not published a median there and does not invent one.',
        source: 'RAK Properties / public community names; no Tivela median published',
        dated: 'Coverage note 2026-12'
      },
      goldenVisaFact(lang)
    ];
  }
  if (EMIRATE_KEYS.has(place)) {
    const name = placeLabelOf(place, lang);
    const receipt = emirateReceipt(place, 1_000_000);
    const feeFr = receipt
      ? 'Le reçu de cette page reprend uniquement le barème sourcé de cet émirat.'
      : 'Aucun barème d’enregistrement sourcé n’est publié ici. Le reçu de Dubaï n’est pas substitué.';
    const feeEn = receipt
      ? 'The receipt on this page uses only this emirate’s sourced schedule.'
      : 'No sourced registration schedule is published here. Dubai’s receipt is not substituted.';
    return [
      {
        title: lang === 'fr' ? 'Couverture et frais' : 'Coverage and fees',
        body:
          lang === 'fr'
            ? `${name} : Tivela n’y publie pas encore de médiane. ${feeFr}`
            : `${name}: Tivela has not published a median there. ${feeEn}`,
        source: receipt ? receipt.source : 'Tivela coverage rule: no invented median or unpublished tariff',
        dated: receipt ? receipt.dated : 'Coverage note 2026-12'
      },
      goldenVisaFact(lang)
    ];
  }
  return [];
}

function goldenVisaFact(lang: UniverseLang): SourcedFact {
  return {
    title: lang === 'fr' ? 'Golden Visa immobilier' : 'Property Golden Visa',
    body:
      lang === 'fr'
        ? 'Le seuil public souvent cité est 2 000 000 AED. L’ICP décide l’éligibilité. Tivela ne délivre aucun visa.'
        : 'The commonly cited public threshold is AED 2,000,000. ICP decides eligibility. Tivela issues no visa.',
    source: GOLDEN_VISA.source,
    dated: GOLDEN_VISA.dated
  };
}

export function communityFacts(zone: string, lang: UniverseLang): SourcedFact[] {
  const freehold: Record<string, { fr: string; en: string; source: string; dated?: string }> = {
    'saadiyat-island': {
      fr: 'Saadiyat Island est une zone d’investissement d’Abu Dhabi souvent ouverte à l’achat freehold. Aucune médiane Tivela n’est publiée pour cette île.',
      en: 'Saadiyat Island is an Abu Dhabi investment zone often open to freehold purchase. Tivela has not published a median for this island.',
      source: ADM.source
    },
    'yas-island': {
      fr: 'Yas Island est une zone d’investissement d’Abu Dhabi. Aucune médiane Tivela n’est publiée pour cette île.',
      en: 'Yas Island is an Abu Dhabi investment zone. Tivela has not published a median for this island.',
      source: ADM.source
    },
    'al-reem-island': {
      fr: 'Al Reem Island est une zone d’investissement d’Abu Dhabi. Aucune médiane Tivela n’est publiée pour cette île.',
      en: 'Al Reem Island is an Abu Dhabi investment zone. Tivela has not published a median for this island.',
      source: ADM.source
    },
    'al-marjan-island': {
      fr: 'Al Marjan Island est une communauté de Ras Al Khaimah. Aucune médiane Tivela n’est publiée.',
      en: 'Al Marjan Island is a Ras Al Khaimah community. Tivela has not published a median.',
      source: 'Public community name; no Tivela median published'
    },
    aljada: {
      fr: 'Aljada est un projet de Charjah. Aucune médiane Tivela n’est publiée.',
      en: 'Aljada is a Sharjah project. Tivela has not published a median.',
      source: 'Public project name; no Tivela median published'
    },
    'al-zorah': {
      fr: 'Al Zorah est une communauté d’Ajman. Aucune médiane Tivela n’est publiée.',
      en: 'Al Zorah is an Ajman community. Tivela has not published a median.',
      source: 'Public community name; no Tivela median published'
    },
    'palm-jebel-ali': {
      fr: 'Palm Jebel Ali est une communauté de Dubaï. Aucune médiane Tivela n’est encore publiée pour cette zone. Les frais de référence restent le barème DLD de Dubaï, pas un prix au m².',
      en: 'Palm Jebel Ali is a Dubai community. Tivela has not yet published a median for this zone. The reference fee remains Dubai’s DLD schedule, not a price per m².',
      source: DLD.source
    },
    'emaar-beachfront': {
      fr: 'Emaar Beachfront est une communauté de Dubaï. Aucune médiane Tivela n’est encore publiée pour cette zone.',
      en: 'Emaar Beachfront is a Dubai community. Tivela has not yet published a median for this zone.',
      source: DLD.source
    },
    'dubai-south': {
      fr: 'Dubai South est une communauté de Dubaï. Aucune médiane Tivela n’est encore publiée pour cette zone.',
      en: 'Dubai South is a Dubai community. Tivela has not yet published a median for this zone.',
      source: DLD.source
    },
    'taghazout-bay': {
      fr: 'Taghazout Bay est une place suivie près d’Agadir. Aucune médiane Tivela n’est encore publiée. Les frais Maroc restent le barème d’acquisition, pas un prix inventé.',
      en: 'Taghazout Bay is a tracked place near Agadir. Tivela has not yet published a median. Morocco fees remain the acquisition schedule, not an invented price.',
      source: 'Tivela coverage rule; Morocco fee schedule CGI / ANCFCC'
    }
  };
  const row = freehold[zone];
  if (!row) return [];
  return [
    {
      title: lang === 'fr' ? 'Faits sourcés, sans médiane inventée' : 'Sourced facts, no invented median',
      body: row[lang],
      source: row.source,
      dated: row.dated ?? 'Cited 2026-12'
    }
  ];
}

export function factsForPage(page: UniversePage): SourcedFact[] {
  const zone = pageZoneSlug(page);
  if (zone) return communityFacts(zone, page.lang);
  const place = pagePlaceKey(page);
  if (page.template === 'golden-visa' && place !== 'uae') return emirateFacts(place, page.lang);
  if (EMIRATE_KEYS.has(place)) return emirateFacts(place, page.lang);
  if (page.cluster.includes('abu-dhabi') || page.slug.includes('abu-dhabi')) return emirateFacts('abu-dhabi', page.lang);
  if (page.cluster.includes('ras-al-khaimah') || page.slug.includes('ras-al-khaimah')) return emirateFacts('ras-al-khaimah', page.lang);
  return [];
}

export function pageHasSourcedSubstance(page: UniversePage): boolean {
  return factsForPage(page).length > 0;
}
