import type { VoidZeroThemeConfig } from '@voidzero-dev/vitepress-theme'
import { extendConfig } from '@voidzero-dev/vitepress-theme/config'
import { defineConfig } from 'vitepress'

const oss = [
  { text: 'Void', link: 'https://void.cloud/', noIcon: true },
  { text: 'Vite+', link: 'https://viteplus.dev', noIcon: true },
  { text: 'Vite', link: 'https://vite.dev/', noIcon: true },
  { text: 'Vitest', link: 'https://vitest.dev/', noIcon: true },
  { text: 'Rolldown', link: 'https://rolldown.rs/', noIcon: true },
  { text: 'Oxc', link: 'https://oxc.rs/', noIcon: true },
]

export default extendConfig(
  defineConfig({
    title: 'VoidZero',
    titleTemplate: ':title | The JavaScript Tooling company',
    description: 'Making JavaScript developers more productive than ever before.',
    cleanUrls: true,
    // voidzero.dev has no light/dark switch; sections that are dark set
    // data-theme="dark" themselves.
    appearance: false,
    head: [['meta', { name: 'theme-color', content: '#6c3bff' }]],
    themeConfig: {
      variant: 'voidzero' as VoidZeroThemeConfig['variant'],
      banner: {
        id: 'voidzero-cloudflare',
        text: 'VoidZero is joining Cloudflare',
        url: 'https://voidzero.dev/posts/voidzero-cloudflare',
      },
      // voidzero.dev renders "Open Source" as a megamenu, which the shared
      // theme's header does not support; a dropdown lists the same projects.
      nav: [
        { text: 'Open Source', items: oss },
        { text: 'Blog', link: 'https://voidzero.dev/blog', noIcon: true },
        { text: 'About', link: 'https://voidzero.dev/about', noIcon: true },
      ],
      socialLinks: [
        { icon: 'github', link: 'https://github.com/voidzero-dev' },
        { icon: 'x', link: 'https://x.com/voidzerodev' },
        { icon: 'discord', link: 'https://discord.gg/cC6TEVFKSx' },
        { icon: 'bluesky', link: 'https://bsky.app/profile/voidzero.dev' },
      ],
    },
  }),
)
