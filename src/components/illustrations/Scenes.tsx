import type { SVGProps } from 'react';

type SceneProps = SVGProps<SVGSVGElement> & { title?: string };

function Frame({ title, children, ...props }: SceneProps & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 320 220" fill="none" role="img" aria-label={title} {...props}>
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

export function BuyMoroccoScene(props: SceneProps) {
  return (
    <Frame title={props.title ?? 'Acheter au Maroc'} {...props}>
      <rect width="320" height="220" rx="20" fill="#F8FAFC" />
      <circle cx="258" cy="48" r="22" fill="#FDE68A" />
      <path d="M0 168c40-28 78-18 118-8 46 12 78-18 122-10 28 6 52 18 80 10v60H0v-52Z" fill="#DBEAFE" />
      <rect x="38" y="92" width="118" height="78" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <path d="M30 96 97 48l67 48" stroke="#0F172A" strokeWidth="2" fill="#E8F0FF" />
      <rect x="78" y="122" width="28" height="48" rx="2" fill="#0B5FFF" />
      <rect x="50" y="112" width="20" height="18" rx="2" fill="#BFDBFE" />
      <rect x="116" y="112" width="20" height="18" rx="2" fill="#BFDBFE" />
      <circle cx="214" cy="128" r="28" fill="#FDE68A" />
      <rect x="198" y="150" width="32" height="42" rx="10" fill="#0F172A" />
      <circle cx="248" cy="136" r="22" fill="#FECACA" />
      <rect x="234" y="154" width="28" height="38" rx="10" fill="#1D4ED8" />
      <path d="M206 168c8 10 20 10 28 0" stroke="#0F172A" strokeWidth="2" />
      <rect x="176" y="176" width="18" height="10" rx="2" fill="#F59E0B" />
    </Frame>
  );
}

export function InvestDubaiScene(props: SceneProps) {
  return (
    <Frame title={props.title ?? 'Investir à Dubaï'} {...props}>
      <rect width="320" height="220" rx="20" fill="#F8FAFC" />
      <rect x="28" y="78" width="36" height="102" fill="#0F172A" />
      <rect x="72" y="48" width="42" height="132" fill="#1E3A8A" />
      <rect x="122" y="28" width="28" height="152" fill="#0B5FFF" />
      <rect x="158" y="64" width="50" height="116" fill="#0F172A" />
      <rect x="216" y="88" width="34" height="92" fill="#334155" />
      <rect x="80" y="62" width="8" height="8" fill="#FDE68A" />
      <rect x="96" y="62" width="8" height="8" fill="#FDE68A" />
      <rect x="80" y="80" width="8" height="8" fill="#FDE68A" />
      <rect x="130" y="44" width="8" height="8" fill="#FFFFFF" />
      <rect x="168" y="80" width="10" height="10" fill="#93C5FD" />
      <rect x="186" y="80" width="10" height="10" fill="#93C5FD" />
      <circle cx="78" cy="168" r="20" fill="#FECACA" />
      <rect x="64" y="184" width="28" height="24" rx="8" fill="#0B5FFF" />
      <rect x="250" y="150" width="42" height="28" rx="6" fill="#ECFDF5" stroke="#047857" />
      <path d="M258 164h26M258 170h18" stroke="#047857" strokeWidth="2" />
    </Frame>
  );
}

export function StudioScene(props: SceneProps) {
  return (
    <Frame title={props.title ?? 'Tivela Studio IA'} {...props}>
      <rect width="320" height="220" rx="20" fill="#F8FAFC" />
      <rect x="36" y="36" width="168" height="118" rx="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <rect x="48" y="50" width="144" height="78" rx="6" fill="#E8F0FF" />
      <rect x="60" y="64" width="70" height="8" rx="4" fill="#0B5FFF" />
      <rect x="60" y="80" width="110" height="6" rx="3" fill="#93C5FD" />
      <rect x="60" y="94" width="88" height="6" rx="3" fill="#BFDBFE" />
      <circle cx="236" cy="78" r="34" fill="#0F172A" />
      <circle cx="236" cy="70" r="12" fill="#FDE68A" />
      <rect x="214" y="90" width="44" height="28" rx="12" fill="#1D4ED8" />
      <rect x="86" y="164" width="148" height="28" rx="14" fill="#0B5FFF" />
      <circle cx="112" cy="178" r="5" fill="#FFFFFF" />
      <circle cx="160" cy="178" r="5" fill="#FFFFFF" />
      <circle cx="208" cy="178" r="5" fill="#FFFFFF" />
    </Frame>
  );
}

export function ConciergeScene(props: SceneProps) {
  return (
    <Frame title={props.title ?? 'Concierge IA'} {...props}>
      <rect width="320" height="220" rx="20" fill="#F8FAFC" />
      <circle cx="118" cy="86" r="36" fill="#FECACA" />
      <rect x="86" y="118" width="64" height="58" rx="18" fill="#0B5FFF" />
      <rect x="168" y="48" width="112" height="72" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
      <rect x="184" y="66" width="72" height="8" rx="4" fill="#0F172A" />
      <rect x="184" y="84" width="52" height="8" rx="4" fill="#94A3B8" />
      <rect x="168" y="132" width="112" height="52" rx="16" fill="#E8F0FF" />
      <rect x="184" y="150" width="80" height="8" rx="4" fill="#0B5FFF" />
      <rect x="184" y="166" width="48" height="8" rx="4" fill="#93C5FD" />
    </Frame>
  );
}

export function EmptySearchScene(props: SceneProps) {
  return (
    <Frame title={props.title ?? 'Aucun résultat'} {...props}>
      <rect width="320" height="220" rx="20" fill="#F8FAFC" />
      <circle cx="148" cy="96" r="46" stroke="#0F172A" strokeWidth="6" fill="#FFFFFF" />
      <path d="M182 130 214 164" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" />
      <path d="M128 96h40M148 76v40" stroke="#0B5FFF" strokeWidth="4" strokeLinecap="round" />
      <rect x="78" y="176" width="164" height="12" rx="6" fill="#E2E8F0" />
    </Frame>
  );
}

export function NeighborhoodScene(props: SceneProps) {
  return (
    <Frame title={props.title ?? 'Quartier'} {...props}>
      <rect width="320" height="220" rx="20" fill="#F8FAFC" />
      <path d="M20 170c50-40 90-20 130-36 40-16 80-8 150 20v46H20v-30Z" fill="#DBEAFE" />
      <rect x="48" y="108" width="54" height="62" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <rect x="118" y="78" width="70" height="92" fill="#0B5FFF" />
      <rect x="204" y="118" width="62" height="52" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <circle cx="86" cy="92" r="16" fill="#86EFAC" />
      <circle cx="230" cy="96" r="18" fill="#86EFAC" />
      <rect x="132" y="96" width="12" height="12" fill="#FDE68A" />
      <rect x="154" y="96" width="12" height="12" fill="#FDE68A" />
    </Frame>
  );
}

export function OffPlanScene(props: SceneProps) {
  return (
    <Frame title={props.title ?? 'Off-plan'} {...props}>
      <rect width="320" height="220" rx="20" fill="#F8FAFC" />
      <rect x="70" y="70" width="180" height="110" rx="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <path d="M70 110h180M130 70v110M190 70v110" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="86" y="84" width="28" height="16" fill="#E8F0FF" />
      <rect x="146" y="124" width="28" height="16" fill="#E8F0FF" />
      <rect x="206" y="84" width="28" height="16" fill="#0B5FFF" />
      <rect x="42" y="168" width="18" height="28" fill="#F59E0B" />
      <rect x="64" y="150" width="18" height="46" fill="#0F172A" />
      <circle cx="248" cy="52" r="18" fill="#FDE68A" />
    </Frame>
  );
}
