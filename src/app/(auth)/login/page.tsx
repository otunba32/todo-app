"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

import { FirebaseError } from "firebase/app"
import { signInWithEmailAndPassword } from "firebase/auth"
import { auth } from "@/app/firebase/config"

import { Form, Input, Button, Card, Spin, App } from "antd"
import { MailOutlined, LockOutlined } from "@ant-design/icons"

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [form] = Form.useForm()

  // ✅ Correct AntD message API usage
  const { message } = App.useApp()

  const handleLogin = async (values: { email: string; password: string }) => {
    setIsLoading(true)

    try {
      await signInWithEmailAndPassword(auth, values.email, values.password)
      message.success("Login successful!")
      router.push("/")
    } catch (error: unknown) {
      if (error instanceof FirebaseError) {
        const errorMessage =
          error.code === "auth/user-not-found"
            ? "User not found"
            : error.code === "auth/wrong-password"
            ? "Incorrect password"
            : "Login failed. Please try again."

        message.error(errorMessage)
      } else {
        message.error("An unexpected error occurred")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">TaskFlow</h1>
          <p className="text-gray-600 dark:text-gray-400">Sign in to your account</p>
        </div>

        <Spin spinning={isLoading}>
          <Form form={form} layout="vertical" onFinish={handleLogin} autoComplete="off">
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: "Please enter your email" },
                { type: "email", message: "Please enter a valid email" },
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="Enter your email" size="large" />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: "Please enter your password" }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Enter your password" size="large" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" size="large" block loading={isLoading}>
                Sign In
              </Button>
            </Form.Item>
          </Form>
        </Spin>

        <div className="space-y-3 text-center text-sm">
          <div>
            <Link href="/forgot-password" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
              Forgot password?
            </Link>
          </div>
          <div className="text-gray-600 dark:text-gray-400">
            Don't have an account?{" "}
            <Link href="/signup" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-semibold">
              Sign up
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}
