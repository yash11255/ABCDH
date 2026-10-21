import type { Metadata } from "next";
import { BriefcaseBusiness, GraduationCap, HeartPulse, Mail, MapPin, Phone, Clock3, ExternalLink } from "lucide-react";
import Header from "../components/Header";
import Footer from "../Footer";
import { doctorProfileGraph, jsonLd } from "@/lib/schema";
import { buildSeoMetadata } from "@/lib/seo";
import Image from "next/image";

export const metadata: Metadata = buildSeoMetadata({
  title: "Dr. Ashish Kalla | Longevity, Metabolic Health and Internal Medicine Specialist | ABCD Health",
  description:
    "Dr. Ashish Kalla is a Longevity, Metabolic Health and Internal Medicine Specialist in Gurugram with 20+ years of clinical experience. Read his education, clinical interests and practice details.",
  canonicalPath: "/dr-ashish-kalla",
  type: "profile",
  image: "/dr-ashish-kalla-profile.jpeg",
});

const credentials = [
  { name: "MBBS", detail: "College of Medical Sciences, Bharatpur · 2002" },
  { name: "DNB, General Medicine", detail: "DNB Board, New Delhi · 2008" },
  { name: "FCCM", detail: "Apollo Hospitals · 2009" },
];

const roles = [
  "Longevity, Metabolic Health and Internal Medicine Specialist",
  "Founder, ABCD Health",
  "Founder, iMedi Health",
  "Founding clinical partner and Chief Clinical Officer, Unbloc",
];

const focusAreas = [
  "Internal medicine and chronic disease care",
  "Metabolic health and risk assessment",
  "Diabetes and insulin resistance",
  "Obesity and weight management",
  "Thyroid and hypertension care",
  "Longevity and healthspan planning",
];

