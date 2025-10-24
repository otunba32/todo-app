"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { Badge, Avatar, Button, Dropdown, message, MenuProps } from "antd";
import {
  BellOutlined,
  BulbOutlined,
  BulbFilled,
  PlusOutlined,
  LogoutOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useFirebaseAuth } from "../hooks/useFirebaseAuth";

interface HeaderProps {
  onAddTask?: () => void;
}

export default function Header({ onAddTask }: HeaderProps) {
  const router = useRouter();
  const { user } = useFirebaseAuth();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedDarkMode = localStorage.getItem("darkMode") === "true"
    const isDarkMode = document.documentElement.classList.contains("dark") || savedDarkMode
    setIsDark(isDarkMode)

    const observer = new MutationObserver(() => {
      const isDarkMode = document.documentElement.classList.contains("dark")
      setIsDark(isDarkMode)
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => observer.disconnect()
  }, []);

  const toggleDarkMode = () => {
    const isDarkMode = document.documentElement.classList.contains("dark")
    if (isDarkMode) {
      document.documentElement.classList.remove("dark")
      localStorage.setItem("darkMode", "false")
      setIsDark(false)
    } else {
      document.documentElement.classList.add("dark")
      localStorage.setItem("darkMode", "true")
      setIsDark(true)
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      message.success("Logged out successfully");
      router.push("/login");
    } catch (error) {
      message.error("Failed to logout");
    }
  };

  const handleMenuClick: MenuProps["onClick"] = ({ key }) => {
    if (key === "profile") {
      message.info("Profile page coming soon");
    } else if (key === "logout") {
      handleLogout();
    }
  };

  const userMenuItems = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "profile",
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      danger: true,
    },
  ] as MenuProps["items"];

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-md px-4 sm:px-6 md:px-8">
      <div className="flex items-center gap-3">
        <span className="material-symbols-outlined text-[#6366f1] text-3xl">
          check_circle
        </span>
        <h1 className="text-xl font-bold">TaskFlow</h1>
      </div>
      <div className="flex items-center gap-2">
        {/* <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={onAddTask}
          className="hidden sm:flex"
        >
          Add Task
        </Button> */}
        <Badge count={3} size="small">
          <Button type="text" shape="circle" icon={<BellOutlined style={{ fontSize: "25px" }}  />} />
        </Badge>
        <Button
          type="text"
          shape="circle"
          icon={isDark ? <BulbFilled style={{ fontSize: "25px" }} /> : <BulbOutlined style={{ fontSize: "25px" }} />}
          onClick={toggleDarkMode}
        />
        <Dropdown
          menu={{
            items: userMenuItems,
            onClick: handleMenuClick,
          }}
          placement="bottomRight"
          arrow
        >
          <span title={user?.displayName || "User"} className="cursor-pointer">
            <Avatar
              size="large"
              icon={<UserOutlined />}
              style={{ backgroundColor: "#6366f1" }}
            >
              {user?.displayName?.charAt(0).toUpperCase()}
            </Avatar>
          </span>
        </Dropdown>
      </div>
    </header>
  );
}
