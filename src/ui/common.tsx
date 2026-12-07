import type { Item } from '../core/compra';
import { formatBRL, gramsToInput } from '../core/money';

/** "2 × R$ 8,99" ou "R$ 6,99/kg · 0,482 kg". */
export function describeAnnotated(item: Item): string {
  if (item.kind === 'unit') return `${item.quantity} × ${formatBRL(item.price)}`;
  return `${formatBRL(item.price)}/kg${item.grams ? ` · ${gramsToInput(item.grams)} kg` : ''}`;
}

export function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div class="stepper-field">
      <span>{label}</span>
      <div class="stepper" aria-label={label}>
        <button type="button" onClick={() => onChange(Math.max(1, value - 1))} aria-label="menos">
          −
        </button>
        <output>{value}</output>
        <button type="button" onClick={() => onChange(value + 1)} aria-label="mais">
          +
        </button>
      </div>
    </div>
  );
}
