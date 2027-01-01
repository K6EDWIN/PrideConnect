import Image from "next/image";

const images = {
  "first-screen": "/images/imported/image_2.avif",
  "first-screen-2": "/images/imported/image_2.avif",
  "first-screen-3": "/images/imported/image_2.avif",
  "first-screen-4": "/images/imported/image_2.avif",
  "first-screen-5": "/images/imported/image_2.avif",
  "first-screen-6": "/images/imported/image_3.avif",
  "first-screen-7": "/images/imported/image_3.avif",
  "first-screen-8": "/images/imported/image_3.avif",
};

export function SiteImage({ name, alt = "", ...props }) {
  const src = images[name];
  if (!src) return null;

  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      fill
      sizes="100vw"
      priority={name === "first-screen"}
      quality={85}
    />
  );
}
