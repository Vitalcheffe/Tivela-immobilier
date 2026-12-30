import { AtlasSkeleton } from '@/components/map/AtlasSkeleton';

export default function CarteLoading() {
  return (
    <div className="h-[calc(100dvh-6.25rem)] bg-[#eef1f5]">
      <AtlasSkeleton variant="map" />
    </div>
  );
}
