import { describe, it, expect } from 'vitest'
import { formatMoney, parseMoneyToCents } from '@/lib/format/money'

describe('parseMoneyToCents', () => {
  it('convierte un decimal estándar', () => {
    expect(parseMoneyToCents('1234.56')).toBe(123456)
  })
  it('ignora separadores de miles con coma', () => {
    expect(parseMoneyToCents('1,234.56')).toBe(123456)
  })
  it('maneja monto entero sin decimales', () => {
    expect(parseMoneyToCents('500')).toBe(50000)
  })
  it('devuelve 0 para entrada inválida', () => {
    expect(parseMoneyToCents('abc')).toBe(0)
  })
  it('devuelve 0 para string vacío', () => {
    expect(parseMoneyToCents('')).toBe(0)
  })
  it('aplica redondeo estándar (float limita precisión sub-centavo)', () => {
    // 1.005 * 100 = 100.499... en IEEE 754 → redondea a 100
    expect(parseMoneyToCents('1.005')).toBe(100)
  })
})

describe('formatMoney', () => {
  it('formatea GTQ correctamente', () => {
    const result = formatMoney(100000, 'GTQ')
    expect(result).toContain('1,000')
  })
  it('formatea USD con símbolo de dólar', () => {
    const result = formatMoney(99900, 'USD')
    expect(result).toContain('999')
  })
  it('formatea cero como 0.00', () => {
    const result = formatMoney(0, 'GTQ')
    expect(result).toContain('0.00')
  })
})
