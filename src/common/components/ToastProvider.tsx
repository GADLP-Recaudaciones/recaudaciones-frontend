"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Alert, AlertColor, Box } from "@mui/material";

interface Toast {
  id: number;
  message: string;
  description?: string;
  severity: AlertColor;
}

interface ToastContextValue {
  success: (msg: string, description?: string) => void;
  error: (msg: string, description?: string) => void;
  info: (msg: string, description?: string) => void;
  warning: (msg: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/** Los errores permanecen más tiempo para que puedan leerse completos. */
const DURACION_POR_SEVERIDAD: Record<AlertColor, number> = {
  success: 3500,
  info: 4500,
  warning: 6000,
  error: 8000,
};

/** Proveedor global de avisos, apilados en una sola región. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const temporizadores = useRef<Map<number, number>>(new Map());

  const close = useCallback((id: number) => {
    const temporizador = temporizadores.current.get(id);
    if (temporizador !== undefined) {
      window.clearTimeout(temporizador);
      temporizadores.current.delete(id);
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { ...toast, id }]);
      const temporizador = window.setTimeout(
        () => close(id),
        DURACION_POR_SEVERIDAD[toast.severity],
      );
      temporizadores.current.set(id, temporizador);
    },
    [close],
  );

  useEffect(() => {
    const actuales = temporizadores.current;
    return () => {
      actuales.forEach((temporizador) => window.clearTimeout(temporizador));
      actuales.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      success: (m, d) => push({ message: m, description: d, severity: "success" }),
      error: (m, d) => push({ message: m, description: d, severity: "error" }),
      info: (m, d) => push({ message: m, description: d, severity: "info" }),
      warning: (m, d) => push({ message: m, description: d, severity: "warning" }),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Box
        role="region"
        aria-label="Notificaciones"
        sx={{
          position: "fixed",
          top: { xs: 12, sm: 16 },
          right: { xs: 12, sm: 16 },
          left: { xs: 12, sm: "auto" },
          zIndex: (theme) => theme.zIndex.snackbar,
          display: "flex",
          flexDirection: "column",
          alignItems: { xs: "stretch", sm: "flex-end" },
          gap: 1,
          width: { xs: "auto", sm: 420 },
          maxWidth: "calc(100vw - 24px)",
          pointerEvents: "none",
        }}
      >
        {toasts.map((toast) => (
          <Alert
            key={toast.id}
            severity={toast.severity}
            variant="filled"
            role={
              toast.severity === "error" || toast.severity === "warning"
                ? "alert"
                : "status"
            }
            closeText="Cerrar"
            onClose={() => close(toast.id)}
            sx={{
              width: "100%",
              alignItems: "flex-start",
              pointerEvents: "auto",
              boxShadow: 3,
            }}
          >
            <strong>{toast.message}</strong>
            {toast.description ? (
              <Box component="span" sx={{ display: "block", mt: 0.5 }}>
                {toast.description}
              </Box>
            ) : null}
          </Alert>
        ))}
      </Box>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return ctx;
}
