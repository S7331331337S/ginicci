"use client"

import type { ReactNode } from "react"
import { BorderBeam, type BorderBeamProps } from "@/components/ui/border-beam"

type BeamGlowProps = Omit<BorderBeamProps, "size" | "children"> & {
  children: ReactNode
}

/**
 * Inner + outer Beam glow around a child, using the same colorful
 * pulse presets as wrapping a card with the border-beam package.
 */
export function BeamGlow({
  children,
  className,
  borderRadius = 0,
  colorVariant = "colorful",
  strength = 0.7,
  theme = "dark",
  ...props
}: BeamGlowProps) {
  return (
    <BorderBeam
      size="pulse-outside"
      colorVariant={colorVariant}
      strength={strength}
      theme={theme}
      borderRadius={borderRadius}
      className={className}
      {...props}
    >
      <div className="h-full w-full border border-foreground/10 bg-background">
        <BorderBeam
          size="pulse-inner"
          colorVariant={colorVariant}
          strength={strength}
          theme={theme}
          borderRadius={borderRadius}
          className="h-full w-full"
          {...props}
        >
          {children}
        </BorderBeam>
      </div>
    </BorderBeam>
  )
}
