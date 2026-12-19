import Image from "next/image";

/** Fills its parent (which must be position:relative with a size). Shows a tile when there is no photo. */
export function Photo({
  src,
  alt,
  sizes = "(max-width: 700px) 50vw, 25vw",
  priority = false,
  label,
}: {
  src: string | null | undefined;
  alt: string;
  sizes?: string;
  priority?: boolean;
  label?: string;
}) {
  if (!src) {
    return (
      <div className="ph" role="img" aria-label={alt}>
        <span>{(label ?? alt).slice(0, 2)}</span>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="photo" />;
}
