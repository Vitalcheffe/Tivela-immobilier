import Image from 'next/image';

export const HERO_POSTER = process.env.NEXT_PUBLIC_HERO_VIDEO_POSTER || '/media/editorial/dubai-aerial-mobile.webp';

export function HeroPoster() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#111111]">
      <Image src={HERO_POSTER} alt="" fill priority fetchPriority="high" quality={40} sizes="100vw" className="object-cover" />
    </div>
  );
}
