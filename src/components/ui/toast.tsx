"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { ToastType } from "@/hooks/use-toast";
import { useToast } from "@/hooks/use-toast";

interface ToastProps {
  toast: ToastType;
}

export function Toast({ toast }: ToastProps) {
  const { dismiss } = useToast();

  useEffect(() => {
    if (toast.duration) {
      const timer = setTimeout(() => {
        dismiss(toast.id);
      }, toast.duration);

      return () => clearTimeout(timer);
    }
  }, [toast.duration, toast.id, dismiss]);

  return (
    <div
      className={`group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all ${
        toast.type === "error"
          ? "border-destructive bg-destructive text-destructive-foreground"
          : toast.type === "success"
          ? "border-green-500 bg-green-50 text-green-900"
          : "border-border bg-background text-foreground"
      }`}
    >
      <div className="grid gap-1">
        {toast.title && (
          <div className="text-sm font-semibold">{toast.title}</div>
        )}
        {toast.description && (
          <div className="text-sm opacity-90">{toast.description}</div>
        )}
      </div>
      <button
        className="absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100"
        onClick={() => dismiss(toast.id)}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
