import logoDark from '@assets/logos/voidzero-dark.svg'
import logoLight from '@assets/logos/voidzero-light.svg'
import footerBg from '@assets/void/footer-background.jpg'
import VoidZeroTheme, { themeContextKey } from '@voidzero-dev/vitepress-theme'
import type { Theme } from 'vitepress'

import monoIcon from './assets/voidzero-icon.svg'
import './styles.css'

export default {
  ...VoidZeroTheme,
  enhanceApp(ctx) {
    // The base theme has no voidzero entry point (only per-project ones such
    // as src/void.ts), so provide the header, banner and footer assets here.
    ctx.app.provide(themeContextKey, {
      logoDark,
      logoLight,
      logoAlt: 'VoidZero',
      footerBg,
      monoIcon,
    })
    VoidZeroTheme.enhanceApp(ctx)
  },
} satisfies Theme
