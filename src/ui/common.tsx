import type { Item } from '../core/compra';
import { formatBRL, gramsToInput } from '../core/money';

/** "2 × R$ 8,99" ou "R$ 6,99/kg · 0,482 kg". */
export function describeAnnotated(item: Item): string {
  if (item.kind === 'unit') return `${item.quantity} × ${formatBRL(item.price)}`;
  return `${formatBRL(item.price)}/kg${item.grams ? ` · ${gramsToInput(item.grams)} kg` : ''}`;
}

/** Etiqueta curta de quantidade: "3×", "1,25kg" ou "kg". */
export function quantityChip(item: Item): string {
  if (item.kind === 'unit') return `${item.quantity}×`;
  if (!item.grams) return 'kg';
  return `${(item.grams / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}kg`;
}

export function Chip({ item }: { item: Item }) {
  return <span class="chip">{quantityChip(item)}</span>;
}

export function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div class="stepper-field">
      <span>{label}</span>
      <StepperControl value={value} onChange={onChange} label={label} />
    </div>
  );
}

export function StepperControl({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div class="stepper" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} aria-label="menos">
        <MinusIcon />
      </button>
      <output>{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="mais">
        <PlusIcon />
      </button>
    </div>
  );
}

const svg = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  'aria-hidden': true,
} as const;

export const PlusIcon = () => (
  <svg {...svg}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const MinusIcon = () => (
  <svg {...svg}>
    <path d="M5 12h14" />
  </svg>
);

export const CameraIcon = () => (
  <svg {...svg}>
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);

export const PencilIcon = () => (
  <svg {...svg}>
    <path d="M4 20h4L19 9l-4-4L4 16z" />
    <path d="M13.5 6.5l4 4" />
  </svg>
);

export const CheckIcon = () => (
  <svg {...svg} stroke-width={2.6}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const NotEqualIcon = () => (
  <svg {...svg} stroke-width={2.4}>
    <path d="M5 9.5h14M5 14.5h14M15 5L9 19" />
  </svg>
);
