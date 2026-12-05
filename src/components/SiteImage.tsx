import Image, { type ImageProps } from "next/image";
export default function SiteImage({ alt, unoptimized = true, ...props }: ImageProps) {
  return <Image {...props} alt={alt} unoptimized={unoptimized} />;
}
