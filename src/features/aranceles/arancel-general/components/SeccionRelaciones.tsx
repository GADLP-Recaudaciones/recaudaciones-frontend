import {
  Box,
  Typography,
  Chip,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { ReactNode } from "react";
import { ArancelDetalleRelacionResponse } from "../tipos";

export function SeccionRelaciones({
  titulo,
  relaciones,
  accion,
}: {
  titulo: string;
  relaciones: ArancelDetalleRelacionResponse[];
  accion?: ReactNode;
}) {
  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1.5,
          gap: 2,
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {titulo} ({relaciones.length})
        </Typography>

        {accion}
      </Box>

      {relaciones.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No existen relaciones registradas.
        </Typography>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {relaciones.map((relacion) => (
            <Accordion
              key={relacion.id}
              disableGutters
              elevation={0}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: "8px !important",
                "&:before": { display: "none" },
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{
                  minHeight: 56,
                  "& .MuiAccordionSummary-content": {
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                    my: 1,
                  },
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2">
                    {relacion.detalle.nro_arancel}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: "block",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {relacion.tipo_relacion}
                  </Typography>
                </Box>

                <Chip
                  label={relacion.estado}
                  size="small"
                  color={
                    relacion.estado.toLowerCase() === "activo"
                      ? "success"
                      : "default"
                  }
                />
              </AccordionSummary>

              <AccordionDetails>
                <Divider sx={{ mb: 2 }} />

                <Typography variant="body2" color="text.secondary">
                  Tipo de relación
                </Typography>

                <Typography variant="body2" sx={{ mb: 1.5 }}>
                  {relacion.tipo_relacion}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Arancel relacionado
                </Typography>

                <Typography variant="body2">
                  {relacion.detalle.nro_arancel}
                </Typography>

                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  {relacion.detalle.descripcion}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", mt: 1.5 }}
                >
                  Grupo: {relacion.detalle.grupo}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      )}
    </Box>
  );
}
