import Image from "next/image";
import styles from "@/app/home.module.css";

const platforms = [
  { name: "Shopify", src: "shopify", width: 130, height: 37 },
  { name: "WooCommerce", src: "woo", width: 90, height: 23 },
  { name: "Wix", src: "wix", width: 72, height: 28 },
  { name: "BigCommerce", src: "bigcommerce", width: 166, height: 37 },
  { name: "SHOPLINE", src: "shopline", width: 125, height: 20 },
  { name: "Shoplazza", src: "shoplazza", width: 120, height: 28, href: "https://www.shoplazza.com/" },
  { name: "DHgate", src: "dhgate", width: 118, height: 22 },
  { name: "Shopee", src: "shopee", width: 110, height: 35 },
  { name: "Cafe24", src: "cafe24", width: 112, height: 20 },
];

export default function PlatformList() {
  return (
    <section className={`portal-width ${styles.platforms}`} aria-label="Platforms">
      <p>Store platforms and marketplaces</p>
      <ul>
        {platforms.map(({ name, src, width, height, href }) => {
          const logo = (
            <Image
              unoptimized
              src={`/platforms/${src}.svg`}
              width={width}
              height={height}
              alt={name}
            />
          );
          return <li key={src}>{href ? <a href={href}>{logo}</a> : logo}</li>;
        })}
      </ul>
    </section>
  );
}
