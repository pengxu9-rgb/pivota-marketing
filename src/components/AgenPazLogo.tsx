import Image from "next/image";

export function AgenPazLogo({ height = 33 }: { height?: number }) {
  return (
    <Image
      src="/agenpaz/agenpaz-lockup-light.svg"
      width={height * 4}
      height={height}
      unoptimized
      alt="AgenPaz"
    />
  );
}

// Use beside a visible AgenPaz label so the accessible name is read once.
export function AgenPazMark() {
  return (
    <Image
      src="/agenpaz/agenpaz-mark-light.svg"
      width={20}
      height={20}
      className="shrink-0"
      unoptimized
      alt=""
    />
  );
}
