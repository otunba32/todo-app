"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { FirebaseError } from "firebase/app";
import { sendPasswordResetEmail } from "firebase/auth"
import { auth } from "@/app/firebase/config"
import { Form, Input, Button, Card, Spin, App } from "antd"
import { MailOutlined } from "@ant-design/icons"

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const { message } = App.useApp()

  const handleSendReset = async (values: { email: string }) => {
    try {
      setLoading(true)
      await sendPasswordResetEmail(auth, values.email)
      
      message.success("Password reset link sent to your email!")
      setTimeout(() => router.push("/login"), 2000)
    } catch (error) {
      if (error instanceof FirebaseError) {
        const errorMessage =
          error.code === "auth/user-not-found"
            ? "User not found"
            : "Failed to send reset link. Please try again."

        message.error(errorMessage)
      } else {
        message.error("Unexpected error, please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">TaskFlow</h1>
          <p className="text-gray-600 dark:text-gray-400">Reset your password</p>
        </div>

        <Spin spinning={loading}>
          <Form form={form} layout="vertical" onFinish={handleSendReset} autoComplete="off">
            <Form.Item
              label="Email Address"
              name="email"
              rules={[
                { required: true, message: "Please enter your email" },
                { type: "email", message: "Please enter a valid email" },
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="Enter your email" size="large" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" size="large" block loading={loading}>
                Send Reset Link
              </Button>
            </Form.Item>
          </Form>
        </Spin>

        <div className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
          <p className="mb-2">Check your email for a password reset link.</p>
          <Link href="/login" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
            Back to login
          </Link>
        </div>
      </Card>
    </div>
  )
}
