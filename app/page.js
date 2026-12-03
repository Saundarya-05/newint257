
import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import Internship from "@/models/Internship";
import Experience from "@/models/Experience";

// Always read fresh counts from the database (do not freeze them at build time).
export const dynamic = "force-dynamic";

async function getCounts() {
  try {
    await connectDB();
    const [internships, experiences, highRisk] = await Promise.all([
      Internship.countDocuments(), Experience.countDocuments(), Internship.countDocuments({ riskLevel: "High Risk" })
    ]);
    return { internships, experiences, highRisk };
  } catch { return { internships: 0, experiences: 0, highRisk: 0 }; }
}

const steps = [
  { no: "1", title: "Listing", text: "Students add internship opportunities with company details." },
  { no: "2", title: "Verification", text: "Risk engine flags warning signs; a reviewer approves or rejects." },
  { no: "3", title: "Experience", text: "Seniors share selection process, questions and advice." }
];

export default async function Home() {
  const counts = await getCounts();
  const cards = [
    { title: "Internship listings", count: counts.internships, href: "/internships", description: "Explore and manage opportunities" },
    { title: "High-risk listings", count: counts.highRisk, href: "/verification", description: "Review opportunities with warning signs" },
    { title: "Student experiences", count: counts.experiences, href: "/experiences", description: "Learn from other students" }
  ];
  return <div>
    <section className="relative overflow-hidden rounded-2xl bg-lpu-black px-7 py-10 text-white md:px-12">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lpu opacity-90" />
      <div className="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rounded-full bg-lpu-dark opacity-60" />
      <div className="relative">
        <div className="inline-block rounded-xl bg-white p-3 shadow-lg">
          <Image src="/logo.png" alt="Lovely Professional University" width={212} height={60} priority />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-lpu">Student Internship Safety Platform</p>
        <h1 className="mt-3 text-3xl font-bold md:text-5xl">Is this internship <span className="text-lpu">real?</span></h1>
        <p className="mt-3 max-w-2xl text-neutral-200">Explore opportunities, understand potential warning signs and learn from the experiences of fellow students.</p>
        <Link href="/internships" className="mt-6 inline-block rounded-lg bg-lpu px-6 py-3 font-semibold text-white shadow transition hover:bg-lpu-dark">Explore internships</Link>
      </div>
    </section>

    <section className="mt-8 grid gap-5 md:grid-cols-3">
      {cards.map(card => <Link href={card.href} key={card.title} className="rounded-xl border border-neutral-200 border-t-4 border-t-lpu bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"><p className="text-sm text-neutral-500">{card.title}</p><p className="mt-2 text-3xl font-bold">{card.count}</p><p className="mt-2 text-sm text-neutral-500">{card.description}</p></Link>)}
    </section>

    <section className="mt-8 rounded-xl border border-neutral-200 bg-white p-6">
      <h2 className="text-lg font-bold">How it works</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {steps.map(s => <div key={s.no} className="flex gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lpu font-bold text-white">{s.no}</span>
          <div><p className="font-semibold">{s.title}</p><p className="text-sm text-neutral-500">{s.text}</p></div>
        </div>)}
      </div>
    </section>

    <p className="mt-8 rounded-lg border border-lpu/30 bg-lpu-light p-4 text-sm text-neutral-800">Note: Risk scores are based on predefined warning signs. A low-risk score is not a guarantee that an internship is genuine.</p>
  </div>;
}
