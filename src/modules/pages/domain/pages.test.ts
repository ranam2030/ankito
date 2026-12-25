import { describe, expect, it } from 'vitest'
import { pageInput, pageSummary, pageTemplates, parseBody, parseInline } from './pages'

describe('CMS page text (J8)', () => {
  it('reads headings, lists and paragraphs from plain text', () => {
    expect(parseBody('## Story\r\n\r\nLine one\nline two\n\n- a\n- b\n\n### Small\n\n\n')).toEqual([
      { kind: 'h2', text: 'Story' },
      { kind: 'p', text: 'Line one line two' },
      { kind: 'ul', items: ['a', 'b'] },
      { kind: 'h3', text: 'Small' },
    ])
    expect(parseBody('')).toEqual([])
  })

  it('bold runs stay text, never markup', () => {
    expect(parseInline('Return in **7 days** <b>x</b>')).toEqual([
      { bold: false, text: 'Return in ' },
      { bold: true, text: '7 days' },
      { bold: false, text: ' <b>x</b>' },
    ])
  })

  it('links open only safe addresses; anything else stays as typed', () => {
    expect(
      parseInline('Ask on [WhatsApp](https://wa.me/1), see [delivery](/page/delivery) **now**'),
    ).toEqual([
      { bold: false, text: 'Ask on ' },
      { bold: false, text: 'WhatsApp', href: 'https://wa.me/1' },
      { bold: false, text: ', see ' },
      { bold: false, text: 'delivery', href: '/page/delivery' },
      { bold: false, text: ' ' },
      { bold: true, text: 'now' },
    ])
    expect(parseInline('**[all](/a) bold**')).toEqual([{ bold: true, text: '[all](/a) bold' }])
    expect(parseInline('[call](tel:+8801) [mail](mailto:a@b.co)').map((r) => r.href)).toEqual([
      'tel:+8801',
      undefined,
      'mailto:a@b.co',
    ])
    for (const bad of [
      '[x](javascript:alert(1))',
      '[x](//evil.example)',
      '[x](http://plain.example)',
    ])
      expect(parseInline(bad).some((r) => 'href' in r)).toBe(false)
  })

  it('a page is summed up by its first paragraph, as plain words, for search results', () => {
    expect(pageSummary('## Story\n\nWe sell **bags**, see [all](/c/bags).\n\nMore.')).toBe(
      'We sell bags, see all.',
    )
    expect(pageSummary('x'.repeat(200))).toBe('x'.repeat(159) + '…')
    expect(pageSummary('## Only a heading\n\n- item')).toBeUndefined()
  })

  it('slugs are normalised; templates are valid pages in both languages', () => {
    const base = { title: 'A', body: '', published: true, inFooter: false }
    expect(pageInput.parse({ ...base, slug: ' About-Us ' }).slug).toBe('about-us')
    expect(pageInput.safeParse({ ...base, slug: 'a b' }).success).toBe(false)
    for (const l of ['en', 'bn'] as const)
      for (const t of pageTemplates[l])
        expect(pageInput.safeParse({ ...t, published: true, inFooter: true }).success).toBe(true)
    expect(pageTemplates.en.map((t) => t.slug)).toEqual(pageTemplates.bn.map((t) => t.slug))
  })
})
