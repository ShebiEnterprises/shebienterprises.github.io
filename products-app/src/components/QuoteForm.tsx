"use client";

import { useEffect, useState } from "react";

export function QuoteForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [project, setProject] = useState("");
  const [details, setDetails] = useState("");
  const [drawingIntent, setDrawingIntent] = useState(false);

  useEffect(() => {
    const intent = new URLSearchParams(window.location.search).get("intent");
    if (intent === "drawing") {
      setDrawingIntent(true);
      setDetails(
        (prev) =>
          prev ||
          "Please fabricate from our shop drawing. I will attach / describe: drawing number, hole sizes, bend radius, weld notes, finish and quantity.",
      );
    }
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(
      drawingIntent
        ? `Custom drawing fabrication - ${project || "Shebi workshop"}`
        : `Product quote request - ${project || "Shebi catalog"}`,
    );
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
            placeholder="List SKUs, paste estimator summary, or describe the drawing…"
          />
        </label>
      </div>
      {drawingIntent && (
        <p className="muted">
          Attach the drawing in your email client after this form opens, or call{" "}
          <a href="tel:+919321598252">+91 93215 98252</a>.
        </p>
      )}
      <div className="catalog-hero__actions">
        <button type="submit" className="btn btn-primary">
          {drawingIntent ? "Email drawing to the fabrication team" : "Open email quote request"}
        </button>
        <a className="btn btn-ghost" href="tel:+919321598252">
          Call the team
        </a>
      </div>
    </form>
  );
}
