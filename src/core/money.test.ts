import { describe, expect, it } from 'vitest';
import { formatBRL, formatKilos, parseKilos, parsePrice } from './money';

describe('parsePrice', () => {
  it('aceita vírgula ou ponto como separador decimal', () => {
    expect(parsePrice('8,99')).toBe(899);
    expect(parsePrice('8.99')).toBe(899);
    expect(parsePrice('R$ 12,5')).toBe(1250);
  });
  it('aceita milhar no formato brasileiro', () => {
    expect(parsePrice('1.234,56')).toBe(123456);
  });
  it('inteiro é reais, não centavos', () => {
    expect(parsePrice('7')).toBe(700);
  });
  it('rejeita vazio, zero e lixo', () => {
    expect(parsePrice('')).toBeNull();
    expect(parsePrice('0')).toBeNull();
    expect(parsePrice('abc')).toBeNull();
    expect(parsePrice('-3')).toBeNull();
  });
});

describe('parseKilos', () => {
  it('converte kg em gramas', () => {
    expect(parseKilos('1,25')).toBe(1250);
    expect(parseKilos('0.482')).toBe(482);
  });
  it('rejeita vazio e zero', () => {
    expect(parseKilos('')).toBeNull();
    expect(parseKilos('0')).toBeNull();
  });
});

describe('format', () => {
  it('formata reais', () => {
    expect(formatBRL(123456)).toBe('R$ 1.234,56');
    expect(formatBRL(-580)).toBe('-R$ 5,80');
  });
  it('formata kg', () => {
    expect(formatKilos(482)).toBe('0,482 kg');
  });
});
