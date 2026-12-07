import type { Compra, Item } from './compra';
import { priceForWeight } from './money';

/**
 * - `pending`: ainda não conferido.
 * - `ok`: cobrado igual ao anotado.
 * - `favor`: cobrado a menos (preço, quantidade ou peso) — "a seu favor".
 * - `divergent`: cobrado a mais — é o que se contesta.
 */
export type Verdict = 'pending' | 'ok' | 'favor' | 'divergent';

export interface ItemResult {
  item: Item;
  verdict: Verdict;
  /** Valor esperado da linha (centavos), se calculável. */
  expected: number | null;
  /** Valor cobrado da linha (centavos), se calculável. */
  charged: number | null;
  /** charged − expected, se os dois forem conhecidos. */
  diff: number | null;
  /** Preço cobrado − Preço da gôndola (por unidade ou por kg). */
  priceDiff: number | null;
}

/** Valor esperado do Item pela anotação na gôndola. */
export function expectedOf(item: Item): number | null {
  if (item.kind === 'unit') return item.price * item.quantity;
  return item.grams === null ? null : priceForWeight(item.price, item.grams);
}

const sign = (n: number) => Math.sign(n);

export function evaluateItem(item: Item): ItemResult {
  const expected = expectedOf(item);
  const { check } = item;

  if (check.kind === 'pending') {
    return { item, verdict: 'pending', expected, charged: null, diff: null, priceDiff: null };
  }
  if (check.kind === 'ok') {
    return { item, verdict: 'ok', expected, charged: expected, diff: expected === null ? null : 0, priceDiff: 0 };
  }

  const priceDiff = check.price - item.price;
  let amountDiff: number; // sinal da diferença de quantidade/peso
  let exp = expected;
  let charged: number | null;

  if (item.kind === 'unit') {
    amountDiff = check.quantity - item.quantity;
    charged = check.price * check.quantity;
  } else {
    // Peso só se compara quando os dois lados informaram.
    amountDiff = item.grams !== null && check.grams !== null ? check.grams - item.grams : 0;
    // Sem peso na gôndola, o peso do caixa serve de base para estimar o esperado.
    const grams = check.grams ?? item.grams;
    if (exp === null && check.grams !== null) exp = priceForWeight(item.price, check.grams);
    charged = grams === null ? null : priceForWeight(check.price, grams);
  }

  const signs = [sign(priceDiff), sign(amountDiff)];
  const verdict: Verdict = signs.includes(1) ? 'divergent' : signs.includes(-1) ? 'favor' : 'ok';
  const diff = exp !== null && charged !== null ? charged - exp : null;

  return { item, verdict, expected: exp, charged, diff, priceDiff };
}

export interface Summary {
  results: ItemResult[];
  /** Soma dos valores esperados conhecidos. */
  expectedTotal: number;
  /** Itens por peso cujo valor esperado ainda é desconhecido (fora do total). */
  unknownCount: number;
  unlistedTotal: number;
  /** Total cobrado − Total esperado. `null` sem Total cobrado ou com itens de valor desconhecido. */
  totalDiff: number | null;
  pendingCount: number;
  divergentCount: number;
}

export function summarize(compra: Compra): Summary {
  const results = compra.items.map(evaluateItem);
  let expectedTotal = 0;
  let unknownCount = 0;
  for (const r of results) {
    if (r.expected === null) unknownCount++;
    else expectedTotal += r.expected;
  }
  const unlistedTotal = compra.unlisted.reduce((s, u) => s + u.price * u.quantity, 0);
  // Item não anotado entra no total cobrado, mas não no esperado: ele mesmo já é a Divergência.
  const totalDiff =
    compra.totalCharged === null || unknownCount > 0 ? null : compra.totalCharged - expectedTotal;

  return {
    results,
    expectedTotal,
    unknownCount,
    unlistedTotal,
    totalDiff,
    pendingCount: results.filter((r) => r.verdict === 'pending').length,
    divergentCount: results.filter((r) => r.verdict === 'divergent').length + compra.unlisted.length,
  };
}
