import { formatNumber } from '@/lib/currency';
import { headlineAcquisitionRatePct } from '@/lib/fees/schedule';
import { emirateBuyerRatePct, emirateReceipt, isReceiptEmirate } from '@/lib/fees/emirates';
import type { MarketZone } from '@/lib/types';
import { comparisonSides, dubaiZonesOnly, pageCountry, pagePlaceKey, pagePlaceLabel, placeLabelOf, zonesForPage, zonesForSide } from './places';
import { factsForPage } from './facts';
import type { UniverseLang, UniversePage } from './types';

export interface UniverseFaq {
  q: string;
  a: string;
}

function medianLine(zones: MarketZone[], lang: UniverseLang, dubaiLabel = false): string | null {
  const priced = zones.filter((zone) => zone.median_price_per_sqm > 0);
  if (!priced.length) return null;
  const currencies = [...new Set(priced.map((zone) => zone.currency))];
  if (currencies.length > 1) {
    return currencies
      .map((currency) => medianLine(priced.filter((zone) => zone.currency === currency), lang))
      .filter(Boolean)
      .join(' ');
  }
  const price = Math.round(priced.reduce((sum, zone) => sum + zone.median_price_per_sqm, 0) / priced.length);
  const sample = priced.reduce((sum, zone) => sum + (zone.sample_count ?? 0), 0);
  const currency = priced[0]?.currency ?? 'MAD';
  const yields = priced.map((zone) => zone.gross_yield_pct).filter((value): value is number => value != null);
  const yieldPct = yields.length ? Math.round((yields.reduce((sum, value) => sum + value, 0) / yields.length) * 10) / 10 : null;
  const scopeFr = dubaiLabel ? ' à Dubaï' : '';
  const scopeEn = dubaiLabel ? ' in Dubai' : '';
  if (lang === 'fr') {
    return `Sur ${priced.length} zone${priced.length > 1 ? 's' : ''} publiée${priced.length > 1 ? 's' : ''}${scopeFr}, la moyenne des médianes est de ${formatNumber(price, 'fr')} ${currency}/m²${yieldPct != null ? `, rendement brut moyen ${String(yieldPct).replace('.', ',')} %` : ''}${sample ? ` (n=${formatNumber(sample, 'fr')})` : ''}. Chiffres indicatifs.`;
  }
  return `Across ${priced.length} published zone${priced.length > 1 ? 's' : ''}${scopeEn}, the average of medians is ${formatNumber(price, 'en')} ${currency}/m²${yieldPct != null ? `, average gross yield ${yieldPct}%` : ''}${sample ? ` (n=${formatNumber(sample, 'en')})` : ''}. Figures are indicative.`;
}

function feeLine(page: UniversePage): string {
  const country = pageCountry(page);
  if (country === 'AE') {
    const place = pagePlaceKey(page);
    if (isReceiptEmirate(place) || page.slug.includes('abu-dhabi')) {
      const emirate = isReceiptEmirate(place) ? place : 'abu-dhabi';
      const receipt = emirateReceipt(emirate, 1_000_000);
      if (!receipt) {
        return page.lang === 'fr'
          ? 'Aucun barème d’enregistrement sourcé n’est publié ici pour cet émirat. Le reçu Dubaï n’est pas substitué.'
          : 'No sourced registration schedule is published here for this emirate. Dubai’s receipt is not substituted.';
      }
      const rate = emirateBuyerRatePct(emirate);
      return page.lang === 'fr'
        ? `${receipt.note.fr} Taux acheteur retenu : ${rate} %.`
        : `${receipt.note.en} Buyer rate used: ${rate}%.`;
    }
    const rate = headlineAcquisitionRatePct('AE', 'dubai');
    return page.lang === 'fr'
      ? `Le barème Tivela retient ${rate} % de frais d’enregistrement à Dubaï, hors commission et hors crédit.`
      : `Tivela’s schedule uses a ${rate}% Dubai registration fee, excluding agency commission and mortgage costs.`;
  }
  if (country === 'BOTH') {
    return page.lang === 'fr'
      ? 'Le Maroc se lit autour de 6,7 % de frais d’acquisition ; Dubaï autour de 4 % DLD ; Abu Dhabi autour de 2 % ADM. Le reçu détaille chaque ligne.'
      : 'Morocco reads around 6.7% acquisition costs; Dubai around 4% DLD; Abu Dhabi around 2% ADM. The receipt itemises each line.';
  }
  return page.lang === 'fr'
    ? 'Au Maroc, le coût d’acquisition se lit autour de 6,7 % : 4 % d’enregistrement, 1,5 % ANCFCC, honoraires de notaire, TVA et débours.'
    : 'In Morocco, acquisition costs read around 6.7%: 4% registration, 1.5% ANCFCC, notary fees, VAT and disbursements.';
}

