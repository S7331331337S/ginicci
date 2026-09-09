"use client"

/**
 * Colorful stroke palette matching Libraries.dev Beam (`colorVariant="colorful"`).
 * Use as an SVG `stroke="url(#beam-trace-gradient)"` or as CSS `.beam-trace-fill`.
 */
export const BEAM_TRACE_STOPS = [
  { offset: "0%", color: "rgb(40, 140, 255)" },
  { offset: "14%", color: "rgb(50, 200, 80)" },
  { offset: "28%", color: "rgb(30, 185, 170)" },
  { offset: "42%", color: "rgb(100, 70, 255)" },
  { offset: "57%", color: "rgb(240, 50, 180)" },
  { offset: "71%", color: "rgb(255, 120, 40)" },
  { offset: "85%", color: "rgb(255, 50, 100)" },
  { offset: "100%", color: "rgb(40, 140, 255)" },
] as const

export const BEAM_TRACE_COLORS = BEAM_TRACE_STOPS.slice(0, -1).map((stop) => stop.color)

export function BeamTraceGradient({ id = "beam-trace-gradient" }: { id?: string }) {
  return (
    <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
      {BEAM_TRACE_STOPS.map((stop) => (
        <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
      ))}
      <animateTransform
        attributeName="gradientTransform"
        type="translate"
        values="-1 0; 1 0; -1 0"
        dur="5s"
        repeatCount="indefinite"
      />
    </linearGradient>
  )
}
