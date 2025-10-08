"use client"

import { useState, useEffect, use } from "react"
import { Badge, Avatar, Button } from "antd"
import { BellOutlined, BulbOutlined, BulbFilled } from "@ant-design/icons"

export default function Header() {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
    const isDarkMode = document.documentElement.classList.contains("dark")
    setIsDark(isDarkMode)
  }, [])

  const toggleDarkMode = () => {
    document.documentElement.classList.toggle("dark")
    setIsDark(!isDark)
  }

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-md px-4 sm:px-6 md:px-8">
      <div className="flex items-center gap-3">
        <span className="material-symbols-outlined text-[#6366f1] text-3xl">check_circle</span>
        <h1 className="text-xl font-bold">TaskFlow</h1>
      </div>
      <div className="flex items-center gap-2">
        <Badge count={3} size="small">
          <Button type="text" shape="circle" icon={<BellOutlined />} />
        </Badge>
        <Button type="text" shape="circle" icon={isDark ? <BulbFilled /> : <BulbOutlined />} onClick={toggleDarkMode} />
        <Avatar
          size="large"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDbAakPTW5jGvAmHWyoV8bUcNCditZsSWM4jhCcn51vqofvtBtkQfN_0F_95rYetFuLVGQAMemOEVftXahbeJ8fVyHbHOa_xsHHNOWWvBTKIfkAriWa4FH2EscTHQ-WXoYxIgnvOUPd4nmdrKvWDpCyzK19g3s0paZx29rOl-Kw0KbqtpMrMYEUuuDfmTBts2T7upM8JAQZR_zxsZSMxNsrUttzalPnjGLmzUvVDnVZisnsPVKppBLxyA-p_XUdrDK7oIMkDOtPOGk"
        />
      </div>
    </header>
  )
}

