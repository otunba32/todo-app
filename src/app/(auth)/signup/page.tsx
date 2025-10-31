"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"

import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth"
import { auth } from "@/app/firebase/config"
import Link from "next/link"
import { Form, Input, Button, Card, message, Spin } from "antd"
import { MailOutlined, LockOutlined, UserOutlined } from "@ant-design/icons"
import { FirebaseError } from "firebase/app"

export default function SignupPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [form] = Form.useForm()

  const handleSignup = async (values: { name: string; email: string; password: string; confirmPassword: string }) => {
    if (values.password !== values.confirmPassword) {
      message.error("Passwords do not match")
      return
    }

    setIsLoading(true)
try {
  const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password)
  await updateProfile(userCredential.user, { displayName: values.name })
  message.success("Account created successfully!")
  router.push("/")
} catch (error: unknown) {
  let errorMessage = "Signup failed. Please try again."

  if (error instanceof FirebaseError) {
    if (error.code === "auth/email-already-in-use") {
      errorMessage = "Email already in use"
    } else if (error.code === "auth/weak-password") {
      errorMessage = "Password is too weak"
    }
  }

  message.error(errorMessage)
} finally {
  setIsLoading(false)
}
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card
        className="w-full max-w-md shadow-2xl rounded-xl"
        style={{
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15)",
          borderRadius: "12px",
        }}
      >
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">TaskFlow</h1>
          <p className="text-gray-600 dark:text-gray-400">Create your account</p>
        </div>

        <Spin spinning={isLoading}>
          <Form form={form} layout="vertical" onFinish={handleSignup} autoComplete="off">
            <Form.Item
              label="Full Name"
              name="name"
              rules={[{ required: true, message: "Please enter your full name" }]}
            >
              <Input prefix={<UserOutlined />} placeholder="Enter your full name" size="large" />
            </Form.Item>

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
              rules={[
                { required: true, message: "Please enter a password" },
                { min: 6, message: "Password must be at least 6 characters" },
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Enter your password" size="large" />
            </Form.Item>

            <Form.Item
              label="Confirm Password"
              name="confirmPassword"
              rules={[{ required: true, message: "Please confirm your password" }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Confirm your password" size="large" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" size="large" block loading={isLoading}>
                Create Account
              </Button>
            </Form.Item>
          </Form>
        </Spin>

        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-semibold">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  )
}
