import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/svelte'
import Marques from './Marques.svelte'

describe('Marques', () => {
  it('perComprovar mostra «⁇ per comprovar»', async () => {
    render(Marques, { perComprovar: true })
    expect(screen.getByText('⁇ per comprovar')).toBeTruthy()
  })
  it('extra mostra «extra»; sense res no mostra res', async () => {
    const { container, rerender } = render(Marques, { extra: true })
    expect(screen.getByText('extra')).toBeTruthy()
    await rerender({ extra: undefined })
    expect(container.textContent).toBe('')
  })
})
