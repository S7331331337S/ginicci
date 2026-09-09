"use client"

import { useEffect } from "react"

function isEditable(target: EventTarget | null): target is HTMLElement {
  if (!(target instanceof HTMLElement)) return false
  if (target instanceof HTMLTextAreaElement) return true
  if (target instanceof HTMLInputElement) {
    const type = target.type
    return type !== "checkbox" && type !== "radio" && type !== "file" && type !== "button" && type !== "submit" && type !== "hidden"
  }
  return target.isContentEditable
}

/**
 * Keeps --vv-height / --keyboard-inset in sync with the visual viewport so
 * composers and forms stay above the mobile software keyboard (especially iOS).
 */
export function KeyboardSafe() {
  useEffect(() => {
    const root = document.documentElement
    const vv = window.visualViewport

    const sync = () => {
      const height = vv?.height ?? window.innerHeight
      const offsetTop = vv?.offsetTop ?? 0
      const keyboard = Math.max(0, window.innerHeight - height - offsetTop)
      root.style.setProperty("--vv-height", `${Math.round(height)}px`)
      root.style.setProperty("--vv-offset-top", `${Math.round(offsetTop)}px`)
      root.style.setProperty("--keyboard-inset", `${Math.round(keyboard)}px`)
      root.dataset.keyboard = keyboard > 80 ? "open" : "closed"
    }

    const onFocusIn = (event: FocusEvent) => {
      if (!isEditable(event.target)) return
      const target = event.target
      window.setTimeout(() => {
        target.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" })
      }, 350)
    }

    sync()
    vv?.addEventListener("resize", sync)
    vv?.addEventListener("scroll", sync)
    window.addEventListener("orientationchange", sync)
    document.addEventListener("focusin", onFocusIn)

    return () => {
      vv?.removeEventListener("resize", sync)
      vv?.removeEventListener("scroll", sync)
      window.removeEventListener("orientationchange", sync)
      document.removeEventListener("focusin", onFocusIn)
    }
  }, [])

  return null
}
