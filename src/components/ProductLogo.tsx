import Image from "next/image";

const logos = {
  MerchPaz: {
    lockup: "/merchpaz/merchpaz-lockup-light.svg",
    mark: "/merchpaz/merchpaz-icon.svg",
    ratio: 288 / 64,
  },
  AgenPaz: {
    lockup: "/agenpaz/agenpaz-lockup-light.svg",
    mark: "/agenpaz/agenpaz-mark-light.svg",
    ratio: 256 / 64,
  },
};

type Product = keyof typeof logos;

export function ProductLogo({ product, height = 33 }: { product: Product; height?: number }) {
  const { lockup, ratio } = logos[product];
  return (
    <Image
      src={lockup}
      width={Math.round(height * ratio)}
      height={height}
      unoptimized
      alt={product}
    />
  );
}

// Use beside a visible product name so it is read only once.
export function ProductMark({ product }: { product: Product }) {
  return (
    <Image
      src={logos[product].mark}
      width={20}
      height={20}
      className="shrink-0"
      unoptimized
      alt=""
    />
  );
}
