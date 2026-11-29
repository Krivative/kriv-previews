import type { Metadata } from "next";
import { EkourtSite } from "@/sections/ekourt/EkourtSite";
import { ekourtCourtsBg, ekourtFxFor, ekourtFxSeed } from "@/sections/ekourt/ekourt-fx";

export const metadata: Metadata = {
  metadataBase: new URL("https://kriv.agency"),
  title: "EKOURT Pickleball | Website concept by KRIV",
  description: "Four indoor pickleball courts in Lapu-Lapu City. Website concept by KRIV Agency.",
  robots: { index: false, follow: false },
  icons: { icon: [{ url: "/for/ekourt/icon-32.png", sizes: "32x32" }, { url: "/for/ekourt/icon-192.png", sizes: "192x192" }], apple: "/for/ekourt/icon-192.png" },
  openGraph: { images: [{ url: "/for/ekourt/og-card.png", width: 1920, height: 1080 }] },
};

// Previews and local builds honour ?fx=<seed>; production shows the pinned (or first candidate) seed.
export default async function Ekourt({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const review = process.env.VERCEL_ENV !== "production";
  const query = await searchParams;
  // ?kit=tennis (review only) shows the same rolls with the tennis drawings, to check the layer for other sports clients.
  const kit = review && query.kit === "tennis" ? "tennis" : "pickleball";
  const fx = ekourtFxFor(ekourtFxSeed(query.fx, review));
  const cbg = ekourtCourtsBg(query.cbg, review);
  return <EkourtSite fx={cbg ? { ...fx, courtsBg: cbg } : fx} review={review} kit={kit} />;
}
