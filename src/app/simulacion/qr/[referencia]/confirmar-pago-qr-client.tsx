"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, CircularProgress } from "@mui/material";

/**
 * Botón "Confirmar pago".
 * Navega a la misma página con ?confirmado=1, donde el Server Component
 * ejecuta `confirmarPagoQrActionTA` y muestra el resultado.
 *
 * Para eliminar el modo QR: borrar este archivo y su página.
 */
export function ConfirmarPagoQrClient({ referencia }: { referencia: string }) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);

  return (
    <Button
      variant="contained"
      disabled={enviando}
      onClick={() => {
        setEnviando(true);
        router.push(
          `/simulacion/qr/${encodeURIComponent(referencia)}?confirmado=1`,
        );
      }}
      startIcon={enviando ? <CircularProgress size={16} /> : null}
      sx={{ textTransform: "none", fontWeight: 700 }}
    >
      {enviando ? "Confirmando…" : "Confirmar pago"}
    </Button>
  );
}