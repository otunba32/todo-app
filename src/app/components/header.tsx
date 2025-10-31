"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { Badge, Avatar, Button, Dropdown, message, MenuProps, Skeleton } from "antd";
import {
  BellOutlined,
  BulbOutlined,
  BulbFilled,
  LogoutOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useFirebaseAuth } from "../hooks/useFirebaseAuth";

interface HeaderProps {
  onAddTask?: () => void;
}

export default function Header({ onAddTask }: HeaderProps) {
  const router = useRouter();
  const { user, isLoading } = useFirebaseAuth(); // ✅ include isLoading
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode") === "true";
    if (savedMode) {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }

    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const toggleDarkMode = () => {
    const isDarkMode = document.documentElement.classList.contains("dark");
    if (isDarkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("darkMode", "false");
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("darkMode", "true");
      setIsDark(true);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      message.success("Logged out successfully");
      router.push("/login");
    } catch {
      message.error("Failed to logout");
    }
  };

  const userMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Profile",
      onClick: () => router.push("/profile"),
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: handleLogout,
      danger: true,
    },
  ];

  return (
    <header
      className={`sticky top-0 z-10 flex h-16 items-center justify-between border-b backdrop-blur-md px-4 sm:px-6 md:px-8 transition-colors duration-300 
        bg-[var(--background)] text-[var(--foreground)] border-[var(--border)]`}
    >
      <div className="flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition">
          <span className="material-symbols-outlined text-[#6366f1] text-3xl">
            check_circle
          </span>
          <h1 className="text-xl font-bold">TaskFlow</h1>
        </Link>
      </div>

      <div className="flex items-center gap-2">
        {isLoading ? (
          <>
            {/* 🔥 Skeleton shimmer when loading */}
            <Skeleton.Button active shape="circle" size="large" />
            <Skeleton.Button active shape="circle" size="large" />
            <Skeleton.Avatar active shape="circle" size="large" />
          </>
        ) : (
          <>
            <Badge count={""} size="small">
              <Button
                type="text"
                shape="circle"
                icon={
                  <BellOutlined
                    style={{ fontSize: "22px", color: isDark ? "#fff" : "#000" }}
                  />
                }
              />
            </Badge>

            <Button
              type="text"
              shape="circle"
              icon={
                isDark ? (
                  <BulbFilled style={{ fontSize: "22px", color: "#facc15" }} />
                ) : (
                  <BulbOutlined style={{ fontSize: "22px", color: "#6366f1" }} />
                )
              }
              onClick={toggleDarkMode}
            />

            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Avatar
                size="large"
                className="cursor-pointer"
                icon={<UserOutlined />}
                style={{ backgroundColor: "#6366f1" }}
              >
                {user?.displayName?.charAt(0).toUpperCase()}
              </Avatar>
            </Dropdown>
          </>
        )}
      </div>
    </header>
  );
}
