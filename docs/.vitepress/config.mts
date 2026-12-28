import { defineConfig } from 'vitepress'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const docsRoot = resolve(process.cwd(), 'docs')
const upstream = 'https://github.com/sangharshadhyeta/Strata-HotRod'
const repo = 'https://github.com/lombalo/Strata-HotRod-Docs'

// Add Markdown files under docs/ to extend navigation automatically.
const humanize = (name: string) => name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
function sidebar(dir: string, prefix = ''): any[] {
  const entries = readdirSync(dir, { withFileTypes: true })
    .filter(e => !e.name.startsWith('.') && e.name !== 'public')
    .sort((a, b) => a.name.localeCompare(b.name))
  const pages = entries.filter(e => e.isFile() && e.name.endsWith('.md') && (prefix || e.name !== 'index.md'))
    .map(e => ({
      text: readFileSync(join(dir, e.name), 'utf8').match(/^#\s+(.+)$/m)?.[1]?.trim() || humanize(e.name.replace(/\.md$/, '')),
      link: e.name === 'index.md' ? prefix + '/' : prefix + '/' + e.name.replace(/\.md$/, '')
    }))
  const groups = entries.filter(e => e.isDirectory()).map(e => ({
    text: humanize(e.name), collapsed: false,
    items: sidebar(join(dir, e.name), prefix + '/' + e.name)
  })).filter(group => group.items.length)
  return [...pages, ...groups]
}

export default defineConfig({
  title: 'Strata-HotRod',
  description: 'Community-maintained documentation for Strata-HotRod',
  base: '/Strata-HotRod-Docs/',
  lang: 'en-US',
  lastUpdated: true,
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/Strata-HotRod-Docs/hotrod-mark.svg' }]],
  cleanUrls: false,
  themeConfig: {
    logo: '/hotrod-mark.svg',
    siteTitle: 'Strata-HotRod',
    nav: [
      { text: 'Docs', link: '/guide/', activeMatch: '^/guide/' },
      { text: 'Benchmarks', link: '/benchmarks/' },
      { text: 'Hardware Finder', link: '/model-finder/' },
      { text: 'Upstream', link: upstream }
    ],
    sidebar: {
      '/guide/': [
        { text: 'Documentation', items: sidebar(join(docsRoot, 'guide'), '/guide') },
        { text: 'Tools', items: [{text:'Benchmarks', link:'/benchmarks/'}, {text:'Hardware Finder', link:'/model-finder/'}] },
        { text: 'Reference', items: [{text:'Methodology', link:'/methodology/'}, {text:'Engine reference', link:upstream+'/tree/main/docs'}] }
      ],
      '/methodology/': [
        { text: 'Reference', items: [{text:'Methodology', link:'/methodology/'}] },
        { text: 'Tools', items: [{text:'Benchmarks',link:'/benchmarks/'},{text:'Hardware Finder',link:'/model-finder/'},{text:'Documentation',link:'/guide/'}] }
      ]
    },
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: repo }],
    editLink: {
      pattern: repo + '/edit/main/docs/:path',
      text: 'Edit this page on GitHub'
    },
    footer: { message: 'Community documentation · <a href="/Strata-HotRod-Docs/methodology/">Methodology & sources</a>' }
  }
})
