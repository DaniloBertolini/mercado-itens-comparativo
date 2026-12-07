// Modelo da Compra (ver CONTEXT.md). Valores em centavos, pesos em gramas.

/** Como o Item foi conferido no caixa. */
export type Check =
  | { kind: 'pending' }
  /** O caixa cobrou exatamente o anotado. */
  | { kind: 'ok' }
  /**
   * O caixa cobrou algo diferente. `price` é por unidade (ou por kg, no Item por peso).
   * `quantity` vale para Item por unidade; `grams` para Item por peso (opcional).
   */
  | { kind: 'charged'; price: number; quantity: number; grams: number | null };

interface ItemBase {
  id: string;
  name: string;
  /** Preço da gôndola: por unidade, ou por kg no Item por peso. */
  price: number;
  note: string;
  photoId: string | null;
  check: Check;
}

export interface UnitItem extends ItemBase {
  kind: 'unit';
  quantity: number;
}

export interface WeightItem extends ItemBase {
  kind: 'weight';
  /** Peso da etiqueta da balança, se anotado. */
  grams: number | null;
}

export type Item = UnitItem | WeightItem;

/** Item não anotado: cobrado pelo caixa sem estar na Compra. */
export interface Unlisted {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Compra {
  items: Item[];
  unlisted: Unlisted[];
  /** Total cobrado pelo caixa, quando informado na Conferência. */
  totalCharged: number | null;
}

export const emptyCompra = (): Compra => ({ items: [], unlisted: [], totalCharged: null });

export function newId(): string {
  return crypto.randomUUID();
}
