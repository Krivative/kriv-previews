import { notFound } from "next/navigation";
import { KitSheet } from "@/sections/SportsArsenal";
import s from "@/sections/ekourt/ekourt.module.css";

export const metadata = { title: "EKOURT kit close-ups | KRIV", robots: { index: false, follow: false } };

// Review only: the realistic ball, paddle and shirt drawings at full size (Kriv, 29 Nov 2026: "more realistic").
export default function KitPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <div className={s.page} style={{ padding: 24, background: "#e9efec" }}><KitSheet /></div>;
}
