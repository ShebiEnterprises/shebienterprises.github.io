export type DocItem = {
  name: string;
  purpose: string;
  who: string;
  notes?: string;
};

export type ProcessStep = {
  title: string;
  detail: string;
};

export const EXPORT_IMPORT_META = {
  title: "International export & import guide",
  description:
    "Documents, clearance certificates, Incoterms, packing and logistics guidance for exporting Shebi façade materials from India or importing them into your country.",
  path: "/export-import/",
};

export const EXPORT_PRODUCTS = [
  {
    title: "Fasteners & anchors",
    detail: "SS/MS bolts, screws, chemical and mechanical anchors packed by grade and size.",
  },
  {
    title: "Façade brackets",
    detail: "L, Z, T, U and custom fabricated brackets with MTCs and finish notes.",
  },
  {
    title: "ACP & aluminium",
    detail: "Panels, extrusions and accessories with brand/core/finish confirmation.",
  },
  {
    title: "Glazing hardware",
    detail: "Fittings, gaskets, sealants and system accessories as permitted by destination rules.",
  },
  {
    title: "Stone cladding fixings",
    detail: "Kerf clamps, pins, brackets and related mechanical fixing hardware.",
  },
  {
    title: "Custom MS / SS fabrication",
    detail: "Drawing-based plates and supports with fabrication QA packs on request.",
  },
];

export const INCOTERMS = [
  {
    code: "EXW",
    name: "Ex Works (Mumbai)",
    detail: "Buyer arranges pickup from Shebi works/warehouse. Lowest seller logistics scope.",
  },
  {
    code: "FOB",
    name: "Free On Board",
    detail: "Shebi delivers to named Indian port/airport; buyer takes ocean/air freight onward.",
  },
  {
    code: "CIF",
    name: "Cost, Insurance & Freight",
    detail: "Freight and insurance to destination port included as agreed on quote.",
  },
  {
    code: "CIP / DDP",
    name: "Carriage / Delivered Duty Paid",
    detail: "Extended door delivery options after confirming duties, taxes and local agent support.",
  },
];

/** Documents Shebi typically prepares for export shipments from India. */
export const EXPORT_DOCS: DocItem[] = [
  {
    name: "Commercial invoice",
    purpose: "Declares goods, HS description, quantity, unit price, currency and Incoterm.",
    who: "Prepared by Shebi",
    notes: "Must match packing list and shipping bill values.",
  },
  {
    name: "Packing list",
    purpose: "Shows package count, net/gross weight, dimensions and marks/numbers.",
    who: "Prepared by Shebi",
  },
  {
    name: "Shipping bill / export declaration",
    purpose: "Indian customs export filing for clearance from the gateway.",
    who: "Filed via CHA / customs broker with Shebi support",
  },
  {
    name: "Bill of lading or air waybill",
    purpose: "Transport contract and title/control document for the shipment.",
    who: "Issued by carrier / forwarder",
  },
  {
    name: "Certificate of Origin (CoO)",
    purpose: "Confirms Indian origin; preferential CoO if a trade agreement applies.",
    who: "Chamber / authorised agency with Shebi application",
    notes: "Buyers should state if Form A / preferential CoO is required.",
  },
  {
    name: "GST tax invoice / LUT reference",
    purpose: "Supports zero-rated export supplies under Indian GST rules where applicable.",
    who: "Prepared by Shebi",
  },
  {
    name: "IEC details",
    purpose: "Importer-Exporter Code of the Indian exporter on shipping documents.",
    who: "Shebi Enterprises export identity",
  },
  {
    name: "Mill Test Certificate (MTC) / EN 10204",
    purpose: "Material grade, heat/lot and mechanical/chemical results for metals.",
    who: "Mill / fabricator via Shebi",
    notes: "Commonly 2.2 or 3.1 as required by project specs.",
  },
  {
    name: "Certificate of Conformity / inspection report",
    purpose: "Confirms supply against PO/drawing when third-party inspection is specified.",
    who: "Shebi and/or appointed inspector",
  },
  {
    name: "Fumigation / ISPM-15 certificate",
    purpose: "Required when wooden packaging/pallets must meet phytosanitary rules.",
    who: "Licensed treatment agency",
  },
  {
    name: "Insurance certificate",
    purpose: "Cargo cover when Incoterm includes seller insurance (e.g. CIF/CIP).",
    who: "Insurer via forwarder / Shebi",
  },
  {
    name: "Letter of Credit document set",
    purpose: "Bank presentation pack when payment is by LC (draft, invoice, B/L, CoO, etc.).",
    who: "Aligned jointly to LC terms",
    notes: "Share LC draft early so document wording matches.",
  },
];

/** Guidance for overseas buyers clearing goods into their country. */
export const IMPORT_DOCS: DocItem[] = [
  {
    name: "Import customs entry / bill of entry",
    purpose: "Local customs declaration to clear goods into the destination country.",
    who: "Buyer / destination broker",
  },
  {
    name: "Duty, VAT/GST and levies assessment",
    purpose: "Taxes payable on CIF/customs value as per local tariff for the HS code.",
    who: "Buyer / destination customs",
  },
  {
    name: "Import licence / restricted goods check",
    purpose: "Some fasteners, chemicals or treated wood packs need permits.",
    who: "Buyer responsibility",
    notes: "Sealants/resins may need SDS and DG screening.",
  },
  {
    name: "Product standards evidence",
    purpose: "Project or authority may ask for ASTM/EN/ISO/CE/BIS references and MTCs.",
    who: "Shebi supplies available certificates; buyer confirms acceptance",
  },
  {
    name: "Delivery order / port release",
    purpose: "Carrier release after freight and destination charges are settled.",
    who: "Buyer / consignee agent",
  },
  {
    name: "Warehouse / inland transit documents",
    purpose: "Moves cargo from port/airport to site or bonded warehouse.",
    who: "Buyer logistics partner",
  },
];

