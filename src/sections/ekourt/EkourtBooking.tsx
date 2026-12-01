"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import s from "./ekourt.module.css";

// Court booking for the EKOURT concept (Kriv, 29 Nov 2026: "include all the current features live on pickleball.kriv.agency
// and www.ekourt.co ... based on what we see and can be interacted"). Built from what both sites show:
//   ekourt.co/book: court picker, month calendar up to 12 months ahead, hourly 8am–12am, weekday ₱450 until 4pm · ₱500 after,
//   weekend ₱500 · ₱550, several hours (gaps allowed; adjacent hours grouped into one reservation), summary, name, GCash QR
//   and receipt upload.
//   pickleball.kriv.agency: member one-hour hold, cancellation waitlist, my bookings with cancel, membership, and the venue
//   admin demo (schedule, walk-ins and blocks, reports, POS, promos, revenue calculator), opened from here.
// A demo: everything stays in this browser, no money or payment details are collected.

const KEY = "ek-concept-booking-v1";
const COURTS = [1, 2, 3, 4];
const HOURS = Array.from({ length: 16 }, (_, i) => 8 + i); // 8am … 11pm starts (last hour ends at 12am)
const DAY = 86400000;
type Pay = "gcash" | "bank" | "card" | "hold";
type Booking = { id: string; court: number; date: string; hours: number[]; name: string; pay: Pay; total: number; status: string; holdUntil?: number; receipt?: string };
type Store = { bookings: Booking[]; waitlist: { court: number; date: string; hour: number }[]; member: boolean };

