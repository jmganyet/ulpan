import { describe, expect, it } from 'vitest'
import { textProgres } from './insignies'
describe('textProgres', () => {
  it('apostrofa i fa el singular', () => {
    expect(textProgres(0, 1, 'sessions')).toBe("0 d'1 sessió")
    expect(textProgres(2, 11, 'paraules')).toBe("2 d'11 paraules")
    expect(textProgres(6, 7, 'dies')).toBe('6 de 7 dies')
  })
})
