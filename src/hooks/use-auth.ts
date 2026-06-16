"use client";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User
} from "firebase/auth";
import { useEffect, useMemo, useState } from "react";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

const authEnabled = process.env.NEXT_PUBLIC_ENABLE_AUTH === "true";

function getAuthErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof Error)) {
    return fallback;
  }

  if (error.message.includes("auth/configuration-not-found")) {
    return "Firebase Authentication is not configured for this project. Enable Authentication and the Email/Password provider in the Firebase Console.";
  }

  if (error.message.includes("auth/email-already-in-use")) {
    return "An account already exists for this email. Sign in instead.";
  }

  if (error.message.includes("auth/invalid-credential")) {
    return "The email or password is incorrect.";
  }

  if (error.message.includes("auth/user-not-found")) {
    return "No account exists for this email. Create a new account first.";
  }

  if (error.message.includes("auth/weak-password")) {
    return "Use a stronger password with at least 6 characters.";
  }

  if (error.message.includes("auth/invalid-email")) {
    return "Enter a valid email address.";
  }

  return error.message || fallback;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(authEnabled && isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!authEnabled || !isFirebaseConfigured) {
      setIsAuthLoading(false);
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setIsAuthLoading(false);
      return;
    }

    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setIsAuthLoading(false);
    });
  }, []);

  const actions = useMemo(
    () => ({
      signIn: async (email: string, password: string) => {
        const auth = getFirebaseAuth();
        if (!auth) {
          setAuthError("Firebase Auth is not configured.");
          return false;
        }

        try {
          setAuthError(null);
          await signInWithEmailAndPassword(auth, email, password);
          return true;
        } catch (error) {
          setAuthError(getAuthErrorMessage(error, "Unable to sign in."));
          return false;
        }
      },
      signUp: async (email: string, password: string) => {
        const auth = getFirebaseAuth();
        if (!auth) {
          setAuthError("Firebase Auth is not configured.");
          return false;
        }

        try {
          setAuthError(null);
          await createUserWithEmailAndPassword(auth, email, password);
          return true;
        } catch (error) {
          setAuthError(getAuthErrorMessage(error, "Unable to create account."));
          return false;
        }
      },
      resetPassword: async (email: string) => {
        const auth = getFirebaseAuth();
        if (!auth) {
          setAuthError("Firebase Auth is not configured.");
          return false;
        }

        try {
          setAuthError(null);
          await sendPasswordResetEmail(auth, email);
          return true;
        } catch (error) {
          setAuthError(getAuthErrorMessage(error, "Unable to send password reset email."));
          return false;
        }
      },
      signOut: async () => {
        const auth = getFirebaseAuth();
        if (auth) {
          await signOut(auth);
        }
      }
    }),
    []
  );

  return {
    user,
    authEnabled,
    isAuthLoading,
    authError,
    ...actions
  };
}