function coverageLine(page: UniversePage, zones: MarketZone[]): string {
  const place = pagePlaceLabel(page);
  if (zones.some((zone) => zone.median_price_per_sqm > 0)) {
    const uaeWide = page.market === 'UAE' && pagePlaceKey(page) !== 'dubai' && dubaiZonesOnly(zones);
    const developer = page.cluster.includes('dev-');
    return medianLine(zones, page.lang, uaeWide || developer) ?? '';
  }
  return page.lang === 'fr'
    ? `Aucune médiane publiée n’est encore disponible pour ${place}. Tivela n’invente ni prix, ni rendement, ni stock. Une alerte peut être demandée dès qu’une zone sourcée est publiée.`
    : `No published median is available yet for ${place}. Tivela does not invent a price, a yield or inventory. You can ask for an alert when a sourced zone is published.`;
}

function pageSpecificLead(page: UniversePage): string {
  const place = pagePlaceLabel(page);
  if (page.template === 'city-invest') {
    return page.lang === 'fr'
      ? `Pour ${place}, le premier contrôle est simple : existe-t-il une médiane publiée, quel est le reçu de frais de cette place, et le budget tient-il après ces frais.`
      : `For ${place}, the first check is simple: is there a published median, what is this place’s fee receipt, and does the budget still hold after those fees.`;
  }
  if (page.template === 'community') {
    return page.lang === 'fr'
      ? `${place} se lit avec sa propre médiane lorsqu’elle existe. Une médiane d’une autre ville n’est pas reprise ici.`
      : `${place} is read with its own median when one exists. A median from another city is not reused here.`;
  }
  if (page.template === 'luxury-city') {
    return page.lang === 'fr'
      ? `L’achat de ${place} se vérifie par le titre, les zones réellement suivies et le coût complet.`
      : `Buying ${place} is checked through title, the zones actually tracked, and the full cost.`;
  }
  if (page.template === 'golden-visa') {
    return page.lang === 'fr'
      ? `Cette page traite le Golden Visa pour ${place}. Les médianes, s’il y en a, sont uniquement celles de cette place.`
      : `This page covers the Golden Visa for ${place}. Any medians shown belong only to this place.`;
  }
  if (page.cluster.includes('dev-')) {
    return page.lang === 'fr'
      ? `Les programmes cités pour ce promoteur ne s’affichent que s’ils sont publiés. Les médianes de Dubaï, lorsqu’elles apparaissent, sont libellées comme telles.`
      : `Programmes for this developer appear only when published. Dubai medians, when shown, are labelled as Dubai.`;
  }
  return page.lang === 'fr'
    ? `${place} : règles publiques, frais sourcés et médianes uniquement lorsqu’elles appartiennent à cette page.`
    : `${place}: public rules, sourced fees, and medians only when they belong to this page.`;
}

