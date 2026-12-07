// Dinheiro sempre em centavos inteiros e peso sempre em gramas inteiras:
// conta de float em preço gera "R$ 0,01" fantasma, que no caixa vira discussão.

/** Lê um número digitado no padrão brasileiro ("1.234,56", "8,99") ou com ponto ("8.99"). */
function parseDecimal(text: string): number | null {
  let s = text.replace(/[^\d.,-]/g, '');
  if (!s || s.includes('-')) return null;
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
  }
  if (!/^\d*\.?\d*$/.test(s) || s === '.') return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Texto → centavos. `null` se vazio, zero ou inválido. */
export function parsePrice(text: string): number | null {
  const n = parseDecimal(text);
  return n === null ? null : Math.round(n * 100);
}

/** Texto em kg → gramas. `null` se vazio, zero ou inválido. */
export function parseKilos(text: string): number | null {
  const n = parseDecimal(text);
  return n === null ? null : Math.round(n * 1000);
}

const brl = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatBRL(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  return `${sign}R$ ${brl.format(Math.abs(cents) / 100)}`;
}

/** Centavos → texto para preencher um campo ("8,99"). */
export function centsToInput(cents: number): string {
  return brl.format(cents / 100).replace(/\./g, '');
}

const kg = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export function formatKilos(grams: number): string {
  return `${kg.format(grams / 1000)} kg`;
}

export function gramsToInput(grams: number): string {
  return kg.format(grams / 1000);
}

/** Preço por kg (centavos) × peso (gramas) → centavos. */
export function priceForWeight(pricePerKilo: number, grams: number): number {
  return Math.round((pricePerKilo * grams) / 1000);
}
