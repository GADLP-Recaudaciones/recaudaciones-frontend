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
  saliendo?: boolean;
}

interface ToastContextValue {
  success: (msg: string, description?: string) => void;
  error: (msg: string, description?: string) => void;
  info: (msg: string, description?: string) => void;
  warning: (msg: string, description?: string) => void;
}

type MotivoPausa = "hover" | "focus";

const ToastContext = createContext<ToastContextValue | null>(null);

/** Los errores permanecen más tiempo para que puedan leerse completos. */
const DURACION_POR_SEVERIDAD: Record<AlertColor, number> = {
  success: 3500,
  info: 4500,
  warning: 6000,
  error: 8000,
};

/**
 * Los avisos con descripción necesitan más tiempo de lectura. Mantener un
 * mínimo de 5 segundos evita que el segundo renglón desaparezca antes de
 * terminar de leerse.
 */
function duracionToast(toast: Omit<Toast, "id">) {
  const base = DURACION_POR_SEVERIDAD[toast.severity];
  if (
    (toast.severity === "success" || toast.severity === "info") &&
    toast.description
  ) {
    return Math.max(base, 5000);
  }
  return base;
}

/** Proveedor global de avisos, apilados en una sola región. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const temporizadores = useRef<Map<number, number>>(new Map());
  const vencimientos = useRef<Map<number, number>>(new Map());
  const restantes = useRef<Map<number, number>>(new Map());
  const pausas = useRef<Map<number, Set<MotivoPausa>>>(new Map());
  const remociones = useRef<Map<number, number>>(new Map());

  const iniciarCierre = useCallback((id: number) => {
    if (remociones.current.has(id)) return;

    const temporizador = temporizadores.current.get(id);
    if (temporizador !== undefined) {
      window.clearTimeout(temporizador);
      temporizadores.current.delete(id);
    }
    vencimientos.current.delete(id);
    restantes.current.delete(id);
    pausas.current.delete(id);

    setToasts((prev) =>
      prev.map((toast) =>
        toast.id === id ? { ...toast, saliendo: true } : toast,
      ),
    );

    const retiro = window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
      remociones.current.delete(id);
    }, 160);
    remociones.current.set(id, retiro);
  }, []);

  const programarCierre = useCallback(
    (id: number, duracion: number) => {
      const temporizador = window.setTimeout(() => iniciarCierre(id), duracion);
      temporizadores.current.set(id, temporizador);
      vencimientos.current.set(id, Date.now() + duracion);
      restantes.current.delete(id);
    },
    [iniciarCierre],
  );

  const pausar = useCallback((id: number, motivo: MotivoPausa) => {
    const motivosExistentes = pausas.current.get(id);
    if (!motivosExistentes && !temporizadores.current.has(id)) return;

    const motivos = motivosExistentes ?? new Set<MotivoPausa>();
    if (motivos.has(motivo)) return;

    motivos.add(motivo);
    pausas.current.set(id, motivos);

    const temporizador = temporizadores.current.get(id);
    if (temporizador === undefined) return;

    const vencimiento = vencimientos.current.get(id);
    if (vencimiento !== undefined) {
      restantes.current.set(id, Math.max(0, vencimiento - Date.now()));
    }
    window.clearTimeout(temporizador);
    temporizadores.current.delete(id);
  }, []);

  const reanudar = useCallback(
    (id: number, motivo: MotivoPausa) => {
      const motivos = pausas.current.get(id);
      if (!motivos?.has(motivo)) return;

      motivos.delete(motivo);
      if (motivos.size > 0) return;

      pausas.current.delete(id);
      const restante = restantes.current.get(id);
      if (restante === undefined) return;

      restantes.current.delete(id);
      programarCierre(id, restante);
    },
    [programarCierre],
  );

  const push = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { ...toast, id }]);
      programarCierre(id, duracionToast(toast));
    },
    [programarCierre],
  );

  useEffect(() => {
    const temporizadoresActuales = temporizadores.current;
    const vencimientosActuales = vencimientos.current;
    const restantesActuales = restantes.current;
    const pausasActuales = pausas.current;
    const remocionesActuales = remociones.current;
    return () => {
      temporizadoresActuales.forEach((temporizador) =>
        window.clearTimeout(temporizador),
      );
      temporizadoresActuales.clear();
      vencimientosActuales.clear();
      restantesActuales.clear();
      pausasActuales.clear();
      remocionesActuales.forEach((retiro) => window.clearTimeout(retiro));
      remocionesActuales.clear();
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
            onClose={() => iniciarCierre(toast.id)}
            onMouseEnter={() => {
              if (!toast.saliendo) pausar(toast.id, "hover");
            }}
            onMouseLeave={() => {
              if (!toast.saliendo) reanudar(toast.id, "hover");
            }}
            onFocusCapture={(event) => {
              if (toast.saliendo) return;
              const relacionado = event.relatedTarget;
              if (
                !(relacionado instanceof Node) ||
                !event.currentTarget.contains(relacionado)
              ) {
                pausar(toast.id, "focus");
              }
            }}
            onBlurCapture={(event) => {
              if (toast.saliendo) return;
              const relacionado = event.relatedTarget;
              if (
                !(relacionado instanceof Node) ||
                !event.currentTarget.contains(relacionado)
              ) {
                reanudar(toast.id, "focus");
              }
            }}
            sx={{
              width: "100%",
              alignItems: "flex-start",
              pointerEvents: "auto",
              boxShadow: 3,
              animation: toast.saliendo
                ? "sigaf-toast-out 160ms ease-in forwards"
                : "sigaf-toast-in 180ms ease-out both",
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
