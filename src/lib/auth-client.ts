"use client";

import { useState, useEffect } from "react";
import { auth } from "./auth";

export const signIn = auth.signIn;
export const signOut = auth.signOut;

// Simple session hook
export function useSession() {
  const [session, setSession] = useState(null);
  const [isPending, setIsPending] = useState(true);

  useEffect(() => {
    const user = localStorage.getItem('user');
    setSession(user ? JSON.parse(user) : null);
    setIsPending(false);
  }, []);

  return { data: session, isPending };
}
