import { describe, expect, it } from 'vitest'
import { fitxersFluent, ilustrada, llegeixImatge } from './imatge'

describe('llegeixImatge', () => {
  it('Fluent simple', () => {
    expect(llegeixImatge('fluent:house')).toEqual({ tipus: 'fluent', slug: 'house' })
  })
  it('composta: mà + persona, i *2 per a dues persones', () => {
    expect(llegeixImatge('fluent:backhand-index-pointing-right+woman')).toEqual({ tipus: 'composta', ma: 'backhand-index-pointing-right', persona: 'woman', dues: false })
    expect(llegeixImatge('fluent:index-pointing-at-the-viewer+man*2')).toEqual({ tipus: 'composta', ma: 'index-pointing-at-the-viewer', persona: 'man', dues: true })
    expect(fitxersFluent(llegeixImatge('fluent:raised-hand+people-hugging'))).toEqual(['raised-hand.svg', 'people-hugging.svg'])
  })
  it('color', () => {
    expect(llegeixImatge('color:#ffffff')).toEqual({ tipus: 'color', hex: '#ffffff' })
    expect(llegeixImatge('color:blanc')).toBeNull()
  })
  it('formats incorrectes', () => {
    for (const n of ['fluent:', 'fluent:a+b+c', 'fluent:A', 'fluent:a+', 'fluent:a+b*3']) expect(llegeixImatge(n)).toBeNull()
  })
  it('il·lustrada: Fluent, composta o color; no Phosphor ni res', () => {
    expect(ilustrada('fluent:house')).toBe(true)
    expect(ilustrada('fluent:raised-hand+man')).toBe(true)
    expect(ilustrada('color:#000000')).toBe(true)
    expect(ilustrada('house')).toBe(false)
    expect(ilustrada(undefined)).toBe(false)
  })
})