const iso = (d: Date) => d.toISOString().slice(0, 10);
const manilaToday = () => { const n = new Date(Date.now() + 8 * 3600000); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate())); };
const weekend = (date: string) => { const d = new Date(date + "T00:00:00Z").getUTCDay(); return d === 0 || d === 6; };
const rate = (date: string, h: number) => (weekend(date) ? (h < 16 ? 500 : 550) : h < 16 ? 450 : 500);
const clock = (h: number) => `${h % 12 || 12}${h % 24 < 12 ? "am" : "pm"}`;
const peso = (n: number) => "₱" + n.toLocaleString("en-PH");
const groups = (hours: number[]) => { const out: [number, number][] = []; for (const h of [...hours].sort((a, b) => a - b)) { const g = out[out.length - 1]; if (g && g[1] === h) g[1] = h + 1; else out.push([h, h + 1]); } return out; };
const sample = (court: number, date: string, h: number) => { const n = Number(date.replaceAll("-", "")); return (h * 7 + court * 13 + n) % 9 < 2; }; // sample bookings so the grid looks real
const newId = () => Math.random().toString(36).slice(2, 8);
const inAnHour = () => Date.now() + 3600000;
const load = (): Store => { try { return { bookings: [], waitlist: [], member: false, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return { bookings: [], waitlist: [], member: false }; } };

export function EkourtBooking() {
  const today = useMemo(() => manilaToday(), []);
  const [now, setNow] = useState(0);
  const [store, setStore] = useState<Store>({ bookings: [], waitlist: [], member: false });
  const [court, setCourt] = useState(1);
  const [month, setMonth] = useState(() => new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)));
  const [date, setDate] = useState(iso(today));
  const [picked, setPicked] = useState<number[]>([]);
  const [name, setName] = useState("");
  const [step, setStep] = useState<"pick" | "pay" | "done">("pick");
  const [pay, setPay] = useState<Pay>("gcash");
  const [receipt, setReceipt] = useState<string>("");
  const [note, setNote] = useState("");
  const [admin, setAdmin] = useState<"" | "admin" | "membership">("");
  const dlg = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // browser storage is read after hydration so the server and first client render match
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStore(load()); setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  const save = (next: Store) => { setStore(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* still usable in memory */ } };
  useEffect(() => { const d = dlg.current; if (!d) return; if (admin && !d.open) d.showModal(); if (!admin && d.open) d.close(); }, [admin]);
  useEffect(() => { // the embedded demo asks to close when its own panel closes
    const onMsg = (e: MessageEvent) => { if (e.origin === location.origin && e.data === "ek-close") setAdmin(""); };
    addEventListener("message", onMsg); return () => removeEventListener("message", onMsg);
  }, []);
  useEffect(() => { // expired holds release themselves
    const t = setInterval(() => { const now = Date.now(), s0 = load(); const kept = s0.bookings.filter((b) => !(b.pay === "hold" && b.holdUntil && b.holdUntil < now)); if (kept.length !== s0.bookings.length) save({ ...s0, bookings: kept }); }, 30000);
    return () => clearInterval(t);
  }, []);

  const taken = (c: number, d: string, h: number) => sample(c, d, h) || store.bookings.some((b) => b.court === c && b.date === d && b.hours.includes(h));
  const past = (d: string, h: number) => { if (d > iso(today)) return false; if (d < iso(today)) return true; return now > 0 && h <= new Date(now + 8 * 3600000).getUTCHours(); };
  const total = picked.reduce((n, h) => n + rate(date, h), 0);
  const maxMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 12, 1));
  const days = useMemo(() => { const first = month.getUTCDay(), n = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate(); return [...Array(first).fill(null), ...Array.from({ length: n }, (_, i) => new Date(month.getTime() + i * DAY))]; }, [month]);
  const limit = iso(new Date(today.getTime() + 365 * DAY));

  const toggle = (h: number) => { setNote(""); setPicked((p) => (p.includes(h) ? p.filter((x) => x !== h) : [...p, h])); };
  const confirm = () => {
    if (pay === "hold" && !store.member) { setNote("Holds are for members. Activate the demo membership first."); return; }
    if (pay === "gcash" && !receipt) { setNote("Upload the GCash receipt to reserve (any image works in this demo)."); return; }
    const b: Booking = { id: newId(), court, date, hours: [...picked].sort((a, c) => a - c), name: name.trim(), pay, total, receipt: receipt || undefined,
      status: pay === "hold" ? "Held for one hour" : pay === "gcash" ? "Receipt sent · awaiting desk check" : "Paid (demo)", holdUntil: pay === "hold" ? inAnHour() : undefined };
    save({ ...store, bookings: [...store.bookings, b] }); setStep("done"); setPicked([]); setReceipt("");
  };
  const cancel = (b: Booking) => {
    const freed = store.waitlist.filter((w) => w.court === b.court && w.date === b.date && b.hours.includes(w.hour));
    save({ ...store, bookings: store.bookings.filter((x) => x.id !== b.id), waitlist: store.waitlist.filter((w) => !freed.includes(w)) });
    setNote(freed.length ? `Good news for the waitlist: Court ${b.court}, ${b.date} at ${clock(freed[0].hour)} just opened.` : "Booking cancelled. The hours are open again.");
  };
  const wait = (h: number) => { save({ ...store, waitlist: [...store.waitlist, { court, date, hour: h }] }); setNote(`You're on the waitlist for Court ${court} at ${clock(h)}. We'll show it here if it opens.`); };
  const mine = store.bookings.filter((b) => b.date >= iso(today)).sort((a, b) => (a.date + a.hours[0]).localeCompare(b.date + b.hours[0]));

  return <div className={s.booker}>
    <div className={s.bookCols}>
      <div className={s.bookMain}>
        <fieldset className={s.courtPick}><legend>Court <small>4 indoor courts · USAPA standard</small></legend>
          {COURTS.map((c) => <button key={c} type="button" aria-pressed={court === c} onClick={() => { setCourt(c); setPicked([]); }}><strong>Court {c}</strong><small>Indoor acrylic</small></button>)}
        </fieldset>

        <div className={s.cal}>
          <div className={s.calHead}>
            <strong>Date</strong><small>Up to 12 months ahead</small>
            <span className={s.calNav}>
              <button type="button" aria-label="Previous month" disabled={month <= new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1))} onClick={() => setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() - 1, 1)))}>‹</button>
              <span>{month.toLocaleDateString("en-PH", { month: "long", year: "numeric", timeZone: "UTC" })}</span>
              <button type="button" aria-label="Next month" disabled={month >= maxMonth} onClick={() => setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1)))}>›</button>
            </span>
          </div>
          <div className={s.calGrid} role="group" aria-label="Pick a date">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d} className={s.calDow}>{d}</span>)}
            {days.map((d, i) => d ? <button key={i} type="button" aria-pressed={iso(d) === date} disabled={iso(d) < iso(today) || iso(d) > limit} data-today={iso(d) === iso(today) || undefined}
              aria-label={d.toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }) + (iso(d) === iso(today) ? ", today" : "")}
              onClick={() => { setDate(iso(d)); setPicked([]); }}>{d.getUTCDate()}</button> : <span key={i} />)}
          </div>
        </div>

        <div className={s.slotsHead}><strong>Time</strong><small>Weekdays ₱450 until 4pm · ₱500 after · Weekends ₱500 until 4pm · ₱550 after</small></div>
        <div className={s.slotGrid}>
          {HOURS.map((h) => {
            const busy = taken(court, date, h), gone = past(date, h), on = picked.includes(h), waiting = store.waitlist.some((w) => w.court === court && w.date === date && w.hour === h);
            return <button key={h} type="button" aria-pressed={on} disabled={gone || (busy && waiting)} data-busy={busy || undefined}
              onClick={() => (busy ? wait(h) : toggle(h))} title={busy ? "Booked · tap to join the waitlist" : undefined}>
              <strong>{clock(h)}</strong><small>{gone ? "Past" : busy ? (waiting ? "On waitlist" : "Booked · waitlist") : peso(rate(date, h))}</small>
            </button>;
          })}
        </div>
        <p className={s.bookNote} role="status">{note || "Tap any open hours. Gaps are fine; adjacent hours are grouped into one reservation."}</p>
      </div>

      <aside className={s.summary} aria-label="Your booking">
        <h3>Your booking</h3>
        <dl>
          <div><dt>Court</dt><dd>Court {court}</dd></div>
          <div><dt>Date</dt><dd>{new Date(date + "T00:00:00Z").toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })}</dd></div>
          <div><dt>Time</dt><dd>{picked.length ? groups(picked).map(([a, b]) => `${clock(a)}–${clock(b)}`).join(", ") : "Tap a time"}</dd></div>
          <div><dt>Hours</dt><dd>{picked.length || "—"}</dd></div>
          <div className={s.sumTotal}><dt>Total</dt><dd>{picked.length ? peso(total) : "—"}</dd></div>
        </dl>
        {step === "pick" && <>
          <label className={s.field}>Your name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" /></label>
          <button type="button" className={s.pill} disabled={!picked.length || !name.trim()} onClick={() => { setStep("pay"); setNote(""); }}>Continue to payment</button>
          <p className={s.tiny}>Payment by GCash reserves the court. Members can hold a court for one hour and pay later.</p>
        </>}
        {step === "pay" && <>
          <fieldset className={s.payPick}><legend>How to reserve</legend>
            {([["gcash", "GCash", "Scan the QR, then upload your receipt"], ["bank", "Bank transfer", "Simulated in this demo"], ["card", "Credit or debit card", "Simulated in this demo"], ["hold", "Hold for one hour", "Members only · pay later"]] as const).map(([v, t, d]) =>
              <label key={v}><input type="radio" name="pay" checked={pay === v} onChange={() => setPay(v)} /><span><strong>{t}</strong><small>{d}</small></span></label>)}
          </fieldset>
          {pay === "gcash" && <div className={s.qr}>
            <div className={s.qrBox} aria-label="GCash QR placeholder">GCash QR<small>EKOURT&apos;s real QR goes here</small></div>
            <label className={s.field}>Upload receipt<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setReceipt(String(r.result)); r.readAsDataURL(f); }} /></label>
            {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of the uploaded file (data URL) */}
            {receipt && <img src={receipt} alt="Your uploaded receipt" className={s.receipt} />}
          </div>}
          {pay === "hold" && !store.member && <button type="button" className={s.ghostDark} onClick={() => save({ ...store, member: true })}>Use demo membership</button>}
          <div className={s.payActions}><button type="button" className={s.pill} onClick={confirm}>{pay === "hold" ? "Place one-hour hold" : "Reserve court"}</button><button type="button" className={s.ghostDark} onClick={() => setStep("pick")}>Back</button></div>
          <p className={s.tiny}>Demo only: no money or payment details are collected.</p>
        </>}
        {step === "done" && <><p className={s.done}>Reserved. See it under My bookings.</p><button type="button" className={s.ghostDark} onClick={() => setStep("pick")}>Book more time</button></>}
      </aside>
    </div>

    <div className={s.mine}>
      <h3>My bookings {store.member && <small className={s.memberTag}>Member</small>}</h3>
      {mine.length ? <ul>{mine.map((b) => <li key={b.id}>
        <span><strong>Court {b.court}</strong> · {b.date} · {groups(b.hours).map(([a, c]) => `${clock(a)}–${clock(c)}`).join(", ")} · {peso(b.total)}<small>{b.status}{b.holdUntil ? ` until ${new Date(b.holdUntil).toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })}` : ""}</small></span>
        <button type="button" className={s.ghostDark} onClick={() => cancel(b)}>{b.pay === "hold" ? "Release hold" : "Cancel"}</button>
      </li>)}</ul> : <p className={s.tiny}>No bookings yet in this browser.</p>}
      <div className={s.payActions}>
        <button type="button" className={s.limeAction} onClick={() => setAdmin("membership")}>Membership</button>
        <button type="button" className={s.limeAction} onClick={() => setAdmin("admin")}>Venue admin demo</button>
      </div>
    </div>

    <dialog ref={dlg} className={s.adminDlg} onClose={() => setAdmin("")} aria-label="Venue demo">
      <button type="button" className={s.dlgClose} onClick={() => setAdmin("")} aria-label="Close">×</button>
      {admin && <iframe src={`/for/ekourt/venue-demo.html#${admin}`} title="EKOURT venue demo: schedule, reports, point of sale, promotions, membership" />}
    </dialog>
  </div>;
}
