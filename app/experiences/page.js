"use client";
import { useEffect, useMemo, useState } from "react";
import Field, { inputClass } from "@/components/Field";
import { DOMAINS, DURATIONS, OUTCOMES, STUDENT_TYPES } from "@/lib/constants";

const initialForm = {
  studentName: "", studentType: "Alumni", companyName: "", role: "",
  domain: DOMAINS[0], duration: "3 months", stipend: "",
  rating: "5", outcome: "Completed",
  selectionProcess: "", interviewQuestions: "", seniorAdvice: "", internshipId: ""
};

export default function ExperiencesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // filters
  const [query, setQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState("All");
  const [minRating, setMinRating] = useState(0);

  // modal form
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [voted, setVoted] = useState({});   // experiences already marked helpful in this session

  async function loadItems() {
    setLoading(true);
    try {
      const res = await fetch("/api/experiences");
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);
      setItems(result.data);
    } catch (error) { setMessage(error.message); } finally { setLoading(false); }
  }
  useEffect(() => { loadItems(); }, []);

  const err = (name) => Array.isArray(errors[name]) ? errors[name][0] : errors[name];
  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function submit(e) {
    e.preventDefault(); setSaving(true); setMessage(""); setErrors({});
    try {
      const res = await fetch("/api/experiences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await res.json();
      if (!res.ok) {
        if (result.errors) { setErrors(result.errors); return; }
        throw new Error(result.message || "Something went wrong");
      }
      setMessage("Your experience has been submitted");
      setForm(initialForm); setShowModal(false); await loadItems();
    } catch (error) { setErrors({ form: error.message }); } finally { setSaving(false); }
  }

  async function markHelpful(id) {
    if (voted[id]) return;
    setVoted({ ...voted, [id]: true });
    try {
      const res = await fetch(`/api/experiences/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "helpful" }) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);
      setItems(prev => prev.map(i => i._id === id ? { ...i, helpfulCount: result.data.helpfulCount } : i));
    } catch (error) { setMessage(error.message); }
  }

  // Average rating per company (chips at the top)
  const companies = useMemo(() => {
    const map = {};
    items.forEach(i => {
      const key = i.companyName.trim().toLowerCase();
      map[key] = map[key] || { name: i.companyName, sum: 0, count: 0 };
      map[key].sum += i.rating; map[key].count += 1;
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 8);
  }, [items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(i =>
      (domainFilter === "All" || i.domain === domainFilter) &&
      i.rating >= minRating &&
      (!q || [i.companyName, i.role, i.domain, i.selectionProcess, i.interviewQuestions, i.seniorAdvice, i.feedback]
        .some(text => (text || "").toLowerCase().includes(q))));
  }, [items, query, domainFilter, minRating]);

  function resetFilters() { setQuery(""); setDomainFilter("All"); setMinRating(0); }

  return <div>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold">Student <span className="text-lpu">Experiences</span></h1>
        <p className="mt-2 text-neutral-500">Share what you learned and help other students make informed decisions.</p>
      </div>
      <button onClick={() => { setErrors({}); setShowModal(true); }} className="rounded-lg bg-lpu px-5 py-3 text-sm font-semibold text-white shadow transition hover:bg-lpu-dark">+ Share your experience</button>
    </div>

    {message && <p className="mb-4 rounded-lg border border-lpu/30 bg-lpu-light p-3 text-sm text-neutral-800">{message}</p>}

    {companies.length > 0 && <div className="mb-4 flex flex-wrap gap-2">
      {companies.map(c => <button key={c.name} onClick={() => setQuery(c.name)} className="rounded-full border border-neutral-300 bg-white px-3 py-1 text-xs font-semibold hover:border-lpu hover:text-lpu-dark">
        {c.name} <span className="text-lpu">★ {(c.sum / c.count).toFixed(1)}</span> <span className="text-neutral-400">({c.count})</span>
      </button>)}
    </div>}

    {/* Filters */}
    <div className="mb-6 rounded-xl border border-neutral-200 bg-white p-4">
      <input className={inputClass} value={query} onChange={e => setQuery(e.target.value)} placeholder="Search experiences by company name, role, or keywords..." />
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <Field label="Tech domain"><select className={inputClass} value={domainFilter} onChange={e => setDomainFilter(e.target.value)}><option value="All">All Domains</option>{DOMAINS.map(d => <option key={d}>{d}</option>)}</select></Field>
        <Field label="Minimum rating"><select className={inputClass} value={minRating} onChange={e => setMinRating(Number(e.target.value))}><option value={0}>All Ratings</option>{[5, 4, 3, 2].map(n => <option key={n} value={n}>{n}+ stars</option>)}</select></Field>
        <div className="flex items-end"><button onClick={resetFilters} className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold hover:bg-neutral-100">↺ Reset filters</button></div>
      </div>
    </div>

    {/* Experience cards */}
    {loading ? <p className="text-neutral-500">Loading experiences...</p>
      : visible.length === 0 ? <p className="rounded-xl border bg-white p-8 text-center text-neutral-500">No experiences found.</p>
      : <div className="space-y-5">{visible.map(item =>
        <article key={item._id} className="rounded-xl border border-neutral-200 border-l-4 border-l-lpu bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-lpu-light text-lg font-bold text-lpu-dark">{item.companyName[0]?.toUpperCase()}</span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-lpu-dark">{item.domain || "Other"}</span>
                  {item.verified && <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">✓ Verified Review</span>}
                </div>
                <h2 className="text-lg font-bold">{item.role}</h2>
                <p className="text-sm text-neutral-600">{item.companyName}</p>
              </div>
            </div>
            <span className="rounded-lg bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700">★ {Number(item.rating).toFixed(1)}</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            {item.duration && <span className="rounded-full bg-neutral-100 px-3 py-1">Duration: {item.duration}</span>}
            {item.stipend && <span className="rounded-full bg-green-50 px-3 py-1 text-green-800">Stipend: {item.stipend}</span>}
            <span className="rounded-full bg-lpu-light px-3 py-1 text-lpu-dark">Outcome: {item.outcome}</span>
          </div>

          {item.selectionProcess && <div className="mt-4"><p className="text-sm font-bold">Selection Process:</p><p className="mt-1 whitespace-pre-line text-sm text-neutral-700">{item.selectionProcess}</p></div>}
          {item.interviewQuestions && <div className="mt-3 rounded-lg bg-neutral-50 p-3"><p className="text-sm font-bold">Interview Questions:</p><p className="mt-1 whitespace-pre-line text-sm text-neutral-700">{item.interviewQuestions}</p></div>}
          {item.seniorAdvice && <div className="mt-3 rounded-lg border border-lpu/30 bg-lpu-light p-3"><p className="text-sm font-bold">Senior Advice:</p><p className="mt-1 whitespace-pre-line text-sm italic text-neutral-700">“{item.seniorAdvice}”</p></div>}
          {item.feedback && <div className="mt-3"><p className="text-sm font-bold">Overall feedback:</p><p className="mt-1 text-sm text-neutral-700">{item.feedback}</p></div>}

          <div className="mt-4 flex items-center justify-between text-sm">
            <p className="text-neutral-500">By <span className="font-semibold text-neutral-800">{item.studentName}</span>{item.studentType ? ` (${item.studentType})` : ""}</p>
            <button onClick={() => markHelpful(item._id)} disabled={voted[item._id]} className="rounded-lg border border-neutral-300 px-3 py-1.5 font-semibold hover:border-lpu hover:text-lpu-dark disabled:opacity-60">👍 Helpful ({item.helpfulCount || 0})</button>
          </div>
        </article>)}</div>}

    {/* Share experience modal */}
    {showModal && <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4">
      <form onSubmit={submit} className="my-6 w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b-4 border-lpu px-6 py-4">
          <h2 className="text-xl font-bold">Share Your Internship Experience</h2>
          <button type="button" onClick={() => setShowModal(false)} aria-label="Close" className="text-2xl leading-none text-neutral-500 hover:text-black">×</button>
        </div>
        <div className="space-y-4 px-6 py-5">
          {errors.form && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errors.form}</p>}
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Your name *" error={err("studentName")}><input className={inputClass} name="studentName" value={form.studentName} onChange={change} placeholder="e.g. Sneha Patel" /></Field>
            <Field label="You are *" error={err("studentType")}><select className={inputClass} name="studentType" value={form.studentType} onChange={change}>{STUDENT_TYPES.map(t => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Company name *" error={err("companyName")}><input className={inputClass} name="companyName" value={form.companyName} onChange={change} placeholder="e.g. Swiggy" /></Field>
            <Field label="Internship title *" error={err("role")}><input className={inputClass} name="role" value={form.role} onChange={change} placeholder="e.g. Backend Engineering Intern" /></Field>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Domain *" error={err("domain")}><select className={inputClass} name="domain" value={form.domain} onChange={change}>{DOMAINS.map(d => <option key={d}>{d}</option>)}</select></Field>
            <Field label="Duration *" error={err("duration")}><select className={inputClass} name="duration" value={form.duration} onChange={change}>{DURATIONS.map(d => <option key={d}>{d}</option>)}</select></Field>
            <Field label="Stipend" error={err("stipend")}><input className={inputClass} name="stipend" value={form.stipend} onChange={change} placeholder="e.g. ₹50,000 / month" /></Field>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Rating *" error={err("rating")}><select className={inputClass} name="rating" value={form.rating} onChange={change}><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Average</option><option value="2">2 - Poor</option><option value="1">1 - Very poor</option></select></Field>
            <Field label="Outcome *" error={err("outcome")}><select className={inputClass} name="outcome" value={form.outcome} onChange={change}>{OUTCOMES.map(o => <option key={o}>{o}</option>)}</select></Field>
          </div>
          <Field label="Selection process *" error={err("selectionProcess")}><textarea className={inputClass} rows="3" name="selectionProcess" value={form.selectionProcess} onChange={change} placeholder="e.g. Online coding test (2 DSA questions) followed by 2 technical interviews..." /></Field>
          <Field label="Interview questions *" error={err("interviewQuestions")}><textarea className={inputClass} rows="4" name="interviewQuestions" value={form.interviewQuestions} onChange={change} placeholder={"One question per line, e.g.\n1. Design a rate limiter\n2. Explain indexing in databases"} /></Field>
          <Field label="Senior advice *" error={err("seniorAdvice")}><textarea className={inputClass} rows="3" name="seniorAdvice" value={form.seniorAdvice} onChange={change} placeholder="What would you tell a student who wants this internship?" /></Field>
        </div>
        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-neutral-300 px-5 py-2.5 text-sm font-semibold hover:bg-neutral-100">Cancel</button>
          <button disabled={saving} className="rounded-lg bg-lpu px-6 py-2.5 text-sm font-semibold text-white hover:bg-lpu-dark disabled:opacity-60">{saving ? "Submitting..." : "Submit experience"}</button>
        </div>
      </form>
    </div>}
  </div>;
}