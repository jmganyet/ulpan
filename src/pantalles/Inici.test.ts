import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/svelte'
import Inici from './Inici.svelte'
import { progresBuit } from '../progres/srs'
import type { EntradaIndex } from '../contingut/index'

const index: EntradaIndex[] = Array.from({ length: 10 }, (_, i) => ({
  id: `u${String(i + 1).padStart(2, '0')}`, num: i + 1, titol: `Unitat ${i + 1}`, color: `#00000${i % 10}`,
  pagines: [`pag-${String(i + 2).padStart(2, '0')}`], textos: 1, paraules: 4, exercicis: 0,
}))
afterEach(cleanup)

describe('Inici', () => {
  it('mostra «3 per repassar» i les deu unitats amb el seu color', async () => {
    const p = progresBuit()
    for (const id of ['u01-0', 'u01-1', 'u02-0']) p.fitxes[id] = { caixa: 1, venc: 0, encerts: 0, errors: 0 }
    p.fitxes['u99-0'] = { caixa: 1, venc: 0, encerts: 0, errors: 0 } // desconeguda: s'ignora
    const { container } = render(Inici, { index, progres: p, ara: 1000 })
    expect(container.querySelector('.xifra')!.textContent).toContain('3')
    expect(screen.getByText('Comença el repàs').getAttribute('href')).toBe('#/repas/sessio')
    const links = container.querySelectorAll('a.unitat')
    expect(links.length).toBe(10)
    expect(links[0].getAttribute('href')).toBe('#/u/u01')
    expect((links[3] as HTMLElement).style.getPropertyValue('--u')).not.toBe('')
    expect(links[0].querySelector('[role="meter"]')).toBeTruthy()
  })
  it('mostra «On ho vas deixar» amb enllaç al pas', async () => {
    const p = { ...progresBuit(), darrera: { unitat: 'u05', pas: 'text/pag-28' } }
    const { container } = render(Inici, { index, progres: p, ara: 1000 })
    expect(container.querySelector('a.continua')!.getAttribute('href')).toBe('#/u/u05/text/pag-28')
  })
  it('sense fitxes vençudes ho diu', async () => {
    const p = { ...progresBuit(), vist: { 'u01-0': 1 } }
    render(Inici, { index, progres: p, ara: 1000 })
    expect(screen.getByText('Ho tens tot al dia')).toBeTruthy()
    expect(screen.getByText('Aprèn paraules noves')).toBeTruthy()
  })
  it('el primer dia, la benvinguda', async () => {
    render(Inici, { index, progres: progresBuit(), ara: 1000 })
    expect(screen.getByText('Benvingut a Bereixit')).toBeTruthy()
    expect(screen.getByText('Comença per la unitat 1').getAttribute('href')).toBe('#/u/u01')
    expect(screen.getByText("Primer, l'alefat").getAttribute('href')).toBe('#/alefat')
  })
})