export function universeIntro(page: UniversePage, zones: MarketZone[]): string[] {
  const scoped = zonesForPage(page, zones);
  const paragraphs: string[] = [];

  if (page.template === 'city-invest') {
    paragraphs.push(pageSpecificLead(page));
  } else if (page.template === 'community') {
    paragraphs.push(pageSpecificLead(page));
  } else if (page.template === 'off-plan-city') {
    paragraphs.push(
      page.lang === 'fr'
        ? `${page.h1}. Seuls les programmes publiés apparaissent. Les échéanciers, les frais et les médianes de zone restent indicatifs.`
        : `${page.h1}. Only published programmes appear. Payment plans, fees and zone medians stay indicative.`
    );
  } else if (page.template === 'luxury-city') {
    paragraphs.push(pageSpecificLead(page));
  } else if (page.template === 'comparison') {
    const sides = comparisonSides(page);
    const left = sides ? placeLabelOf(sides.left, page.lang) : '';
    const right = sides ? placeLabelOf(sides.right, page.lang) : '';
    paragraphs.push(
      page.lang === 'fr'
        ? `${page.h1}. Le comparatif oppose les médianes publiées, les frais d’acquisition et les règles d’achat${left && right ? ` entre ${left} et ${right}` : ''}.`
        : `${page.h1}. The comparison sets published medians, acquisition fees and buyer rules side by side${left && right ? ` for ${left} and ${right}` : ''}.`
    );
  } else if (page.template === 'guide') {
    paragraphs.push(
      page.lang === 'fr'
        ? `${page.h1}. Le guide s’appuie sur les règles publiques, les médianes publiées lorsqu’elles existent, et les outils Tivela déjà en ligne.`
        : `${page.h1}. The guide uses public rules, published medians when they exist, and the Tivela tools already online.`
    );
  } else if (page.template === 'golden-visa') {
    paragraphs.push(
      page.lang === 'fr'
        ? `Le seuil de 2 000 000 AED est une règle ICP. Tivela ne délivre aucun visa et ne promet aucune éligibilité. ${pageSpecificLead(page)}`
        : `The AED 2,000,000 threshold is an ICP rule. Tivela issues no visa and promises no eligibility. ${pageSpecificLead(page)}`
    );
  } else if (page.template === 'mortgage') {
    paragraphs.push(
      page.lang === 'fr'
        ? `${page.h1}. L’apport, le compte en dirhams convertibles ou le LTV non-résident se simulent ici. Aucune banque n’est engagée par Tivela.`
        : `${page.h1}. Down payment, convertible-dirham accounts or non-resident LTV can be modelled here. Tivela does not bind any bank.`
    );
  } else if (page.template === 'costs') {
    paragraphs.push(
      page.lang === 'fr'
        ? `${page.h1}. Le reçu reprend le barème partagé : chaque ligne a une source, le total reste indicatif jusqu’au décompte du notaire ou du trustee.`
        : `${page.h1}. The receipt uses the shared fee schedule: each line has a source, and the total stays indicative until the notary or trustee statement.`
    );
  } else {
    paragraphs.push(
      page.lang === 'fr'
        ? `${page.h1}. Le parcours dépend du statut de l’acheteur : pièces, change, titre et fiscalité. Les médianes ci-dessous restent celles des zones publiées.`
        : `${page.h1}. The path depends on buyer status: documents, currency, title and tax. Medians below remain those of published zones.`
    );
  }

  paragraphs.push(coverageLine(page, scoped));
  paragraphs.push(feeLine(page));
  const fact = factsForPage(page)[0];
  if (fact) paragraphs.push(`${fact.body} ${fact.source} · ${fact.dated}.`);
  return paragraphs.filter(Boolean);
}

export function universeFaqs(page: UniversePage, zones: MarketZone[]): UniverseFaq[] {
  const scoped = zonesForPage(page, zones);
  const place = pagePlaceLabel(page);
  const median = medianLine(scoped, page.lang, page.market === 'UAE' && pagePlaceKey(page) !== 'dubai' && dubaiZonesOnly(scoped));
  const sides = comparisonSides(page);

  const priceQ =
    page.lang === 'fr' ? `Quel prix au m² pour ${place} ?` : `What is the price per m² in ${place}?`;
  const priceA =
    median ??
    (page.lang === 'fr'
      ? `Tivela n’a pas encore de médiane publiée pour ${place}. La page affiche l’état de couverture, pas un prix inventé.`
      : `Tivela has no published median yet for ${place}. The page shows the coverage state, not an invented price.`);

  const feeQ = page.lang === 'fr' ? 'Les frais affichés sont-ils contractuels ?' : 'Are the fees shown contractual?';
  const feeA =
    page.lang === 'fr'
      ? 'Non. Le reçu Tivela applique le barème partagé à titre indicatif. Le notaire, le DLD ou l’ADM établissent le décompte définitif.'
      : 'No. The Tivela receipt applies the shared schedule as an indication. The notary, DLD or ADM issues the final statement.';

  const dataQ = page.lang === 'fr' ? 'D’où viennent les médianes ?' : 'Where do the medians come from?';
  const dataA =
    page.lang === 'fr'
      ? 'Des zones marché publiées dans Tivela, avec taille d’échantillon, source et date lorsqu’elles existent. L’IPAI BAM–ANCFCC mesure un mouvement d’indice, pas un prix en dirhams.'
      : 'From market zones published in Tivela, with sample size, source and date when available. The BAM–ANCFCC IPAI measures an index movement, not a dirham price.';

  const nextQ = page.lang === 'fr' ? 'Que faire ensuite ?' : 'What should I do next?';
  const nextA =
    page.lang === 'fr'
      ? 'Ouvrir le simulateur, le mémo, le comparateur ou le parcours diaspora, puis écrire à Tivela ou demander une alerte de couverture.'
      : 'Open the simulator, the memo, the comparator or the diaspora journey, then write to Tivela or request a coverage alert.';

  const faqs: UniverseFaq[] = [
    { q: priceQ, a: priceA },
    { q: feeQ, a: feeA },
    { q: dataQ, a: dataA },
    { q: nextQ, a: nextA }
  ];

  if (page.template === 'golden-visa') {
    faqs[0] = {
      q: page.lang === 'fr' ? 'Quel est le seuil Golden Visa immobilier ?' : 'What is the property Golden Visa threshold?',
      a:
        page.lang === 'fr'
          ? 'Le seuil public souvent cité est 2 000 000 AED. L’éligibilité dépend de l’ICP et de la situation du bien, y compris en off-plan selon les règles en vigueur.'
          : 'The commonly cited public threshold is AED 2,000,000. Eligibility depends on ICP rules and the property situation, including off-plan where current rules allow it.'
    };
  }

  if (page.template === 'comparison' && sides) {
    const leftZones = zonesForSide(sides.left, zones);
    const rightZones = zonesForSide(sides.right, zones);
    faqs[0] = {
      q: page.lang === 'fr' ? 'Peut-on comparer sans médiane des deux côtés ?' : 'Can the two sides be compared without both medians?',
      a:
        publishedBoth(leftZones, rightZones)
          ? page.lang === 'fr'
            ? 'Oui. Les deux côtés ont au moins une médiane publiée. Les écarts restent indicatifs.'
            : 'Yes. Both sides have at least one published median. Gaps remain indicative.'
          : page.lang === 'fr'
            ? 'Seulement en montrant l’état de couverture. Tivela n’invente pas le côté manquant.'
            : 'Only by showing the coverage state. Tivela does not invent the missing side.'
    };
  }

  if (page.cluster.includes('dakhla')) {
    faqs[0] = {
      q: page.lang === 'fr' ? 'Tivela publie-t-elle un marché à Dakhla ?' : 'Does Tivela publish a Dakhla market?',
      a:
        page.lang === 'fr'
          ? 'Non. Dakhla n’est pas un marché catalogue. Aucun prix au m² n’est inventé.'
          : 'No. Dakhla is not a catalogue market. No price per m² is invented.'
    };
  }

  return faqs;
}

