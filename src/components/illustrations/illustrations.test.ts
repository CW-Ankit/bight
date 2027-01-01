import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import * as illustrations from './index'

const illustrationEntries = Object.entries(illustrations).filter(
  (entry): entry is [string, React.ComponentType<{ theme?: 'dark' | 'light' }>] =>
    typeof entry[1] === 'function' && entry[0].startsWith('Bight')
)

describe('Bight schematic SVG illustrations', () => {
  it('exports all 14 illustration components plus BightLoadingCanvas alias', () => {
    expect(illustrationEntries.length).toBe(15)
  })

  for (const [name, Component] of illustrationEntries) {
    it(`renders ${name} cleanly in dark and light themes with a11y metadata`, () => {
      for (const theme of ['dark', 'light'] as const) {
        const markup = renderToStaticMarkup(React.createElement(Component, { theme }))
        expect(markup.startsWith('<svg')).toBe(true)
        expect(markup.endsWith('</svg>')).toBe(true)
        expect(markup).toContain('role="img"')
        expect(markup).toContain('aria-label=')
        expect(markup).not.toContain('NaN')
        expect(markup).not.toContain('undefined')
      }
    })
  }
})
