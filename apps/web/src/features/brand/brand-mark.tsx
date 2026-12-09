import Image from "next/image";

const MARKS = {
  imagotipo: { src: "/brand/imagotipo.svg", width: 744, height: 612 },
  monograma: { src: "/brand/monograma.svg", width: 624, height: 527 },
  logotipo: { src: "/brand/logotipo.svg", width: 704, height: 115 },
} as const;

export type BrandMarkVariant = keyof typeof MARKS;

interface BrandMarkProps {
  variant?: BrandMarkVariant;
  className?: string;
  priority?: boolean;
  alt?: string;
}

// Los SVG conservan el arte original; solo se recortó el lienzo al área visible.
export function BrandMark({
  variant = "imagotipo",
  className,
  priority = false,
  alt = "Margret Ayala",
}: BrandMarkProps) {
  const mark = MARKS[variant];

  return (
    <Image
      src={mark.src}
      alt={alt}
      width={mark.width}
      height={mark.height}
      priority={priority}
      unoptimized
      className={className}
    />
  );
}
