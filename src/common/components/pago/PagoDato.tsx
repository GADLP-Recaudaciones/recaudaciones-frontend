import { Box, Typography } from "@mui/material";

export interface PagoDatoItem {
  etiqueta: string;
  valor: string;
}

/** Etiqueta y valor de un dato del pago, con el mismo tratamiento visual en todos los flujos. */
export function PagoDato({ etiqueta, valor }: PagoDatoItem) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          display: "block",
          fontSize: 12,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: 0.4,
        }}
      >
        {etiqueta}
      </Typography>
      <Typography
        sx={{
          fontWeight: 600,
          fontSize: 14,
          overflowWrap: "anywhere",
          lineHeight: 1.3,
        }}
      >
        {valor || "—"}
      </Typography>
    </Box>
  );
}
