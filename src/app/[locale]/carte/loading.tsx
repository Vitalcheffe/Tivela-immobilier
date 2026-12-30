import { AtlasSkeleton } from '@/components/map/AtlasSkeleton';

export default function CarteLoading() {
  return (
    <div className="h-[calc(100dvh-12rem)] bg-[#eef1f5] md:h-[calc(100dvh-7rem)]">
      <AtlasSkeleton variant="map" />
    </div>
  );
}
