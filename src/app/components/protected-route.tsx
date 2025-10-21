import type React from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFirebaseAuth } from "../hooks/useFirebaseAuth";
import { Spin } from "antd";

interface ProtectedRouteProps {
    children: React.ReactNode
}
export default function ProtectedRoute({ children}: ProtectedRouteProps) {
    const router = useRouter();
    const { user, isLoading } = useFirebaseAuth()

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login")
        }
    }, [isLoading, user, router])

    if (isLoading || !user) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Spin size="large" />
            </div>
        )
    }

    return<>{children}</>
}