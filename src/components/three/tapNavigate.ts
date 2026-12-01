/** Finger drift allowed before a press counts as a scroll/drag, not a tap. */
export const TAP_SLOP_PX = 14

export type TapOrigin = { x: number; y: number; pointerType: string }

export function tapOriginFrom(e: { clientX: number; clientY: number; pointerType?: string }): TapOrigin {
  return { x: e.clientX, y: e.clientY, pointerType: e.pointerType ?? 'mouse' }
}

/** True when the pointer barely moved — Magical Works butterfly pattern. */
export function isTap(origin: TapOrigin | null, e: { clientX: number; clientY: number }) {
  if (!origin) return false
  const dx = e.clientX - origin.x
  const dy = e.clientY - origin.y
  return dx * dx + dy * dy <= TAP_SLOP_PX * TAP_SLOP_PX
}