export default function DoctorProfilePage() {
  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(doctorProfileGraph()) }}
      />
      <main className="min-h-screen bg-white font-sans text-slate-800">
        <section className="border-t-4 border-blue-700 bg-slate-900 px-6 py-16 text-white md:px-20 md:py-20">
          <div className="mx-auto grid max-w-350 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-blue-200">
                Doctor Profile
              </p>
              <h1 className="mt-4 text-4xl font-serif leading-tight md:text-6xl">
                Dr. Ashish Kalla
              </h1>
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-200">
                Longevity, Metabolic Health and Internal Medicine Specialist in Gurugram.
                His practice website reports more than 20 years of clinical
                experience across hospital and outpatient care.
              </p>
            </div>

            <div className="mx-auto w-full max-w-xs border border-white/15 bg-white/10 p-6 backdrop-blur lg:mx-0">
              <div className="flex aspect-square items-center justify-center overflow-hidden border border-white/20 bg-white">
                <Image
                  src="/dr-ashish-kalla-profile.jpeg"
                  alt="Dr. Ashish Kalla"
                  width={620}
                  height={620}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-14 md:px-20">
          <div className="mx-auto grid max-w-350 gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
            <article>
              <section className="border border-blue-200 bg-blue-50 p-6">
                <div className="flex items-center gap-3">
                  <HeartPulse className="text-blue-700" size={24} />
                  <h2 className="text-2xl font-serif text-slate-900">
                    Clinical Focus
                  </h2>
                </div>
                <p className="mt-4 text-base leading-relaxed text-slate-700">
                  Dr. Kalla&apos;s clinical work covers internal medicine,
                  metabolic health, obesity, diabetes, thyroid conditions,
                  hypertension and long-term care. His practice describes a
                  preventive approach based on medical history, risk factors
                  and follow-up.
                </p>
              </section>

              <section className="mt-10">
                <h2 className="border-b border-slate-200 pb-2 text-2xl font-serif text-slate-900">
                  Qualifications
                </h2>
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {credentials.map((credential) => (
                    <div
                      key={credential.name}
                      className="flex items-start gap-3 border border-slate-200 bg-slate-50 p-4"
                    >
                      <GraduationCap
                        className="mt-0.5 shrink-0 text-blue-700"
                        size={20}
                      />
                      <span className="text-sm leading-relaxed text-slate-800">
                        <strong className="block font-semibold">{credential.name}</strong>
                        <span className="text-slate-600">{credential.detail}</span>
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-sm leading-relaxed text-slate-700">
                  <strong>Medical registration:</strong> 08/33770 · Medical Council of India (MCI), 2008 · Active
                </p>
              </section>

              <section className="mt-10">
                <h2 className="border-b border-slate-200 pb-2 text-2xl font-serif text-slate-900">
                  Areas of Interest
                </h2>
                <div className="mt-5 flex flex-wrap gap-3">
                  {focusAreas.map((area) => (
                    <span
                      key={area}
                      className="border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </section>

              <section className="mt-10 border-t border-slate-200 pt-8">
                <h2 className="text-2xl font-serif text-slate-900">ABCD Health</h2>
                <p className="mt-4 leading-relaxed text-slate-700">
                  Dr. Kalla identifies himself as the founder of ABCD Health on his practice website. Adiposity-Based Chronic Disease as a diagnostic term was introduced by AACE and the American College of Endocrinology.
                </p>
                <a href="https://pro.aace.com/clinical-guidance/2017-position-statement-adiposity-based-chronic-disease-new-diagnostic-term" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-800 hover:underline">AACE position statement <ExternalLink size={14} aria-hidden="true" /></a>
              </section>
            </article>

            <aside className="h-fit border border-slate-200 bg-slate-50 p-6 lg:sticky lg:top-24">
              <div className="flex items-center gap-3">
                <BriefcaseBusiness className="text-blue-700" size={24} />
                <h2 className="text-xl font-serif text-slate-900">
                  Roles
                </h2>
              </div>
              <ul className="mt-5 space-y-3">
                {roles.map((role) => (
                  <li
                    key={role}
                    className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                  >
                    <BriefcaseBusiness className="mt-0.5 shrink-0 text-blue-700" size={16} />
                    {role}
                  </li>
                ))}
              </ul>
              <div className="mt-6 space-y-5 border-t border-slate-200 pt-6 text-sm text-slate-700">
                <h3 className="text-lg font-serif text-slate-900">Practice details</h3>
                <p className="flex items-start gap-3"><MapPin className="mt-0.5 shrink-0 text-blue-700" size={18} aria-hidden="true" /><span>iMedi Health, 5th Floor, Tower D, Urban Square, Sector 62, Gurugram, Haryana 122098</span></p>
                <p className="flex items-start gap-3"><Clock3 className="mt-0.5 shrink-0 text-blue-700" size={18} aria-hidden="true" /><span>Monday–Saturday, 11:00–15:30; Sunday closed</span></p>
                <p className="flex items-center gap-3"><Phone className="shrink-0 text-blue-700" size={18} aria-hidden="true" /><a href="tel:+919711704543" className="hover:underline">+91 97117 04543</a></p>
                <p className="flex items-center gap-3"><Phone className="shrink-0 text-blue-700" size={18} aria-hidden="true" /><a href="tel:+918512864543" className="hover:underline">+91 85128 64543</a></p>
                <p className="flex items-start gap-3"><Mail className="mt-0.5 shrink-0 text-blue-700" size={18} aria-hidden="true" /><a href="mailto:drkallaappointment@gmail.com" className="break-all hover:underline">drkallaappointment@gmail.com</a></p>
              </div>
              <div className="mt-6 border-t border-slate-200 pt-5">
                <a href="https://drashishkalla.com/about-us" target="_blank" rel="noopener noreferrer" className="inline-flex w-full items-center justify-center gap-2 bg-blue-700 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-800">
                  View official practice profile <ExternalLink size={15} aria-hidden="true" />
                </a>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
