import type { ReactNode } from "react";
import { Alert, Box, Paper, Stack, Typography } from "@mui/material";
import { formatearMontoConMoneda } from "@/common/lib/money";
import { PagoDato, type PagoDatoItem } from "./PagoDato";

interface Props {
  mensaje: ReactNode;
  totalLabel: string;
  total: number | string | null | undefined;
  datos: PagoDatoItem[];
  alerta?: ReactNode;
  alertaSeverity?: "success" | "info" | "warning" | "error";
}

/**
 * Cuerpo compartido de las confirmaciones de pago.
 *
 * Los flujos de aranceles y tributaria tienen servicios distintos, pero la
 * revisión previa al registro debe mostrar el total y los datos de la misma
 * forma para evitar lecturas distintas de una operación sensible.
 */
export function PagoConfirmacionResumen({
  mensaje,
  totalLabel,
  total,
  datos,
  alerta,
  alertaSeverity = "info",
}: Props) {
  return (
    <Stack spacing={1.5}>
      <Typography variant="body2">{mensaje}</Typography>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderColor: "primary.main",
          bgcolor: "primary.light",
          borderRadius: 2,
        }}
      >
        <Typography variant="overline" color="text.secondary">
          {totalLabel}
        </Typography>
        <Typography
          variant="h4"
          sx={{
            color: "primary.main",
            fontWeight: 800,
            lineHeight: 1.2,
          }}
        >
          {formatearMontoConMoneda(total ?? 0)}
        </Typography>
      </Paper>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 1.5,
        }}
      >
        {datos.map((dato) => (
          <PagoDato key={dato.etiqueta} {...dato} />
        ))}
      </Box>
      {alerta ? <Alert severity={alertaSeverity}>{alerta}</Alert> : null}
    </Stack>
  );
}
