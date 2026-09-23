import React from "react"
import type { Metadata, Viewport } from 'next'
import { Instrument_Sans, Instrument_Serif, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { KeyboardSafe } from '@/components/keyboard-safe'
import './globals.css'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
}

const instrumentSans = Instrument_Sans({ 
  subsets: ["latin"],
  variable: '--font-instrument'
});

const instrumentSerif = Instrument_Serif({ 
  subsets: ["latin"],
  weight: "400",
  variable: '--font-instrument-serif'
});

const jetbrainsMono = JetBrains_Mono({ 
  subsets: ["latin"],
  variable: '--font-jetbrains'
});

export const metadata: Metadata = {
  title: 'Northstar by Ginicci — A Business & Professional Growth Ecosystem',
  description: 'Talk to Northstar — the agentic interface into Ginicci. Build your business, career, partnerships, and knowledge in one connected ecosystem.',
  icons: {
    icon: '/icon.svg',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${instrumentSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){function s(){var v=window.visualViewport;var h=v?v.height:innerHeight;var t=v?v.offsetTop:0;var k=Math.max(0,innerHeight-h-t);var r=document.documentElement;r.style.setProperty('--vv-height',Math.round(h)+'px');r.style.setProperty('--vv-offset-top',Math.round(t)+'px');r.style.setProperty('--keyboard-inset',Math.round(k)+'px');r.dataset.keyboard=k>80?'open':'closed'}s();if(window.visualViewport){visualViewport.addEventListener('resize',s);visualViewport.addEventListener('scroll',s)}addEventListener('orientationchange',s)})();`,
          }}
        />
        <KeyboardSafe />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
