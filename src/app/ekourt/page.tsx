import type { Metadata } from "next";
import { EkourtSite } from "@/sections/ekourt/EkourtSite";
import { ekourtFxFor, ekourtFxSeed } from "@/sections/ekourt/ekourt-fx";

export const metadata: Metadata = {
  title: "EKOURT Pickleball | Website concept by KRIV",
  description: "Four indoor pickleball courts in Lapu-Lapu City. Website concept by KRIV Agency.",
  robots: { index: false, follow: false },
};

// Previews and local builds honour ?fx=<seed>; production shows the pinned (or first candidate) seed.
export default async function Ekourt({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const review = process.env.VERCEL_ENV !== "production";
  const query = await searchParams;
  // ?kit=tennis (review only) shows the same rolls with the tennis drawings, to check the layer for other sports clients.
  const kit = review && query.kit === "tennis" ? "tennis" : "pickleball";
  return <EkourtSite fx={ekourtFxFor(ekourtFxSeed(query.fx, review))} review={review} kit={kit} />;
}
