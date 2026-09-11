"use client"

import { useEffect, useLayoutEffect } from "react"

function isEditable(target: EventTarget | null): target is HTMLElement {
  if (!(target instanceof HTMLElement)) return false
  if (target instanceof HTMLTextAreaElement) return true
  if (target instanceof HTMLInputElement) {
    const type = target.type
    return type !== "checkbox" && type !== "radio" && type !== "file" && type !== "button" && type !== "submit" && type !== "hidden"
  }
  return target.isContentEditable
}

function syncVisualViewport() {
  const root = document.documentElement
  const vv = window.visualViewport
  const height = vv?.height ?? window.innerHeight
  const offsetTop = vv?.offsetTop ?? 0
  const keyboard = Math.max(0, window.innerHeight - height - offsetTop)
  root.style.setProperty("--vv-height", `${Math.round(height)}px`)
  root.style.setProperty("--vv-offset-top", `${Math.round(offsetTop)}px`)
  root.style.setProperty("--keyboard-inset", `${Math.round(keyboard)}px`)
  root.dataset.keyboard = keyboard > 80 ? "open" : "closed"
}

/**
 * Keeps --vv-height / --keyboard-inset in sync with the visual viewport so
 * composers and forms stay above the mobile software keyboard (especially iOS).
 */
export function KeyboardSafe() {
  useLayoutEffect(() => {
    syncVisualViewport()
  }, [])

  useEffect(() => {
    const vv = window.visualViewport

    const onFocusIn = (event: FocusEvent) => {
      if (!isEditable(event.target)) return
      const target = event.target
      window.setTimeout(() => {
        const visible = window.visualViewport?.height ?? window.innerHeight
        const block = target.getBoundingClientRect().height > visible * 0.45 ? "start" : "center"
        target.scrollIntoView({ block, inline: "nearest", behavior: "smooth" })
      }, 350)
    }

    syncVisualViewport()
    vv?.addEventListener("resize", syncVisualViewport)
    vv?.addEventListener("scroll", syncVisualViewport)
    window.addEventListener("orientationchange", syncVisualViewport)
    document.addEventListener("focusin", onFocusIn)

    return () => {
      vv?.removeEventListener("resize", syncVisualViewport)
      vv?.removeEventListener("scroll", syncVisualViewport)
      window.removeEventListener("orientationchange", syncVisualViewport)
      document.removeEventListener("focusin", onFocusIn)
    }
  }, [])

  return null
}
