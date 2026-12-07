// Ordering is off until a licensed Malaysian importer-wholesaler is in place.
// With it off, the site is a catalogue: buyers build a list and request a quote.
// Set ORDERING_ENABLED=true in the host's settings to bring checkout back.
export const ORDERING_ENABLED = process.env.ORDERING_ENABLED === "true";

export const BUSINESS_TYPES: { value: string; label: string }[] = [
  { value: "pharmacy", label: "Farmasi" },
  { value: "clinic", label: "Klinik" },
  { value: "hospital", label: "Hospital" },
  { value: "distributor", label: "Pengedar / Pemborong" },
  { value: "other", label: "Lain-lain" },
];
