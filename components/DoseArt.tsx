// Original line illustrations, one per dose form, shown when a product has no photo of
// its own. They are deliberately drawings, so nobody takes them for the actual pack.

export const PLACEHOLDER_IMAGE = /product-placeholder/i;

export function hasRealPhoto(url?: string | null): url is string {
  return Boolean(url) && !PLACEHOLDER_IMAGE.test(url as string);
}

type Form = "tablet" | "capsule" | "bottle" | "drops" | "tub" | "sachet" | "tube" | "rollon" | "box";

const LABELS: Record<Form, string> = {
  tablet: "Tablet",
  capsule: "Kapsul",
  bottle: "Sirap / Cecair",
  drops: "Titisan",
  tub: "Serbuk",
  sachet: "Sachet",
  tube: "Krim / Gel",
  rollon: "Sapuan",
  box: "Produk",
};

export function doseForm(title: string): Form {
  const s = title.toLowerCase();
  if (/\bdrops?\b/.test(s)) return "drops";
  if (/\bsachets?\b/.test(s)) return "sachet";
  if (/\broll[\s-]?on\b|\bspray\b/.test(s)) return "rollon";
  if (/\b(cream|gel|ointment|lotion|face wash|serum)\b/.test(s)) return "tube";
  if (/\b(syrup|suspension|solution|liquid|tonic|oil|shampoo|juice|drink)\b/.test(s)) return "bottle";
  if (/\b(powder|protein|whey|gainer|granules|isolate|bcaa|eaa|creatine)\b/.test(s)) return "tub";
  if (/\b(capsules?|caps|softgels?)\b/.test(s)) return "capsule";
  if (/\b(tablets?|tabs?|lozenges?)\b/.test(s)) return "tablet";
  return "box";
}

function Shape({ form }: { form: Form }) {
  switch (form) {
    case "tablet":
      return (
        <>
          <rect x="22" y="30" width="76" height="60" rx="8" />
          {[0, 1, 2].map((c) => [0, 1].map((r) => <circle key={`${c}${r}`} cx={40 + c * 20} cy={48 + r * 24} r="7" className="hi" />))}
        </>
      );
    case "capsule":
      return (
        <g transform="rotate(-35 60 60)">
          <rect x="24" y="44" width="72" height="32" rx="16" />
          <path d="M60 44h20a16 16 0 0 1 0 32H60z" className="fill" />
        </g>
      );
    case "bottle":
      return (
        <>
          <rect x="48" y="18" width="24" height="12" rx="3" className="fill" />
          <path d="M50 30v8c-8 4-12 10-12 18v40a6 6 0 0 0 6 6h32a6 6 0 0 0 6-6V56c0-8-4-14-12-18v-8" />
          <rect x="44" y="62" width="32" height="24" rx="3" className="hi" />
        </>
      );
    case "drops":
      return (
        <>
          <path d="M54 14h12v14H54z" className="fill" />
          <path d="M56 28l-2 10h12l-2-10" />
          <rect x="44" y="38" width="32" height="50" rx="6" />
          <path d="M60 96c-5 6-7 9-7 12a7 7 0 0 0 14 0c0-3-2-6-7-12z" className="hi" />
        </>
      );
    case "tub":
      return (
        <>
          <rect x="30" y="24" width="60" height="14" rx="4" className="fill" />
          <path d="M34 38h52l-3 58a6 6 0 0 1-6 6H43a6 6 0 0 1-6-6z" />
          <rect x="44" y="54" width="32" height="28" rx="3" className="hi" />
        </>
      );
    case "sachet":
      return (
        <>
          <rect x="34" y="20" width="52" height="80" rx="4" />
          <path d="M34 32h52M34 88h52" />
          <rect x="46" y="48" width="28" height="24" rx="3" className="hi" />
        </>
      );
    case "tube":
      return (
        <>
          <rect x="52" y="14" width="16" height="14" rx="3" className="fill" />
          <path d="M46 28h28l8 62H38z" />
          <path d="M36 90h48v10H36z" />
          <path d="M50 46h20M48 58h24" className="hi" />
        </>
      );
    case "rollon":
      return (
        <>
          <circle cx="60" cy="26" r="10" className="fill" />
          <path d="M48 36h24v10H48z" />
          <rect x="42" y="46" width="36" height="56" rx="8" />
          <rect x="48" y="60" width="24" height="22" rx="3" className="hi" />
        </>
      );
    default:
      return (
        <>
          <path d="M26 44l34-18 34 18v36L60 98 26 80z" />
          <path d="M26 44l34 18 34-18M60 62v36" />
          <path d="M43 35l34 18" className="hi" />
        </>
      );
  }
}

export function DoseArt({ title, compact = false }: { title: string; compact?: boolean }) {
  const form = doseForm(title);
  return (
    <div className={`dose-art${compact ? " compact" : ""}`} role="img" aria-label={`Ilustrasi: ${LABELS[form]}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <Shape form={form} />
      </svg>
      {compact ? null : <span>{LABELS[form]}</span>}
    </div>
  );
}
