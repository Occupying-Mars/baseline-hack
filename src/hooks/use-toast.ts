"use client";

import { useState, useCallback } from "react";

export interface ToastType {
  id: string;
  title?: string;
  description?: string;
  type?: "default" | "success" | "error";
  duration?: number;
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastType[]>([]);

  const toast = useCallback((toastData: Omit<ToastType, "id">) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: ToastType = {
      id,
      duration: 5000,
      ...toastData,
    };

    setToasts((prev) => [...prev, newToast]);
    return id;
  }, []);

  const dismiss = useCallback((toastId: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== toastId));
  }, []);

  return {
    toasts,
    toast,
    dismiss,
  };
}
