"use client";

import { useEffect, useRef } from "react";
import { useToast } from "@/common/components/ToastProvider";

/**
 * Presenta como toast los errores transitorios de los pasos de atención.
 *
 * - Deduplica por microtask para evitar doble disparo en StrictMode.
 * - Si el mensaje se limpia ("") se resetea el último notificado, de modo
 *   que un reintento con el mismo texto vuelve a mostrar el toast.
 */
export function useToastError(mensaje: string) {
  const toast = useToast();
  const ultimo = useRef<string>("");
  const pendiente = useRef<number | null>(null);

  useEffect(() => {
    const actual = mensaje.trim();

    if (!actual) {
      ultimo.current = "";
      return;
    }

    if (ultimo.current === actual) return;

    if (pendiente.current !== null) {
      window.clearTimeout(pendiente.current);
    }

    pendiente.current = window.setTimeout(() => {
      pendiente.current = null;
      if (ultimo.current === actual) return;
      ultimo.current = actual;
      toast.error(actual);
    }, 0);

    return () => {
      if (pendiente.current !== null) {
        window.clearTimeout(pendiente.current);
        pendiente.current = null;
      }
    };
  }, [mensaje, toast]);
}