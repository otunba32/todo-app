"use client"

import { useState } from "react"
import { Form, Input, Button, Card, Spin, Space, App } from "antd"
import { LockOutlined, MailOutlined, UserOutlined } from "@ant-design/icons"
import { FirebaseError } from "firebase/app"

import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "firebase/auth"
import { auth } from "@/app/lib/firebase"
import ProtectedRoute from "@/app/components/protected-route"
import { useFirebaseAuth } from "@/app/hooks/useFirebaseAuth"
import Header from "@/app/components/header"

function ProfileContent() {
  const { user, isLoading } = useFirebaseAuth()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handlePasswordChange = async (values: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }) => {
    if (!user?.email) {
      message.error("User not authenticated")
      return
    }

    if (values.newPassword !== values.confirmPassword) {
      message.error("Passwords do not match")
      return
    }

    if (values.newPassword.length < 8) {
      message.error("Password must be at least 8 characters")
      return
    }

    try {
      setIsSubmitting(true)

      const credential = EmailAuthProvider.credential(user.email, values.currentPassword)
      await reauthenticateWithCredential(auth.currentUser!, credential)

      await updatePassword(auth.currentUser!, values.newPassword)

      message.success("Password updated successfully")
      form.resetFields()
    } catch (error: unknown) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case "auth/wrong-password":
            message.error("Current password is incorrect")
            break
          case "auth/weak-password":
            message.error("Password is too weak")
            break
          default:
            message.error("Failed to update password")
        }
      } else {
        message.error("Unexpected error")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-50 dark:bg-gray-950">
      <Header />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-2xl">
          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight">Profile Settings</h2>
            <p className="text-muted-foreground">Manage your account information and security</p>
          </div>

          <div className="space-y-6">
            <Card className="border-0 shadow-sm">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Account Information</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground">Email</label>
                    <div className="mt-1 flex items-center gap-2 rounded-lg bg-gray-100 p-3">
                      <MailOutlined className="text-gray-500" />
                      <span className="text-foreground">{user?.email || "N/A"}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground">Display Name</label>
                    <div className="mt-1 flex items-center gap-2 rounded-lg bg-gray-100 p-3 ">
                      <UserOutlined className="text-gray-500" />
                      <span className="text-foreground">{user?.displayName || "Not set"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="border-0 shadow-sm">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Change Password</h3>
                <Form form={form} layout="vertical" onFinish={handlePasswordChange} className="space-y-4">
                  <Form.Item
                    label="Current Password"
                    name="currentPassword"
                    rules={[{ required: true, message: "Please enter your current password" }]}
                  >
                    <Input.Password prefix={<LockOutlined />} placeholder="Enter your current password" size="large" />
                  </Form.Item>

                  <Form.Item
                    label="New Password"
                    name="newPassword"
                    rules={[{ required: true, message: "Please enter a new password" }]}
                  >
                    <Input.Password prefix={<LockOutlined />} placeholder="Enter your new password" size="large" />
                  </Form.Item>

                  <Form.Item
                    label="Confirm Password"
                    name="confirmPassword"
                    rules={[{ required: true, message: "Please confirm your password" }]}
                  >
                    <Input.Password prefix={<LockOutlined />} placeholder="Confirm your new password" size="large" />
                  </Form.Item>

                  <Space>
                    <Button type="primary" htmlType="submit" size="large" loading={isSubmitting}>
                      {isSubmitting ? "Updating..." : "Update Password"}
                    </Button>
                    <Button onClick={() => form.resetFields()} disabled={isSubmitting}>Cancel</Button>
                  </Space>
                </Form>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <App>
        <ProfileContent />
      </App>
    </ProtectedRoute>
  )
}
