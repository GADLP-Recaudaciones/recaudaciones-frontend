import Link from "next/link";
import {
  Alert,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { confirmarPagoQrActionTA } from "@/features/tramite-vut/components/pago-qr/acciones";
import { ConfirmarPagoQrClient } from "./confirmar-pago-qr-client";

/**
 * Next 16 con cacheComponents: esta página lee `params`/`searchParams`
 * en runtime y llama a un Server Action con `fetch` no cacheado.
 * `instant = false` permite ambos (mismo patrón que PagoVutPage).
 */
export const instant = false;

/**
 * Página PÚBLICA de confirmación del pago QR (DEMO).
 * Se abre al escanear el QR desde el celular. No requiere sesión.
 *
 * Para eliminar el modo QR: borrar esta carpeta completa.
 */
export default async function ConfirmarPagoQrPage({
  params,
  searchParams,
}: {
  params: Promise<{ referencia: string }>;
  searchParams: Promise<{ confirmado?: string }>;
}) {
  const { referencia } = await params;
  const { confirmado } = await searchParams;

  if (confirmado === "1") {
    const resultado = await confirmarPagoQrActionTA(referencia);
    return (
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
            Resultado del pago
          </Typography>
          {resultado.ok ? (
            <Alert severity="success">
              Pago confirmado en modo demo. Referencia:{" "}
              <strong>{resultado.pago.referencia_pago}</strong>.
            </Alert>
          ) : (
            <Alert severity="error">{resultado.mensaje}</Alert>
          )}
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <Link href="/" style={{ textDecoration: "none" }}>
              <Button variant="contained">Volver</Button>
            </Link>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
          Confirmación de pago
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Referencia: <strong>{referencia}</strong>
        </Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          Esta pantalla simula la pasarela de pago. Al confirmar, el pago
          quedará PAGADO en el sistema, pero no se acredita dinero real. Si no
          confirma, el pago se confirmará automáticamente a los 10 segundos.
        </Alert>
        <ConfirmarPagoQrClient referencia={referencia} />
      </Paper>
    </Container>
  );
}