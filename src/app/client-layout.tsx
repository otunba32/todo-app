"use client"

import type React from "react"
import { ConfigProvider, theme, App } from "antd"
import { useState, useEffect } from "react"
import { ReduxProvider } from "@/app/components/redux-provider"

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [isDark, setIsDark] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const savedDarkMode = localStorage.getItem("darkMode") === "true"
    const isDarkMode = document.documentElement.classList.contains("dark") || savedDarkMode
    setIsDark(isDarkMode)
    setMounted(true)

    const observer = new MutationObserver(() => {
      const isDarkMode = document.documentElement.classList.contains("dark")
      setIsDark(isDarkMode)
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => observer.disconnect()
  }, [])

  return (
    <ReduxProvider>
      <ConfigProvider
        theme={{
          algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
          token: {
            colorPrimary: "#6366f1",
            fontFamily: "var(--font-geist-sans, sans-serif)",
            borderRadius: 8,
          },
        }}
      >
        {/* ✅ Provide AntD Message + Modal + Notification context */}
        <App>
          {children}
        </App>
      </ConfigProvider>
    </ReduxProvider>
  )
}
