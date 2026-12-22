"use client";

import { useCallback, useEffect, useId, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";

type Props = {
  brand: string;
  postTitle: string;
  whatsappNumber: string;
  accent?: string;
  heading?: string;
  subheading?: string;
  trustLine?: string;
  ctaLabel?: string;
  directCtaLabel?: string;
  reopenLabel?: string;
  delayMs?: number;
};

/** High-converting, dismissible consultation prompt shown after 4s on ABCD Health blog pages. */
export default function BlogLeadPopup({
  brand,
  postTitle,
  whatsappNumber,
  accent = "#1d4ed8",
  heading = "Struggling With Stubborn Weight, Sugar, or Fatty Liver?",
  subheading = "Understand your ABCD metabolic risk stage and get doctor-guided next steps from Dr. Ashish Kalla's clinical team.",
  trustLine = "Evidence-Based ABCD Care · 100% Confidential · Fast WhatsApp Reply",
  ctaLabel = "Get ABCD Guidance on WhatsApp ↗",
  directCtaLabel = "Chat Directly on WhatsApp",
  reopenLabel = "Check Metabolic Care",
  delayMs = 4000,
}: Props) {
  const id = useId();
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<"hidden" | "popup" | "reopen">("hidden");
  const storageKey = `blog-enquiry-prompt:${brand}:v2`;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(storageKey) === "seen") {
        const timer = window.setTimeout(() => setMode("reopen"), 0);
        return () => window.clearTimeout(timer);
      }
    } catch { /* Storage can be unavailable in private browsing. */ }
    const timer = window.setTimeout(() => setMode("popup"), delayMs);
    return () => window.clearTimeout(timer);
  }, [storageKey, delayMs]);

  const markSeen = useCallback(() => {
    try { sessionStorage.setItem(storageKey, "seen"); } catch { /* Ignore storage errors. */ }
  }, [storageKey]);

  const dismiss = useCallback(() => {
    markSeen();
    setMode("reopen");
  }, [markSeen]);

  useEffect(() => {
    if (mode !== "popup") return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mode, dismiss]);

  useEffect(() => {
    if (mode !== "popup") return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [mode]);

  function openWhatsApp(message: string) {
    const url = `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    else window.location.assign(url);
    markSeen();
    setMode("reopen");
  }

  function handleDirectWhatsApp() {
    const message = [
      `Hi ${brand} team,`,
      `I was just reading "${postTitle}" (${window.location.href}) and would like clinical guidance on metabolic / ABCD care.`,
    ].join("\n");
    openWhatsApp(message);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") || "").trim();
    const phone = String(fields.get("phone") || "").replace(/\D/g, "");
    const nameInput = form.elements.namedItem("name") as HTMLInputElement | null;
    const phoneInput = form.elements.namedItem("phone") as HTMLInputElement | null;
    nameInput?.setCustomValidity("");
    phoneInput?.setCustomValidity("");
    if (!name) {
      nameInput?.setCustomValidity("Please enter your name.");
      form.reportValidity();
      return;
    }
    if (phone.length < 10 || phone.length > 13) {
      phoneInput?.setCustomValidity("Enter a valid 10-digit mobile number.");
      form.reportValidity();
      return;
    }
    const message = [
      `*${brand} — Metabolic Care Enquiry*`,
      `*Article:* ${postTitle}`,
      `*Name:* ${name}`,
      `*Phone:* ${phone}`,
      `*Page:* ${window.location.href}`,
      "Please share doctor-guided next steps for my ABCD assessment.",
    ].join("\n");
    openWhatsApp(message);
  }

  if (!mounted || mode === "hidden") return null;

  if (mode === "reopen") return createPortal(
    <button
      type="button"
      onClick={() => setMode("popup")}
      style={{
        position: "fixed",
        bottom: 20,
        left: 20,
        zIndex: 2147483645,
        border: 0,
        borderRadius: 999,
        padding: "12px 18px",
        background: "#0f172a",
        color: "#fff",
        fontWeight: 700,
        fontSize: 13.5,
        boxShadow: "0 10px 28px rgba(15, 23, 42, 0.28)",
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <span style={{ width: 8, height: 8, borderRadius: 999, background: "#3b82f6" }} />
      {reopenLabel}
    </button>,
    document.body,
  );

  return createPortal(
    <div
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) dismiss(); }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2147483646,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        padding: 16,
        background: "rgba(15, 23, 42, 0.72)",
        backdropFilter: "blur(4px)",
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        style={{
          width: "100%",
          maxWidth: 460,
          maxHeight: "calc(100dvh - 32px)",
          overflowY: "auto",
          boxSizing: "border-box",
          position: "relative",
          borderRadius: 16,
          background: "#fff",
          padding: "28px 26px 24px",
          boxShadow: "0 28px 80px rgba(15, 23, 42, 0.36)",
          borderTop: `4px solid ${accent}`,
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close consultation prompt"
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            width: 34,
            height: 34,
            border: 0,
            borderRadius: 999,
            background: "#f1f5f9",
            color: "#0f172a",
            fontSize: 20,
            lineHeight: 1,
            cursor: "pointer",
          }}
        >
          ×
        </button>

        <div style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "#eff6ff", color: accent, fontSize: 11, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", padding: "5px 11px", borderRadius: 6, marginBottom: 12 }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: "#16a34a" }} />
          {brand} · Clinical Desk
        </div>

        <h2 id={`${id}-title`} style={{ color: "#0f172a", fontSize: 24, lineHeight: 1.2, margin: "0 24px 10px 0", fontWeight: 800, letterSpacing: "-0.02em" }}>
          {heading}
        </h2>
        <p style={{ color: "#475569", fontSize: 14.5, lineHeight: 1.55, margin: "0 0 16px" }}>
          {subheading}
        </p>

        <button
          type="button"
          onClick={handleDirectWhatsApp}
          style={{
            width: "100%",
            border: 0,
            borderRadius: 10,
            background: "#16803c",
            color: "#fff",
            padding: "14px 18px",
            fontSize: 15,
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 9,
            boxShadow: "0 8px 20px rgba(22, 128, 60, 0.24)",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.52 3.49A11.8 11.8 0 0 0 12.08 0C5.5 0 .15 5.35.15 11.93c0 2.1.55 4.15 1.59 5.95L.05 24l6.27-1.64a11.93 11.93 0 0 0 5.75 1.46h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.18-3.49-8.4zm-8.44 18.31h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.87 9.87 0 0 1-1.52-5.27C2.19 6.46 6.63 2.02 12.09 2.02a9.83 9.83 0 0 1 7 2.9 9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.91 9.88zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.09 4.49.71.31 1.27.49 1.7.63.71.23 1.36.19 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z" />
          </svg>
          {directCtaLabel}
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "16px 0 14px", color: "#94a3b8", fontSize: 11.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".08em" }}>
          <span style={{ flex: 1, height: 1, background: "#e2e8f0" }} />
          or request a callback
          <span style={{ flex: 1, height: 1, background: "#e2e8f0" }} />
        </div>

        <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
            <div>
              <label htmlFor={`${id}-name`} style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 4 }}>Your name</label>
              <input id={`${id}-name`} name="name" type="text" autoComplete="name" required maxLength={80} placeholder="Full name" onInput={(event) => event.currentTarget.setCustomValidity("")}
                style={{ width: "100%", boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: 8, padding: "11px 13px", color: "#0f172a", background: "#f8fafc", fontSize: 15 }} />
            </div>
            <div>
              <label htmlFor={`${id}-phone`} style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 4 }}>Mobile number</label>
              <input id={`${id}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" required minLength={10} maxLength={16} placeholder="10-digit mobile" onInput={(event) => event.currentTarget.setCustomValidity("")}
                style={{ width: "100%", boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: 8, padding: "11px 13px", color: "#0f172a", background: "#f8fafc", fontSize: 15 }} />
            </div>
          </div>
          <button
            type="submit"
            style={{
              border: 0,
              borderRadius: 8,
              background: accent,
              color: "#fff",
              padding: "13px 18px",
              marginTop: 4,
              fontSize: 14.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {ctaLabel}
          </button>
          <p style={{ color: "#64748b", fontSize: 12, lineHeight: 1.45, margin: "2px 0 0", textAlign: "center" }}>
            {trustLine}
          </p>
        </form>
      </section>
    </div>,
    document.body,
  );
}
