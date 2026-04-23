import { describe, it, expect } from 'vitest'
import {
  DailyEntrySchema,
  MonthlyFixedSchema,
  DateStringSchema,
  YearMonthSchema,
} from '@/lib/schemas/entries'

describe('DateStringSchema', () => {
  it('acepta formato YYYY-MM-DD válido', () => {
    expect(DateStringSchema.safeParse('2024-01-15').success).toBe(true)
  })
  it('rechaza formato DD/MM/YYYY', () => {
    expect(DateStringSchema.safeParse('15/01/2024').success).toBe(false)
  })
  it('rechaza string vacío', () => {
    expect(DateStringSchema.safeParse('').success).toBe(false)
  })
})

describe('YearMonthSchema', () => {
  it('acepta YYYY-MM válido', () => {
    expect(YearMonthSchema.safeParse('2024-03').success).toBe(true)
  })
  it('rechaza mes 00', () => {
    expect(YearMonthSchema.safeParse('2024-00').success).toBe(false)
  })
  it('rechaza mes 13', () => {
    expect(YearMonthSchema.safeParse('2024-13').success).toBe(false)
  })
})

describe('DailyEntrySchema', () => {
  const valid = {
    date: '2024-01-15',
    revenue_cents: 500000,
    cogs_cents: 200000,
    variable_opex_cents: 50000,
  }

  it('acepta entrada válida', () => {
    expect(DailyEntrySchema.safeParse(valid).success).toBe(true)
  })
  it('rechaza centavos negativos', () => {
    expect(DailyEntrySchema.safeParse({ ...valid, revenue_cents: -1 }).success).toBe(false)
  })
  it('rechaza centavos no enteros', () => {
    expect(DailyEntrySchema.safeParse({ ...valid, revenue_cents: 1.5 }).success).toBe(false)
  })
  it('rechaza nota mayor a 500 caracteres', () => {
    expect(
      DailyEntrySchema.safeParse({ ...valid, note: 'x'.repeat(501) }).success
    ).toBe(false)
  })
})

describe('MonthlyFixedSchema', () => {
  it('acepta entrada válida', () => {
    expect(
      MonthlyFixedSchema.safeParse({ year_month: '2024-03', fixed_opex_cents: 100000 }).success
    ).toBe(true)
  })
  it('rechaza mes inválido en year_month', () => {
    expect(
      MonthlyFixedSchema.safeParse({ year_month: '2024-13', fixed_opex_cents: 100000 }).success
    ).toBe(false)
  })
})
