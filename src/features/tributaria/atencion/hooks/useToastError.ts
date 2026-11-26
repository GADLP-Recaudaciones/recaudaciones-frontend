"use client";

import { useEffect } from "react";
import { useToast } from "@/common/components/ToastProvider";

/** Presenta como toast los errores transitorios de los pasos de atención. */
export function useToastError(mensaje: string) {
  const toast = useToast();

  useEffect(() => {
    if (mensaje.trim()) toast.error(mensaje);
  }, [mensaje, toast]);
}
