import { useState, useEffect } from "react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { auth } from "@/app/firebase/config";

interface AuthUser {
    uid: string;
    email:string | null;
    displayName: string | null;
}

export function useFirebaseAuth() {
    const [user, setUser] = useState<AuthUser |null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(
            auth, (firebaseUser: FirebaseUser | null) => {
                if (firebaseUser) {
                    setUser({
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        displayName: firebaseUser.displayName,
                    });
                } else {
                    setUser(null)
                }
                setIsLoading(false)
            }, (error) => {
                setError(error.message)
                setIsLoading(false)
            }
        )

        return () => unsubscribe()
    }, [])
    return { user, isLoading, error }
}