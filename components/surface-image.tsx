"use client";

import Image from "next/image";
import { useState } from "react";

type SurfaceImageProps = {
  alt: string;
  className?: string;
  priority?: boolean;
  sizes: string;
  src: string;
};

export function SurfaceImage({ alt, className, priority = false, sizes, src }: SurfaceImageProps) {
  const [imageSrc, setImageSrc] = useState(src);
  return <Image alt={alt} className={className} fill onError={() => setImageSrc("/images/surface-fallback.svg")} priority={priority} sizes={sizes} src={imageSrc} />;
}
