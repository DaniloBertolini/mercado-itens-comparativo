import { describe, expect, it } from 'vitest';
import type { Check, Compra, Item } from './compra';
import { evaluateItem, expectedOf, summarize } from './conferencia';

const unit = (price: number, quantity = 1, check: Check = { kind: 'pending' }): Item => ({
  id: 'u', name: 'arroz', kind: 'unit', price, quantity, note: '', photoId: null, check,
});
const weight = (price: number, grams: number | null, check: Check = { kind: 'pending' }): Item => ({
  id: 'w', name: 'banana', kind: 'weight', price, grams, note: '', photoId: null, check,
});
const charged = (price: number, quantity = 1, grams: number | null = null): Check =>
  ({ kind: 'charged', price, quantity, grams });

describe('expectedOf', () => {
  it('unidade: preço × quantidade', () => {
    expect(expectedOf(unit(899, 3))).toBe(2697);
  });
  it('peso: preço/kg × peso', () => {
    expect(expectedOf(weight(699, 1250))).toBe(874);
  });
  it('peso sem peso anotado: desconhecido', () => {
    expect(expectedOf(weight(699, null))).toBeNull();
  });
});

describe('evaluateItem — unidade', () => {
  it('pendente enquanto não conferido', () => {
    expect(evaluateItem(unit(899)).verdict).toBe('pending');
  });
  it('✅ bate', () => {
    const r = evaluateItem(unit(899, 2, { kind: 'ok' }));
    expect(r.verdict).toBe('ok');
    expect(r.diff).toBe(0);
  });
  it('preço cobrado maior é Divergência', () => {
    const r = evaluateItem(unit(899, 2, charged(949, 2)));
    expect(r.verdict).toBe('divergent');
    expect(r.priceDiff).toBe(50);
    expect(r.diff).toBe(100);
  });
  it('um centavo já conta', () => {
    expect(evaluateItem(unit(899, 1, charged(900))).verdict).toBe('divergent');
  });
  it('preço cobrado menor é a seu favor', () => {
    const r = evaluateItem(unit(899, 1, charged(849)));
    expect(r.verdict).toBe('favor');
    expect(r.diff).toBe(-50);
  });
  it('mesmo preço com quantidade a mais (passou duas vezes) é Divergência', () => {
    const r = evaluateItem(unit(899, 1, charged(899, 2)));
    expect(r.verdict).toBe('divergent');
    expect(r.diff).toBe(899);
  });
  it('quantidade a menos é a seu favor', () => {
    expect(evaluateItem(unit(899, 3, charged(899, 2))).verdict).toBe('favor');
  });
  it('preço maior com quantidade menor ainda é Divergência', () => {
    expect(evaluateItem(unit(899, 3, charged(999, 2))).verdict).toBe('divergent');
  });
  it('valores cobrados iguais aos anotados contam como ok', () => {
    expect(evaluateItem(unit(899, 2, charged(899, 2))).verdict).toBe('ok');
  });
});

describe('evaluateItem — peso', () => {
  it('preço/kg maior é Divergência, mesmo sem peso nenhum', () => {
    const r = evaluateItem(weight(699, null, charged(799)));
    expect(r.verdict).toBe('divergent');
    expect(r.priceDiff).toBe(100);
    expect(r.diff).toBeNull();
  });
  it('sem peso anotado usa o peso cobrado para estimar a diferença', () => {
    const r = evaluateItem(weight(699, null, charged(799, 1, 1000)));
    expect(r.expected).toBe(699);
    expect(r.charged).toBe(799);
    expect(r.diff).toBe(100);
  });
  it('peso cobrado maior que o da etiqueta é Divergência', () => {
    const r = evaluateItem(weight(699, 1000, charged(699, 1, 1100)));
    expect(r.verdict).toBe('divergent');
    expect(r.diff).toBe(70);
  });
  it('peso cobrado não informado não compara peso', () => {
    expect(evaluateItem(weight(699, 1000, charged(699))).verdict).toBe('ok');
  });
  it('peso cobrado menor é a seu favor', () => {
    expect(evaluateItem(weight(699, 1000, charged(699, 1, 900))).verdict).toBe('favor');
  });
});

describe('summarize', () => {
  const compra = (over: Partial<Compra>): Compra => ({ items: [], unlisted: [], totalCharged: null, ...over });

  it('soma o Total esperado e conta peso sem valor conhecido', () => {
    const s = summarize(compra({ items: [unit(899, 2), weight(699, null)] }));
    expect(s.expectedTotal).toBe(1798);
    expect(s.unknownCount).toBe(1);
    expect(s.totalDiff).toBeNull();
  });
  it('compara o Total cobrado com o esperado', () => {
    const s = summarize(compra({ items: [unit(899, 2)], totalCharged: 1898 }));
    expect(s.totalDiff).toBe(100);
  });
  it('Item não anotado é sempre Divergência', () => {
    const s = summarize(compra({
      items: [unit(899, 1, { kind: 'ok' })],
      unlisted: [{ id: 'x', name: 'sacola', price: 25, quantity: 2 }],
    }));
    expect(s.divergentCount).toBe(1);
    expect(s.unlistedTotal).toBe(50);
  });
  it('conta pendentes e divergentes', () => {
    const s = summarize(compra({ items: [unit(899), unit(500, 1, charged(600)), unit(300, 1, { kind: 'ok' })] }));
    expect(s.pendingCount).toBe(1);
    expect(s.divergentCount).toBe(1);
  });
});
