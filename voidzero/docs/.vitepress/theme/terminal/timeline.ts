// Adapted from the Void docs (voidzero-dev/void, docs/.vitepress/theme/terminal/timeline.ts,
// commit 6c6bc783e). The playback clock and speed controls are left out.

export type TerminalTone = 'base' | 'muted' | 'blue' | 'green' | 'yellow' | 'red'

export interface TerminalSegment {
  text: string
  tone?: TerminalTone
  bold?: boolean
}

export interface TerminalLine {
  id: string
  segments: Array<TerminalSegment>
  spinner?: boolean
  caret?: boolean
}

export type TerminalEvent =
  | { at: number; type: 'write'; line: TerminalLine }
  | { at: number; type: 'remove'; id: string }
  | {
      at: number
      type: 'type'
      id: string
      text: string
      duration: number
      prefix?: Array<TerminalSegment>
      tone?: TerminalTone
    }

export interface TerminalDemo {
  id: string
  /** Read by screen readers in place of the animation. */
  label: string
  duration: number
  events: Array<TerminalEvent>
}

/** The lines on screen `elapsed` ms into the demo. Replaying from zero keeps it frame-rate independent. */
export function terminalFrame(demo: TerminalDemo, elapsed: number): Array<TerminalLine> {
  const lines = new Map<string, TerminalLine>()
  const time = Math.max(0, Math.min(demo.duration, elapsed))
  for (const event of demo.events) {
    if (event.at > time) {
      break
    }
    if (event.type === 'remove') {
      lines.delete(event.id)
    } else if (event.type === 'write') {
      lines.set(event.line.id, event.line)
    } else {
      const characters = Array.from(event.text)
      const progress = Math.min(1, (time - event.at) / event.duration)
      lines.set(event.id, {
        id: event.id,
        caret: progress < 1,
        segments: [
          ...(event.prefix ?? []),
          {
            text: characters.slice(0, Math.floor(progress * characters.length)).join(''),
            tone: event.tone,
          },
        ],
      })
    }
  }
  return [...lines.values()]
}
