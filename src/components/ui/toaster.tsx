"use client";

import { useToast } from "@/hooks/use-toast";
import { ToasterBase } from "@/components/ui/toaster-base";

export function Toaster() {
  const { toasts } = useToast();

  return <ToasterBase toasts={toasts} />;
}
