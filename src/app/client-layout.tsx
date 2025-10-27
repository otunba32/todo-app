"use client";

import type React from "react";
import { ConfigProvider, theme } from "antd";
import { useState, useEffect } from "react";
import { ReduxProvider } from "./components/redux-provider";

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedDarkMode = localStorage.getItem("darkMode") === "true";
    const isDarkMode =
      document.documentElement.classList.contains("dark") || savedDarkMode;

    setIsDark(isDarkMode);
    setMounted(true);

    // Keep Tailwind and AntD synced
    const observer = new MutationObserver(() => {
      const isDarkMode = document.documentElement.classList.contains("dark");
      setIsDark(isDarkMode);
      document.body.classList.toggle("dark", isDarkMode);
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // Optional safety for SSR mismatch
  if (!mounted) {
    return <div className="min-h-screen bg-gray-50 dark:bg-gray-950" />;
  }

  return (
    <ReduxProvider>
      <ConfigProvider
        theme={{
          algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
          token: {
            colorPrimary: "#6366f1",
            fontFamily: "var(--font-geist-sans, sans-serif)",
            borderRadius: 8,
            colorBgBase: isDark ? "#0f172a" : "#ffffff",
            colorTextBase: isDark ? "#f8fafc" : "#0f172a",
          },
        }}
      >
        <div
          className={`min-h-screen transition-colors duration-300 ${
            isDark ? "bg-gray-950 text-gray-100" : "bg-gray-50 text-gray-900"
          }`}
        >
          {children}
        </div>
      </ConfigProvider>
    </ReduxProvider>
  );
}
