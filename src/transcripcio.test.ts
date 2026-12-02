import { describe, expect, it } from 'vitest'
import { diccionariDe, transcriu, transcriuMot } from './transcripcio'

describe('transcripció', () => {
  it.each([
    ['שָׁלוֹם', 'shalom'], ['אֲנִי', 'ani'], ['תַּלְמִידָה', 'talmida'], ['חָדָשׁ', 'ḥadash'], ['טוֹבָה', 'tova'],
    ['הוּא', 'hu'], ['הִיא', 'hi'], ['גְּדוֹלָה', 'gdola'], ['יְלָדִים', 'yeladim'], ['סְפָרִים', 'sfarim'],
    ['תְּמוּנָה', 'tmuna'], ['זָכָר', 'zakhar'], ['אֲנַחְנוּ', 'anaḥnu'], ['מְאוֹד', 'meod'], ['אִשָּׁה', 'isha'],
    ['גָּרִים', 'garim'], ['לוֹמְדִים', 'lomdim'], ['עוֹבֶדֶת', 'ovedet'], ['יָפֶה', 'yafe'], ['קָטָן', 'katan'], ['מְעַנְייֵן', 'meanyen'], ['עַכְשָׁיו', 'akhshav'], ['אֵיזֶה', 'eize'], ['יְהוּדִי', 'yehudi'], ['מְכוֹנִיּוֹת', 'mekhoniyot'],
  ])('%s → %s', (h, t) => expect(transcriuMot(h)).toBe(t))

  it('una línia: puntuació i guió de diàleg', () => {
    expect(transcriu('— זֶה סֵפֶר.')).toBe('— ze sefer.')
    expect(transcriu('מַה זֶּה?')).toBe('ma ze?')
  })
  it('sense vocals no transcriu', () => expect(transcriu('זה ספר')).toBe(''))
  it('el vocabulari mana', () => {
    const d = diccionariDe([{ hebreu: 'מְעַנְיֵן', translit: 'meanyen' }, { hebreu: 'נָעִים מְאוֹד', translit: 'naim meod' }])
    expect(transcriu('הַסֵּפֶר מְעַנְיֵן', d)).toBe('hasefer meanyen')
  })
})
