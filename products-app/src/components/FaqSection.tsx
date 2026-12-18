import { JsonLd } from "@/components/JsonLd";

export type FaqItem = {
  q: string;
  a: string;
};

type Props = {
  title?: string;
  intro?: string;
  faqs: FaqItem[];
  /** Include FAQPage JSON-LD (default true). */
  schema?: boolean;
};

export function FaqSection({
  title = "Frequently asked questions",
  intro,
  faqs,
  schema = true,
}: Props) {
  if (!faqs.length) return null;

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section className="section faq" aria-labelledby="faq-heading">
      {schema && <JsonLd data={faqLd} />}
      <h2 id="faq-heading">{title}</h2>
      {intro && <p>{intro}</p>}
      {faqs.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </section>
  );
}
