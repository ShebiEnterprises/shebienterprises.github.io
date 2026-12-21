import type { FaqItem } from "@/components/FaqSection";

export const HOME_FAQS: FaqItem[] = [
  {
    q: "What is the Shebi Products catalog?",
    a: "It is Shebi Enterprises’ online supply library for façade, cladding and fabrication materials - fasteners, brackets, ACP, glazing, stone and more - with indicative Mumbai pricing for BOQ planning.",
  },
  {
    q: "Are the prices on this site final tender rates?",
    a: "No. Catalog prices are indicative for planning. Request a formal quote for quantity, brand, GST, freight and lead time on your project.",
  },
  {
    q: "How do I estimate a package cost?",
    a: "Open the price estimator, pick products, choose grade/size variants, set quantities, then add wastage, freight and GST for an indicative total.",
  },
  {
    q: "What is the MS fabrication builder for?",
    a: "It sizes custom MS/SS brackets and plates (blanks, bracket width, holes, hole diameter, bends, welds) and calculates an indicative piece price before you request a formal fabrication quote.",
  },
  {
    q: "Do you export products internationally?",
    a: "Yes. Open the international export guide for documents, clearance certificates and Incoterms, then request a formal export quote.",
  },
  {
    q: "Where does Shebi Enterprises supply from?",
    a: "Shebi Enterprises is based in Mumbai and supplies façade and cladding materials to projects across India, subject to logistics confirmed on quote.",
  },
  {
    q: "Does the catalog include installation labour?",
    a: "Product pages focus on supply rates. Installation, scaffolding and site labour can be discussed separately when you request a project quotation.",
  },
];

export const ESTIMATOR_FAQS: FaqItem[] = [
  {
    q: "How does the price estimator work?",
    a: "Search the full catalog, configure every available option including diameter / hole size, grade and dimensions, set quantity, then add the SKU to your estimate. Layer wastage, freight and GST for an indicative package total.",
  },
  {
    q: "Can I add custom MS fabrication in the estimator?",
    a: "Yes. Switch to Custom MS fabrication, size blank, thickness, hole count, hole diameter, bends and weld length, then click Add custom fab to estimate. The piece rate joins your catalog lines in one package total.",
  },
  {
    q: "Why must I select grade and size?",
    a: "Many items have multiple commercial variants with different rates. Selecting quality and dimensions ensures the line uses the matching SKU price, not a generic average.",
  },
  {
    q: "Is the estimator total a formal quotation?",
    a: "No. It is a planning total. Use Request Quote with your estimator lines or drawings for a commercial offer.",
  },
  {
    q: "Can I mix catalog products and custom fab?",
    a: "Yes. Add fasteners, brackets, ACP, stone and other catalog SKUs together with custom L/Z/plate fabrications in one estimate.",
  },
  {
    q: "Do wastage and freight percentages apply to every project?",
    a: "They are editable defaults for planning. Your project may need different allowances - confirm with Shebi on the formal quote.",
  },
];

export const QUOTE_FAQS: FaqItem[] = [
  {
    q: "What should I include in a quote request?",
    a: "Share project name, location, drawings or BOQ lines, preferred brands, finishes, quantities and delivery timeline. Estimator SKU lists are helpful.",
  },
  {
    q: "How fast will I get a response?",
    a: "Typical commercial replies follow review of drawings and quantities. Complex fabrication or imported items may need longer for mill confirmation.",
  },
  {
    q: "Can I quote supply-only or supply-and-install?",
    a: "Yes. Note whether you need material supply only or coordinated installation support so the offer matches your scope.",
  },
  {
    q: "Are catalog rates used as the quoted rates?",
    a: "Catalog rates guide planning. Formal quotes may differ based on quantity breaks, brand, finish, freight and market conditions.",
  },
  {
    q: "Does the quote include GST?",
    a: "Formal offers state tax treatment clearly. Catalog pages show indicative supply figures before project-specific GST and freight.",
  },
];

export const MS_FAB_FAQS: FaqItem[] = [
  {
    q: "What can I design in the MS fabrication builder?",
    a: "Common L, Z, chair and plate fabrications in MS or stainless options - drag blank size, bracket width, thickness, holes, hole diameter, bends and weld length while a live 3D preview updates, then read the indicative cost.",
  },
  {
    q: "How does the live preview work?",
    a: "Choosing an assembly and moving the sliders redraws a 3D L, Z, chair or plate with punched holes sized to the selected diameter. Click + Hole to add a hole immediately, or Punch on face and click the steel. Drag an existing hole to move it.",
  },
  {
    q: "Is the builder price a workshop quotation?",
    a: "No. It is an indicative calculator using catalog rate cards. Send drawings for a formal fabrication quote with finish and packing.",
  },
  {
    q: "Which inputs change the price most?",
    a: "Thickness, blank area (material weight), hole count, bend count, weld length and coating usually drive the piece rate. Watch the cost bars move as you tweak.",
  },
  {
    q: "Can Shebi fabricate from my shop drawings?",
    a: "Yes. Upload or describe hole slots, bend radius, weld symbols and finish (mill, HDG, powder coat). Custom assemblies beyond templates can still be quoted.",
  },
  {
    q: "Do you supply only fabricated brackets or full cladding packages?",
    a: "Both. Many clients combine custom brackets with catalog fasteners, anchors and panel systems - add this fab line into the package estimator when you want a mixed total.",
  },
];
