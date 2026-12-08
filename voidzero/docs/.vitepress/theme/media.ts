// Files copied from voidzero.dev on 8 December 2026 into docs/public/.
export const media = {
  heroAnimation: '/animations/1280_x_612_homepage.riv',
  oxcAnimation: '/animations/480_x_480_language_toolchain.riv',
  // Weekly npm downloads per project, plus all-time totals.
  stats: '/stats.json',
  voidBackground: '/images/void-background.jpg',
  panels: {
    void: '/images/panels/void.png',
    viteplus: '/images/panels/viteplus.png',
    vite: '/images/panels/vite.svg',
    vitest: '/images/panels/vitest.png',
    rolldown: '/images/panels/rolldown.svg',
  },
  backers: {
    accel: '/images/backers/accel.svg',
    peakxv: '/images/backers/peakxv.png',
    sunflower: '/images/backers/sunflower.png',
  },
  footer: '/images/footer.jpg',
  cover: (name: string) => `/covers/${name}.jpg`,
}
