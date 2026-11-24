import { describe, expect, it } from 'vitest'
import { pronunciaCa } from './pronuncia-ca'

describe('pronúncia del català', () => {
  it('Doris es diu amb o oberta i tònica', () => {
    expect(pronunciaCa('Jo sóc la Doris.')).toBe('Jo sóc la Dòris.')
    expect(pronunciaCa('És amic de la Doris, oi? Doris!')).toBe('És amic de la Dòris, oi? Dòris!')
  })
  it('només paraules senceres; la resta, igual', () => {
    expect(pronunciaCa('Dorisa i Doriset')).toBe('Dorisa i Doriset')
    expect(pronunciaCa('Hola, sóc en Roberto.')).toBe('Hola, sóc en Roberto.')
  })
})
