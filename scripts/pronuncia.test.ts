import { describe, expect, it } from 'vitest'
import { formesHomografes, pronunciaFrase } from './pronuncia'

describe('pronúncia de l\'hebreu', () => {
  it('una frase va sense niqqud', () => {
    expect(pronunciaFrase('אֲנִי לֹא תַּייָּר.')).toBe('אני לא תייר.')
  })
  it('masculí i femení que sense vocals s\'escriuen igual es diuen amb niqqud', () => {
    expect(formesHomografes('מוֹרֶה, מוֹרָה')).toBe(true)
    expect(pronunciaFrase('מוֹרֶה, מוֹרָה')).toBe('מוֹרֶה, מוֹרָה')
    expect(pronunciaFrase('יָפֶה, יָפָה, יָפִים, יָפוֹת')).toBe('יָפֶה, יָפָה, יָפִים, יָפוֹת')
  })
  it('les parelles que ja es distingeixen sense vocals continuen sense niqqud', () => {
    expect(formesHomografes('תַּלְמִיד, תַּלְמִידָה')).toBe(false)
    expect(pronunciaFrase('תַּלְמִיד, תַּלְמִידָה')).toBe('תלמיד, תלמידה')
    expect(formesHomografes('מוֹרֶה')).toBe(false)
  })
})
