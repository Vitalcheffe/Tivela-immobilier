import Image from 'next/image';

const POSTER = process.env.NEXT_PUBLIC_HERO_VIDEO_POSTER || '/media/editorial/dubai-aerial-mobile.webp';

export function HeroPoster() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#111111]">
      <Image src={POSTER} alt="" fill priority quality={40} sizes="100vw" className="object-cover" />
    </div>
  );
}
