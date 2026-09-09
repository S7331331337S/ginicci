"use client"

import { useEffect, useState } from "react"
import { BorderBeam as Beam, type BorderBeamProps } from "border-beam"

export type { BorderBeamProps }

/**
 * App wrapper around Libraries.dev Beam.
 * Defaults match the documented usage: medium colorful glow at 0.7 strength.
 * Animation pauses when the user prefers reduced motion unless `active` is set.
 */
export function BorderBeam({
  size = "md",
  colorVariant = "colorful",
  strength = 0.7,
  theme = "dark",
  active,
  ...props
}: BorderBeamProps) {
  const [motionOk, setMotionOk] = useState(true)

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => {
      setMotionOk(!media.matches)
    }
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  return (
    <Beam
      size={size}
      colorVariant={colorVariant}
      strength={strength}
      theme={theme}
      active={active ?? motionOk}
      {...props}
    />
  )
}
