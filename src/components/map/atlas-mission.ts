import type { Localized } from './zones';

export type LightMood = 'dawn' | 'day' | 'dusk' | 'night';

export interface TourStop {
  id: string;
  market: 'MA' | 'AE';
  place: string;
  lng: number;
  lat: number;
  zoom: number;
  title: Localized;
  note: Localized;
}

/** Signature corridor stops. Coordinates come from the zone catalogue, not invented listings. */
export const TOUR_STOPS: TourStop[] = [
  {
    id: 'anfa-prestige',
    market: 'MA',
    place: 'casablanca',
    lng: -7.641,
    lat: 33.583,
    zoom: 15.2,
    title: { fr: 'Casa Anfa', en: 'Casa Anfa', ar: 'أنفا' },
    note: {
      fr: 'Médiane Tivela indicative autour du golf urbain et de CFC.',
      en: 'Indicative Tivela median around the urban golf and CFC.',
      ar: 'وسيط تيڤيلا الإرشادي حول الغولف الحضري والقطب المالي.'
    }
  },
  {
    id: 'bouskoura-golf',
    market: 'MA',
    place: 'casablanca',
    lng: -7.6486,
    lat: 33.4489,
    zoom: 14.8,
    title: { fr: 'Bouskoura Golf', en: 'Bouskoura Golf', ar: 'بوسكورة جولف' },
    note: {
      fr: 'Villa et golf, ticket familial à quinze minutes d’Anfa.',
      en: 'Villa and golf, a family ticket fifteen minutes from Anfa.',
      ar: 'فلل وغولف، تذكرة عائلية على بعد ربع ساعة من أنفا.'
    }
  },
  {
    id: 'gueliz',
    market: 'MA',
    place: 'marrakech',
    lng: -8.013,
    lat: 31.634,
    zoom: 15,
    title: { fr: 'Guéliz', en: 'Gueliz', ar: 'كيليز' },
    note: {
      fr: 'Centre contemporain de Marrakech, lecture appartement.',
      en: 'Marrakesh contemporary centre, apartment reading.',
      ar: 'مركز مراكش المعاصر، قراءة الشقق.'
    }
  },
  {
    id: 'downtown-dubai',
    market: 'AE',
    place: 'dubai',
    lng: 55.2744,
    lat: 25.1972,
    zoom: 15.3,
    title: { fr: 'Downtown Dubai', en: 'Downtown Dubai', ar: 'وسط مدينة دبي' },
    note: {
      fr: 'Médiane DLD indicative, ticket prime et liquidité élevée.',
      en: 'Indicative DLD median, prime ticket and high liquidity.',
      ar: 'وسيط دائرة الأراضي الإرشادي، تذكرة راقية وسيولة عالية.'
    }
  },
  {
    id: 'dubai-marina',
    market: 'AE',
    place: 'dubai',
    lng: 55.14,
    lat: 25.08,
    zoom: 15.1,
    title: { fr: 'Dubai Marina', en: 'Dubai Marina', ar: 'دبي مارينا' },
    note: {
      fr: 'Front de tours, demande locative internationale.',
      en: 'Tower waterfront, international rental demand.',
      ar: 'واجهة أبراج وطلب إيجاري دولي.'
    }
  },
  {
    id: 'saadiyat-island',
    market: 'AE',
    place: 'abu-dhabi',
    lng: 54.434,
    lat: 24.545,
    zoom: 14.6,
    title: { fr: 'Saadiyat Island', en: 'Saadiyat Island', ar: 'جزيرة السعديات' },
    note: {
      fr: 'Île culturelle d’Abu Dhabi, frais d’émirat inférieurs à Dubaï.',
      en: 'Abu Dhabi’s cultural island, emirate fees below Dubai.',
      ar: 'جزيرة أبوظبي الثقافية ورسوم أدنى من دبي.'
    }
  },
  {
    id: 'al-marjan-island',
    market: 'AE',
    place: 'ras-al-khaimah',
    lng: 55.742,
    lat: 25.678,
    zoom: 14.4,
    title: { fr: 'Al Marjan Island', en: 'Al Marjan Island', ar: 'جزيرة المرجان' },
    note: {
      fr: 'Corridor nord, prime de rareté en front de mer.',
      en: 'Northern corridor, seafront scarcity premium.',
      ar: 'الممر الشمالي وعلاوة الندرة على البحر.'
    }
  }
];

export const LIGHT_PRESETS: Record<
  LightMood,
  {
    sky: Record<string, string | number>;
    light: { anchor: 'map' | 'viewport'; color: string; intensity: number };
    building: string;
    overlay: string;
  }
> = {
  dawn: {
    sky: { 'sky-color': '#f7c7a8', 'horizon-color': '#f3e6d8', 'fog-color': '#eef1f5', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.5, 'fog-ground-blend': 0.2, 'atmosphere-blend': 0.8 },
    light: { anchor: 'map', color: '#ffd7b8', intensity: 0.45 },
    building: '#f4e6dc',
    overlay: 'linear-gradient(180deg, rgba(255,196,150,0.18), rgba(238,241,245,0))'
  },
  day: {
    sky: { 'sky-color': '#9ec9f5', 'horizon-color': '#eef1f5', 'fog-color': '#eef1f5', 'sky-horizon-blend': 0.5, 'horizon-fog-blend': 0.4, 'fog-ground-blend': 0.1, 'atmosphere-blend': 0.7 },
    light: { anchor: 'map', color: '#ffffff', intensity: 0.35 },
    building: '#f7f8fb',
    overlay: 'linear-gradient(180deg, rgba(158,201,245,0.08), rgba(238,241,245,0))'
  },
  dusk: {
    sky: { 'sky-color': '#f0a36b', 'horizon-color': '#f3d2c4', 'fog-color': '#efe4dc', 'sky-horizon-blend': 0.7, 'horizon-fog-blend': 0.55, 'fog-ground-blend': 0.25, 'atmosphere-blend': 0.85 },
    light: { anchor: 'map', color: '#ffb27a', intensity: 0.5 },
    building: '#efe0d4',
    overlay: 'linear-gradient(180deg, rgba(240,163,107,0.2), rgba(80,50,70,0.04))'
  },
  night: {
    sky: { 'sky-color': '#1b2440', 'horizon-color': '#2a3354', 'fog-color': '#1a2033', 'sky-horizon-blend': 0.4, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.4, 'atmosphere-blend': 0.9 },
    light: { anchor: 'map', color: '#9eb0d8', intensity: 0.22 },
    building: '#c9d3e6',
    overlay: 'linear-gradient(180deg, rgba(16,22,40,0.28), rgba(16,22,40,0.08))'
  }
};
