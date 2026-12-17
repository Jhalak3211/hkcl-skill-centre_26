export default function SectionHeading({
  title,
  intro,
  eyebrow,
  as: Tag = 'h2',
  id,
  className = '',
  size = 'md',
  onDark = false,
}) {
  const sizeClass =
    size === 'lg' ? 'text-3xl sm:text-4xl lg:text-5xl' : 'text-2xl sm:text-3xl lg:text-4xl';

  return (
    <div className={`max-w-3xl ${className}`}>
      {eyebrow && (
        <p
          className={`mb-2.5 text-xs font-semibold uppercase tracking-[0.16em] ${
            onDark ? 'text-[#F4E9DF]/85' : 'text-[#31869B]'
          }`}
        >
          {eyebrow}
        </p>
      )}
      <Tag
        id={id}
        className={`font-semibold tracking-tight ${sizeClass} ${
          onDark ? 'text-[#FAF7F3]' : 'text-[#252E30]'
        }`}
      >
        {title}
      </Tag>
      {intro && (
        <p
          className={`mt-3 text-base leading-relaxed sm:text-lg ${
            onDark ? 'text-[#F4E9DF]/90' : 'text-[#526063]'
          }`}
        >
          {intro}
        </p>
      )}
    </div>
  );
}
