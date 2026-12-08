// The `void deploy` demo from the Void docs (voidzero-dev/void,
// docs/.vitepress/theme/terminal/demos.ts, commit 6c6bc783e). voidzero.dev shows
// its final frame as a screenshot. Copy wording and timing changes from there.
// One change: the app is `acme` instead of `blog`, to match the app the Void
// panel opens in a browser once the deploy finishes (DeployedApp.vue).

import type { TerminalDemo, TerminalEvent, TerminalSegment, TerminalTone } from './timeline'

const s = (text: string, tone: TerminalTone = 'base', bold = false): TerminalSegment => ({
  text,
  tone,
  bold,
})
const write = (at: number, id: string, ...segments: Array<TerminalSegment>): TerminalEvent => ({
  at,
  type: 'write',
  line: { id, segments },
})
const blank = (at: number, id: string) => write(at, id, s(' '))
const command = (at: number, id: string, text: string): TerminalEvent => ({
  at,
  type: 'type',
  id,
  text,
  duration: Math.min(650, text.length * 16),
  prefix: [s('$ ', 'muted')],
})
const spinner = (at: number, id: string, message: string): TerminalEvent => ({
  at,
  type: 'write',
  line: { id, spinner: true, segments: [s(message)] },
})
const remove = (at: number, id: string): TerminalEvent => ({ at, type: 'remove', id })
const boxTop = (at: number, id: string, title: string, width: number, tone: TerminalTone = 'base') =>
  write(
    at,
    id,
    s('╭─ ', 'muted'),
    s(title, tone),
    s(' ' + '─'.repeat(width - title.length - 5) + '╮', 'muted'),
  )
const boxRow = (at: number, id: string, width: number, ...segments: Array<TerminalSegment>) => {
  const length = segments.reduce((total, segment) => total + Array.from(segment.text).length, 0)
  return write(at, id, s('│  ', 'muted'), ...segments, s(' '.repeat(width - length - 4) + '│', 'muted'))
}
const boxBottom = (at: number, id: string, width: number) =>
  write(at, id, s('╰' + '─'.repeat(width - 2) + '╯', 'muted'))

export const deploy: TerminalDemo = {
  id: 'deploy',
  label:
    'Terminal: void deploy builds the acme app, applies its D1 migrations and deploys it to Cloudflare at acme.orange-cloud.workers.dev.',
  duration: 7500,
  events: [
    command(0, 'command', 'void deploy'),
    blank(530, 'gap'),
    write(530, 'intro', s('acme → ', 'muted'), s('Cloudflare', 'blue')),
    blank(680, 'intro-gap'),
    write(850, 'vite', s('vite ', 'green'), s('building client environment for production...', 'muted')),
    write(1090, 'modules', s('✓ ', 'green'), s('142 modules transformed.')),
    write(1230, 'client', s('dist/client/assets/index-D9h2kL.js', 'blue'), s('  38.42 kB', 'muted')),
    write(1350, 'built', s('✓ built in 428ms', 'green')),
    write(1520, 'prepare', s('◇ ', 'muted'), s('Preparing deployment...')),
    write(1720, 'migrations', s('◇ ', 'muted'), s('Applying D1 migrations...')),
    spinner(2130, 'deploy', 'Checking the current Worker deployment...'),
    spinner(2760, 'deploy', 'Uploading the Worker and assets...'),
    spinner(3340, 'deploy', 'Verifying the uploaded Worker...'),
    spinner(3920, 'deploy', 'Waiting for the Worker to become ready...'),
    spinner(4790, 'deploy', 'Activating the Worker...'),
    spinner(5270, 'deploy', 'Updating routes and triggers...'),
    remove(5850, 'deploy'),
    blank(6000, 'summary-gap'),
    boxTop(6000, 'box-top', 'https://acme.orange-cloud.workers.dev', 44, 'blue'),
    boxRow(6100, 'box-gap', 44),
    boxRow(6190, 'summary1', 44, s('Worker: acme')),
    boxRow(6290, 'summary2', 44, s('D1 migrations up to date')),
    boxBottom(6580, 'box-bottom', 44),
    blank(6730, 'outro-gap'),
    write(6730, 'outro', s('✓ Successfully deployed!', 'green')),
  ],
}
