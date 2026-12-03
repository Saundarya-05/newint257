"use client";
import { useEffect, useMemo, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import Field, { inputClass } from "@/components/Field";
import { DOMAINS, WORK_MODES, DURATIONS } from "@/lib/constants";

const emptyForm = {
  role: "", companyName: "", companyWebsite: "", contactEmail: "",
  domain: DOMAINS[0], workMode: "Remote", duration: "3 months",
  stipend: "", monthlyAmount: "", location: "", applicationLink: "",
  skills: "", description: "", registrationFee: false
};

// Old listings stored only digits in "stipend" (e.g. "12000"); show them nicely too.
function stipendText(item) {
  if (!item.stipend) return "Stipend not disclosed";
  return /^[0-9]+$/.test(item.stipend) ? `₹${Number(item.stipend).toLocaleString("en-IN")} / month` : item.stipend;
}

export default function InternshipsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState("All");
  const [modeFilter, setModeFilter] = useState("All");
  const [sort, setSort] = useState("newest");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadItems(text = search) {
    setLoading(true);
    try {
      const res = await fetch(`/api/internships?search=${encodeURIComponent(text)}`);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);
      setItems(result.data);
    } catch (error) { setMessage(error.message); } finally { setLoading(false); }
  }
  useEffect(() => { loadItems(""); }, []);

  // Domain / work-mode filters and sorting run in the browser on the loaded list.
  const visible = useMemo(() => {
    let list = items.filter(i =>
      (domainFilter === "All" || i.domain === domainFilter) &&
      (modeFilter === "All" || i.workMode === modeFilter));
    if (sort === "high") list = [...list].sort((a, b) => (b.monthlyAmount || 0) - (a.monthlyAmount || 0));
    if (sort === "low") list = [...list].sort((a, b) => (a.monthlyAmount || 0) - (b.monthlyAmount || 0));
    return list;
  }, [items, domainFilter, modeFilter, sort]);

  const err = (name) => Array.isArray(errors[name]) ? errors[name][0] : errors[name];

  function updateField(e) {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  function openAdd() { setEditingId(null); setForm(emptyForm); setErrors({}); setShowModal(true); }
  function openEdit(item) {
    setEditingId(item._id);
    setForm({
      role: item.role || "", companyName: item.companyName || "", companyWebsite: item.companyWebsite || "",
      contactEmail: item.contactEmail || "", domain: item.domain || DOMAINS[0], workMode: item.workMode || "Remote",
      duration: item.duration || "3 months", stipend: stipendText(item), monthlyAmount: item.monthlyAmount ? String(item.monthlyAmount) : "",
      location: item.location || "", applicationLink: item.applicationLink || "",
      skills: (item.skills || []).join(", "), description: item.description || "", registrationFee: Boolean(item.registrationFee)
    });
    setErrors({}); setShowModal(true);
  }
  function closeModal() { setShowModal(false); setEditingId(null); setErrors({}); }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(""); setErrors({});
    if (form.monthlyAmount !== "" && !/^[0-9]+$/.test(String(form.monthlyAmount).trim())) {
      setErrors({ monthlyAmount: "Only numbers are allowed" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(editingId ? `/api/internships/${editingId}` : "/api/internships", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const result = await res.json();
      if (!res.ok) {
        if (result.errors) { setErrors(result.errors); return; }   // show messages under each field
        throw new Error(result.message || "Something went wrong");
      }
      setMessage(editingId ? "Internship updated successfully" : "Internship added successfully");
      closeModal();
      await loadItems();
    } catch (error) { setErrors({ form: error.message }); } finally { setSaving(false); }
  }

  async function deleteItem(id) {
    if (!window.confirm("Delete this internship listing?")) return;
    try {
      const res = await fetch(`/api/internships/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);
      setMessage("Internship deleted"); await loadItems();
    } catch (error) { setMessage(error.message); }
  }

  return <div>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold">Internship <span className="text-lpu">Listings</span></h1>
        <p className="mt-2 text-neutral-500">Add, explore and manage internship opportunities.</p>
      </div>
      <button onClick={openAdd} className="rounded-lg bg-lpu px-5 py-3 text-sm font-semibold text-white shadow transition hover:bg-lpu-dark">+ Submit internship</button>
    </div>

    {message && <p className="mb-4 rounded-lg border border-lpu/30 bg-lpu-light p-3 text-sm text-neutral-800">{message}</p>}

    {/* Filters */}
    <div className="mb-6 rounded-xl border border-neutral-200 bg-white p-4">
      <form onSubmit={(e) => { e.preventDefault(); loadItems(search); }} className="flex flex-wrap gap-3">
        <input className={`${inputClass} flex-1`} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by company, role or location" />
        <button className="rounded-lg bg-lpu-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">Search</button>
      </form>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <select className={inputClass} value={domainFilter} onChange={e => setDomainFilter(e.target.value)}>
          <option value="All">All domains</option>{DOMAINS.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className={inputClass} value={modeFilter} onChange={e => setModeFilter(e.target.value)}>
          <option value="All">All work modes</option>{WORK_MODES.map(m => <option key={m}>{m}</option>)}
        </select>
        <select className={inputClass} value={sort} onChange={e => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="high">Stipend: high to low</option>
          <option value="low">Stipend: low to high</option>
        </select>
      </div>
    </div>

    {/* Listing cards */}
    {loading ? <p className="text-neutral-500">Loading internships...</p>
      : visible.length === 0 ? <p className="rounded-xl border bg-white p-8 text-center text-neutral-500">No internships found.</p>
      : <div className="grid gap-5 md:grid-cols-2">{visible.map(item =>
        <article key={item._id} className="flex flex-col rounded-xl border border-neutral-200 border-l-4 border-l-lpu bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">{item.role}</h2>
              <p className="text-sm text-neutral-600">{item.companyName} · {item.location}</p>
            </div>
            <div className="flex gap-2"><StatusBadge level={item.riskLevel} /><StatusBadge level={item.reviewerStatus} /></div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            {item.domain && <span className="rounded-full bg-lpu-light px-3 py-1 text-lpu-dark">{item.domain}</span>}
            {item.workMode && <span className="rounded-full bg-neutral-100 px-3 py-1">{item.workMode}</span>}
            {item.duration && <span className="rounded-full bg-neutral-100 px-3 py-1">{item.duration}</span>}
            <span className="rounded-full bg-green-50 px-3 py-1 text-green-800">{stipendText(item)}</span>
          </div>
          {(item.skills || []).length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">
            {item.skills.map(s => <span key={s} className="rounded-md border border-neutral-300 px-2 py-0.5 text-xs text-neutral-700">{s}</span>)}
          </div>}
          <p className="mt-3 line-clamp-3 text-sm text-neutral-600">{item.description}</p>
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
            <a href={item.applicationLink} target="_blank" rel="noreferrer" className="rounded-lg bg-lpu px-4 py-2 text-sm font-semibold text-white hover:bg-lpu-dark">Apply</a>
            <button onClick={() => openEdit(item)} className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold hover:bg-neutral-100">Edit</button>
            <button onClick={() => deleteItem(item._id)} className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button>
          </div>
        </article>)}</div>}

    {/* Add / Edit modal */}
    {showModal && <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4">
      <form onSubmit={handleSubmit} className="my-6 w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b-4 border-lpu px-6 py-4">
          <h2 className="text-xl font-bold">{editingId ? "Update Internship Opportunity" : "Submit New Internship Opportunity"}</h2>
          <button type="button" onClick={closeModal} aria-label="Close" className="text-2xl leading-none text-neutral-500 hover:text-black">×</button>
        </div>
        <div className="space-y-4 px-6 py-5">
          <p className="rounded-lg border border-lpu/30 bg-lpu-light p-3 text-sm text-neutral-800">All submitted listings are automatically evaluated by our risk scoring engine before approval. Be accurate with corporate email domains and application URLs.</p>
          {errors.form && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errors.form}</p>}

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Internship title *" error={err("role")}><input className={inputClass} name="role" value={form.role} onChange={updateField} placeholder="e.g. Frontend Engineering Intern" /></Field>
            <Field label="Company name *" error={err("companyName")}><input className={inputClass} name="companyName" value={form.companyName} onChange={updateField} placeholder="e.g. Razorpay Software Pvt Ltd" /></Field>
            <Field label="Company website" error={err("companyWebsite")}><input className={inputClass} name="companyWebsite" value={form.companyWebsite} onChange={updateField} placeholder="https://company.com" /></Field>
            <Field label="Official contact email" error={err("contactEmail")}><input className={inputClass} name="contactEmail" value={form.contactEmail} onChange={updateField} placeholder="careers@company.com" /></Field>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Domain *" error={err("domain")}><select className={inputClass} name="domain" value={form.domain} onChange={updateField}>{DOMAINS.map(d => <option key={d}>{d}</option>)}</select></Field>
            <Field label="Work mode *" error={err("workMode")}><select className={inputClass} name="workMode" value={form.workMode} onChange={updateField}>{WORK_MODES.map(m => <option key={m}>{m}</option>)}</select></Field>
            <Field label="Duration *" error={err("duration")}><select className={inputClass} name="duration" value={form.duration} onChange={updateField}>{DURATIONS.map(d => <option key={d}>{d}</option>)}</select></Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Stipend label *" error={err("stipend")}><input className={inputClass} name="stipend" value={form.stipend} onChange={updateField} placeholder="e.g. ₹20,000 / month or Unpaid" /></Field>
            <Field label="Monthly amount (₹ for sorting)" error={err("monthlyAmount")}><input className={inputClass} inputMode="numeric" name="monthlyAmount" value={form.monthlyAmount} onChange={updateField} placeholder="e.g. 20000 (0 if unpaid)" /></Field>
            <Field label="Location *" error={err("location")}><input className={inputClass} name="location" value={form.location} onChange={updateField} placeholder="e.g. Bengaluru, Karnataka or Remote" /></Field>
            <Field label="Application URL *" error={err("applicationLink")}><input className={inputClass} name="applicationLink" value={form.applicationLink} onChange={updateField} placeholder="https://company.com/careers/intern" /></Field>
          </div>

          <Field label="Required skills (comma separated) *" error={err("skills")}><input className={inputClass} name="skills" value={form.skills} onChange={updateField} placeholder="e.g. React, Next.js, Node.js, PostgreSQL" /></Field>
          <Field label="Detailed role description *" error={err("description")}><textarea className={inputClass} rows="4" name="description" value={form.description} onChange={updateField} placeholder="Provide a comprehensive job description with day-to-day responsibilities..." /></Field>

          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="registrationFee" checked={form.registrationFee} onChange={updateField} className="h-4 w-4 accent-orange-600" />
            Registration / application fee required
          </label>
        </div>
        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button type="button" onClick={closeModal} className="rounded-lg border border-neutral-300 px-5 py-2.5 text-sm font-semibold hover:bg-neutral-100">Cancel</button>
          <button disabled={saving} className="rounded-lg bg-lpu px-6 py-2.5 text-sm font-semibold text-white hover:bg-lpu-dark disabled:opacity-60">{saving ? "Saving..." : editingId ? "Update listing" : "Submit listing"}</button>
        </div>
      </form>
    </div>}
  </div>;
}
