export function MixedHeading({
  as: Tag = 'h2',
  before,
  accent,
  after,
  className = '',
  accentClassName = 'text-cobalt'
}: {
  as?: 'h1' | 'h2' | 'h3' | 'p';
  before?: string;
  accent: string;
  after?: string;
  className?: string;
  accentClassName?: string;
}) {
  return (
    <Tag className={`font-display ${className}`}>
      {before ? <>{before} </> : null}
      <em className={`font-editorial ${accentClassName}`}>{accent}</em>
      {after ? <> {after}</> : null}
    </Tag>
  );
}
