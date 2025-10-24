"use client";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AuthState, User } from "../types/auth";

const initialState: AuthState = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
}

const Authslice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginStart(state: AuthState) {
            state.isLoading= true
            state.error = null
        },
        loginSuccess(state: AuthState, action: PayloadAction<User>) {
            state.isLoading= false
            state.isAuthenticated= true
            state.user = action.payload
            state.error = null
            // Store in loacalStorage for persistence
            if (typeof window !== "undefined") {
                localStorage.setItem("user", JSON.stringify(action.payload));
                localStorage.setItem("isAuthenticated", "true");
            }
        },
        loginFailure(state: AuthState, action: PayloadAction<string>) {
            state.isLoading= false
            state.isAuthenticated= false
            state.error = action.payload
        },
        SignupStart(state: AuthState) {
            state.isLoading = true
            state.error = null
        },
        SignupSuccess(state: AuthState, action: PayloadAction<User>) {
            state.isLoading = false
            state.isAuthenticated = true
            state.user = action.payload
            state.error = null
            // Store in loacalStorage for persistence
            if (typeof window !== "undefined") {
                localStorage.setItem("user", JSON.stringify(action.payload));
                localStorage.setItem("isAuthenticated", "true");
            }
        },
        signupFailure(state: AuthState, action: PayloadAction<string>) {
            state.isLoading = false
            state.isAuthenticated = false
            state.error = action.payload
        },
        logout(state: AuthState) {
            state.user = null
            state.isAuthenticated = false
            state.error = null
            if (typeof window !== "undefined") {
                localStorage.removeItem("user");
                localStorage.setItem("isAuthenticated", "false");
            }
        },
        initializeAuth(state: AuthState, action:PayloadAction<User | null>) {
            if (action.payload) {
                state.user = action.payload
                state.isAuthenticated = true
            }
        },
        clearError(state: AuthState) {
            state.error = null
        },
    },
});

export const {
    loginStart,
    loginSuccess,
    loginFailure,
    SignupStart,
    SignupSuccess,
    signupFailure,
    logout,
    initializeAuth,
    clearError,
} = Authslice.actions;
export default Authslice.reducer;