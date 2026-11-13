"use client";

import { useState, type FormEvent, type ReactNode } from "react";

const LABELS: Record<string, string> = {
  firstName: "First name", lastName: "Last name", fullName: "Name",
  email: "Email", phone: "Phone", inquiryType: "Inquiry type", message: "Message",
};

export default function WhatsAppInquiryForm({ children, className, subject }: {
  children: ReactNode;
  className?: string;
  subject: string;
}) {
  const [link, setLink] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const lines = [`*ABCD Health — ${subject}*`];
    for (const [key, value] of data.entries()) {
      const text = String(value).trim();
      if (text) lines.push(`*${LABELS[key] || key}:* ${text}`);
    }
    lines.push(`*Page:* ${window.location.href}`);
    const url = `https://wa.me/918130906807?text=${encodeURIComponent(lines.join("\n"))}`;
    setLink(url);
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    else window.location.assign(url);
  }

  return <>
    <form onSubmit={handleSubmit} className={className}>{children}</form>
    {link && <p role="status" className="mt-3 text-sm text-slate-600">WhatsApp opened with your enquiry. Review it and tap Send. <a href={link} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 underline">Open again</a></p>}
  </>;
}
