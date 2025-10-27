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

  // ✅ Initialize dark mode properly
  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode") === "true";
    if (savedMode) {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    } else {
      document.documentElement.classList.remove("dark");
      setIsDark(false);
    }

    // Observe changes to dark class
    const observer = new MutationObserver(() => {
      const mode = document.documentElement.classList.contains("dark");
      setIsDark(mode);
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // ✅ Toggle between modes
  const toggleDarkMode = () => {
    const isCurrentlyDark = document.documentElement.classList.contains("dark");
    if (isCurrentlyDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("darkMode", "false");
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("darkMode", "true");
      setIsDark(true);
    }
  };

  // ✅ Logout handler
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

  const userMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Profile",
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
  ];

  return (
    <header
      className={`sticky top-0 z-10 flex h-16 items-center justify-between border-b backdrop-blur-md px-4 sm:px-6 md:px-8 transition-colors duration-300 
        bg-[var(--background)] text-[var(--foreground)] border-[var(--border)]`}
    >
      <div className="flex items-center gap-3">
        <span className="material-symbols-outlined text-[#6366f1] text-3xl">
          check_circle
        </span>
        <h1 className="text-xl font-bold">TaskFlow</h1>
      </div>

      <div className="flex items-center gap-2">
        <Badge count={3} size="small">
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

        <Dropdown
          menu={{
            items: userMenuItems,
            onClick: handleMenuClick,
          }}
          placement="bottomRight"
          arrow
        >
          <span
            title={user?.displayName || "User"}
            className="cursor-pointer"
          >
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
