"use client";

import { useState } from "react";

export function QuoteForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [project, setProject] = useState("");
  const [details, setDetails] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Product quote request - ${project || "Shebi catalog"}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nProject: ${project}\n\nRequirements:\n${details}\n\n- Sent from shebienterprises.com/products/tools/quote/`,
    );
    window.location.href = `mailto:info@shebienterprises.com?subject=${subject}&body=${body}`;
  }

  return (
    <form className="panel" onSubmit={submit}>
      <div className="form-grid">
        <label className="field">
          <span>Name</span>
          <input required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Phone</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="field">
          <span>Project / location</span>
          <input value={project} onChange={(e) => setProject(e.target.value)} />
        </label>
        <label className="field" style={{ gridColumn: "1 / -1" }}>
          <span>Items, sizes, qty, drawings</span>
          <textarea
            required
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="List SKUs or paste estimator summary…"
          />
        </label>
      </div>
      <button type="submit" className="btn btn-primary">
        Open email quote request
      </button>
    </form>
  );
}