function publishedBoth(left: MarketZone[], right: MarketZone[]): boolean {
  return left.some((zone) => zone.median_price_per_sqm > 0) && right.some((zone) => zone.median_price_per_sqm > 0);
}

export function universeSections(page: UniversePage, zones: MarketZone[]): { title: string; body: string }[] {
  const place = pagePlaceLabel(page);
  const scoped = zonesForPage(page, zones);
  const sections: { title: string; body: string }[] = [];

  if (page.template === 'guide' && page.cluster.includes('ancfcc')) {
    sections.push({
      title: page.lang === 'fr' ? 'Vérifier le titre avant le compromis' : 'Check the title before the preliminary contract',
      body:
        page.lang === 'fr'
          ? 'Demander le certificat de propriété ANCFCC, lire les inscriptions et distinguer un titre foncier d’une melkia. Le parcours diaspora reprend ces contrôles étape par étape.'
          : 'Request the ANCFCC ownership certificate, read the inscriptions, and distinguish a titled deed from a melkia. The diaspora journey repeats these checks step by step.'
    });
  }

  if (page.template === 'guide' && page.cluster.includes('buying-remotely-dubai')) {
    sections.push({
      title: page.lang === 'fr' ? 'Escrow, Trakheesi et transfert DLD' : 'Escrow, Trakheesi and DLD transfer',
      body:
        page.lang === 'fr'
          ? 'Un achat à distance à Dubaï passe par le compte séquestre RERA, la vérification du permis Trakheesi et le transfert DLD. Tivela ne remplace ni le courtier enregistré ni le trustee.'
          : 'A remote Dubai purchase goes through the RERA escrow account, Trakheesi permit checks and the DLD transfer. Tivela does not replace the registered broker or the trustee.'
    });
  }

  if (page.template === 'mortgage') {
    sections.push({
      title: page.lang === 'fr' ? 'Ce que la simulation ne promet pas' : 'What the simulation does not promise',
      body:
        page.lang === 'fr'
          ? 'Le simulateur estime une capacité et un coût. L’accord de crédit appartient à la banque. Pour un MRE, le compte en dirhams convertibles et l’Office des Changes restent des étapes distinctes.'
          : 'The simulator estimates capacity and cost. Credit approval belongs to the bank. For an MRE buyer, the convertible-dirham account and Office des Changes remain separate steps.'
    });
  }

  if (page.template === 'off-plan-city' && page.cluster.includes('dev-')) {
    sections.push({
      title: page.lang === 'fr' ? 'Promoteur et programmes publiés' : 'Developer and published programmes',
      body:
        page.lang === 'fr'
          ? `Cette page ne liste que les programmes réellement publiés liés à ${place}. Un promoteur sans stock publié n’apparaît pas comme une offre.`
          : `This page lists only programmes actually published for ${place}. A developer with no published stock is not shown as an offer.`
    });
  }

  if (!scoped.length) {
    sections.push({
      title: page.lang === 'fr' ? 'Couverture actuelle' : 'Current coverage',
      body: coverageLine(page, scoped)
    });
  }

  return sections;
}
