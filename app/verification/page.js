"use client";
import { useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";

export default function VerificationPage() {
  const [items, setItems] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewerKey, setReviewerKey] = useState("");
  const [notes, setNotes] = useState({});
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [listRes, expRes] = await Promise.all([fetch("/api/internships"), fetch("/api/experiences")]);
      const list = await listRes.json(); const exp = await expRes.json();
      if (!listRes.ok) throw new Error(list.message);
      setItems(list.data); setExperiences(expRes.ok ? exp.data : []);
    } catch (error) { setMessage(error.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function review(id, reviewerStatus) {
    setMessage("");
    try {
      const res = await fetch(`/api/verification/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json", "x-reviewer-key": reviewerKey }, body: JSON.stringify({ reviewerStatus, reviewerNote: notes[id] || "" }) });
      const result = await res.json(); if (!res.ok) throw new Error(result.message || "Review failed");
      setMessage(`Listing marked as ${reviewerStatus}`); await load();
    } catch (error) { setMessage(error.message); }
  }

  async function verifyExperience(id, verified) {
    setMessage("");
    try {
      const res = await fetch(`/api/experiences/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json", "x-reviewer-key": reviewerKey }, body: JSON.stringify({ action: "verify", verified }) });
      const result = await res.json(); if (!res.ok) throw new Error(result.message || "Could not update");
      setMessage(verified ? "Experience marked as verified" : "Verified mark removed"); await load();
    } catch (error) { setMessage(error.message); }
  }

  return <div>
    <div className="mb-6"><h1 className="text-3xl font-bold">Verification <span className="text-lpu">& Risk</span></h1><p className="mt-2 text-neutral-500">Review automatic risk assessments and record a manual decision.</p></div>

    <div className="mb-6 rounded-xl border border-neutral-200 border-l-4 border-l-lpu bg-white p-5">
      <h2 className="font-semibold">Reviewer access</h2>
      <p className="my-2 text-sm text-neutral-500">Enter the reviewer key configured in your environment file to approve / reject listings and verify experiences.</p>
      <input type="password" value={reviewerKey} onChange={e => setReviewerKey(e.target.value)} placeholder="Reviewer key" className="w-full max-w-md rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-lpu focus:ring-2 focus:ring-lpu/30" />
    </div>

    {message && <p className="mb-4 rounded-lg border border-lpu/30 bg-lpu-light p-3 text-sm text-neutral-800">{message}</p>}

    {loading ? <p className="text-neutral-500">Loading verification records...</p>
      : items.length === 0 ? <p className="rounded-xl border bg-white p-8 text-center text-neutral-500">No internship listings to verify yet.</p>
      : <div className="space-y-4">{items.map(item =>
        <article key={item._id} className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{item.companyName} – {item.role}</h2>
              <p className="mt-1 text-sm text-neutral-500">{item.location} · {item.stipend || "Stipend not disclosed"}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                {item.domain && <span className="rounded-full bg-lpu-light px-2.5 py-0.5 text-lpu-dark">{item.domain}</span>}
                {item.workMode && <span className="rounded-full bg-neutral-100 px-2.5 py-0.5">{item.workMode}</span>}
                {item.duration && <span className="rounded-full bg-neutral-100 px-2.5 py-0.5">{item.duration}</span>}
              </div>
            </div>
            <div className="flex gap-2"><StatusBadge level={item.riskLevel} /><StatusBadge level={item.reviewerStatus} /></div>
          </div>
          <div className="mt-4">
            <p className="font-semibold">Risk score: {item.riskScore}/100</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-600">{(item.riskReasons || []).map((reason, index) => <li key={index}>{reason}</li>)}</ul>
          </div>
          <textarea value={notes[item._id] ?? item.reviewerNote ?? ""} onChange={e => setNotes({ ...notes, [item._id]: e.target.value })} placeholder="Reviewer note (optional)" rows="2" className="mt-4 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-lpu focus:ring-2 focus:ring-lpu/30" />
          <div className="mt-3 flex gap-2">
            <button onClick={() => review(item._id, "Approved")} className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white">Approve</button>
            <button onClick={() => review(item._id, "Rejected")} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">Reject</button>
          </div>
        </article>)}</div>}

    {/* Experience verification */}
    <h2 className="mb-3 mt-10 text-2xl font-bold">Experience <span className="text-lpu">verification</span></h2>
    {experiences.length === 0 ? <p className="rounded-xl border bg-white p-6 text-center text-neutral-500">No student experiences yet.</p>
      : <div className="space-y-3">{experiences.map(exp =>
        <div key={exp._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-4">
          <div>
            <p className="font-semibold">{exp.companyName} – {exp.role}</p>
            <p className="text-sm text-neutral-500">By {exp.studentName}{exp.studentType ? ` (${exp.studentType})` : ""} · ★ {exp.rating}</p>
          </div>
          <div className="flex items-center gap-3">
            {exp.verified && <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">✓ Verified</span>}
            <button onClick={() => verifyExperience(exp._id, !exp.verified)} className="rounded-lg bg-lpu-black px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800">{exp.verified ? "Remove verified" : "Mark verified"}</button>
          </div>
        </div>)}</div>}

    <p className="mt-8 rounded-lg border border-lpu/30 bg-lpu-light p-4 text-sm text-neutral-800">Important: This is a rule-based educational risk indicator, not a definitive fraud detector. A reviewer should independently verify company details before making a decision.</p>
  </div>;
}