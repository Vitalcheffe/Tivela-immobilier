import Image from 'next/image';

export const HERO_POSTER = process.env.NEXT_PUBLIC_HERO_VIDEO_POSTER || '/media/editorial/riad-pool.webp';
export const HERO_UAE_POSTER = '/media/editorial/dubai-marina.jpg';

export function HeroPoster() {
  return (
    <div className="absolute inset-0 grid grid-rows-2 bg-[#111111] md:grid-cols-2 md:grid-rows-1">
      <div className="relative min-h-full">
        <Image src={HERO_POSTER} alt="" fill priority fetchPriority="high" quality={45} sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        <span className="absolute bottom-5 start-5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-ink">Maroc</span>
      </div>
      <div className="relative min-h-full">
        <Image src={HERO_UAE_POSTER} alt="" fill priority quality={40} sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        <span className="absolute bottom-5 end-5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-ink">Émirats</span>
      </div>
    </div>
  );
}