export const CLEARANCE_CERTS = [
  {
    title: "Material & quality pack",
    items: [
      "Mill Test Certificates (chemical + mechanical)",
      "Dimensional inspection / QC checklist",
      "Finish confirmation (HDG, passivation, powder coat, mill)",
      "Traceability tags / heat or batch numbers where applicable",
    ],
  },
  {
    title: "Trade & customs pack",
    items: [
      "Commercial invoice + packing list",
      "Shipping bill / export declaration",
      "Bill of lading or air waybill",
      "Certificate of Origin",
      "IEC & GST export references",
    ],
  },
  {
    title: "Packaging & safety pack",
    items: [
      "ISPM-15 / fumigation certificate for wood packs",
      "Packing photographs on request",
      "SDS for sealants, resins or chemicals",
      "Dangerous goods declaration if classified",
    ],
  },
  {
    title: "Project / buyer pack (on request)",
    items: [
      "Third-party inspection release note",
      "Certificate of Conformity to PO/drawings",
      "Warranty / guarantee letter as commercially agreed",
      "Installation guidance notes (non-certified)",
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    title: "1. Share enquiry",
    detail:
      "Send destination country, Incoterm preference, product list/BOQ, drawings, preferred brands and target delivery window.",
  },
  {
    title: "2. Technical & commercial alignment",
    detail:
      "Shebi confirms SKUs/fab drawings, indicative lead time, packing method and export quote (EXW/FOB/CIF etc.).",
  },
  {
    title: "3. PO, advance & production",
    detail:
      "After commercial confirmation, materials are procured/fabricated, inspected and packed for export.",
  },
  {
    title: "4. Document draft review",
    detail:
      "Invoice, packing list, CoO needs and LC wording (if any) are aligned before customs filing.",
  },
  {
    title: "5. Indian customs clearance",
    detail:
      "Shipping bill filing, examination if any, and gateway release with the appointed CHA/forwarder.",
  },
  {
    title: "6. International transit & arrival",
    detail:
      "Ocean/air movement, arrival notice, destination clearance by your broker, then inland delivery to site.",
  },
];

export const PACKING_NOTES = [
  "Export-grade wooden crates or ISPM-15 pallets when wood is used.",
  "Corrosion protection for SS/MS parts (VCI, oil, wrap) as agreed for voyage length.",
  "Segregation by SKU/size with clear marking for site receiving.",
  "Moisture barrier and desiccant for long sea routes when required.",
  "Photo documentation of packed consignments on request.",
];

export const BUYER_CHECKLIST = [
  "Exact delivery country, port/airport and Incoterm",
  "HS codes preference if your broker already classified similar goods",
  "Whether Certificate of Origin must be preferential",
  "Required MTC standard (e.g. EN 10204 3.1) and inspection agency",
  "Payment terms (TT advance, LC at sight, etc.)",
  "Any restricted chemical / sealant rules in your market",
  "Consignee and notify-party details for B/L or AWB",
];

export const EXPORT_IMPORT_FAQS = [
  {
    q: "Does Shebi Enterprises export façade materials internationally?",
    a: "Yes. Shebi Enterprises (Mumbai) can export fasteners, brackets, ACP-related supply, glazing accessories, stone fixings and custom MS/SS fabrication to overseas projects, subject to destination rules and commercial confirmation.",
  },
  {
    q: "What documents are needed to export from India?",
    a: "Typical packs include commercial invoice, packing list, shipping bill, bill of lading or air waybill, Certificate of Origin, GST export references, IEC details, and quality certificates such as MTCs. Extra certificates (fumigation, inspection, SDS) depend on packing and product type.",
  },
  {
    q: "What do importers need for destination clearance?",
    a: "Importers usually need a local customs entry, duty/VAT payment, any import licence, and supporting invoice/packing/transport/CoO/MTC documents. Destination brokers confirm the exact set for your HS code and country.",
  },
  {
    q: "Which Incoterms can Shebi quote?",
    a: "Common options are EXW Mumbai, FOB Indian port/airport, and CIF/CIP to a named destination. DDP may be discussed case-by-case where local partner support is available.",
  },
  {
    q: "Can Shebi provide mill certificates and clearance-related certificates?",
    a: "Yes. Material Test Certificates, Certificate of Origin support, packing/fumigation certificates for wood packs, and inspection/conformity documents can be arranged as specified in the purchase order.",
  },
  {
    q: "How long does an export order take?",
    a: "Lead time depends on stock vs fabrication, inspection, and sailing/flight schedules. Share your destination and packing preferences for a dated export plan with the formal quote.",
  },
  {
    q: "Are catalog prices the same for export?",
    a: "Catalog rates are indicative domestic planning figures. Export quotes add packing, inland haulage, freight, insurance, documentation and destination-specific compliance costs.",
  },
  {
    q: "Who handles customs clearance?",
    a: "Indian export clearance is coordinated with Shebi’s CHA/forwarder under the agreed Incoterm. Destination import clearance is normally handled by the buyer’s broker unless a delivered duty-paid arrangement is expressly agreed.",
  },
];
