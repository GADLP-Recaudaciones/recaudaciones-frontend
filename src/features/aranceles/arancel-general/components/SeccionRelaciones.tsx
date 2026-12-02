import {
  Box,
  Typography,
  Chip,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stack,
  IconButton,
  Tooltip,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArancelDetalleRelacionResponse } from "../tipos";

const esActivo = (estado: string) => estado.toUpperCase() === "ACTIVO";

function formatearRangoFechas(desde?: string | null, hasta?: string | null) {
  const inicio = desde?.trim() ? desde : "Sin fecha inicio";
  const fin = hasta?.trim() ? hasta : "Sin fecha fin (Vigente)";
  return { inicio, fin };
}

function Campo({ etiqueta, valor }: { etiqueta: string; valor: ReactNode }) {
  return (
    <Box>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: 0.4,
          fontSize: "0.68rem",
          display: "block",
        }}
      >
        {etiqueta}
      </Typography>
      <Box sx={{ mt: 0.5 }}>
        {typeof valor === "string" || typeof valor === "number" ? (
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {valor || "—"}
          </Typography>
        ) : (
          (valor ?? "—")
        )}
      </Box>
    </Box>
  );
}

function ListaTarifas({
  tarifas,
}: {
  tarifas: ArancelDetalleRelacionResponse["detalle"]["tarifas"];
}) {
  if (tarifas.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No hay tarifas registradas para este arancel.
      </Typography>
    );
  }

  return (
    <Stack sx={{ flexDirection: "column", gap: 1 }}>
      {tarifas.map((t) => {
        const tActiva = esActivo(t.estado);
        const { inicio, fin } = formatearRangoFechas(
          t.vigente_desde,
          t.vigente_hasta,
        );

        return (
          <Box
            key={t.id}
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              gap: 1.5,
              px: 1.75,
              py: 1.25,
              borderRadius: 1.5,
              border: "1px solid",
              borderColor: tActiva ? "primary.light" : "divider",
              bgcolor: tActiva ? "background.paper" : "action.hover",
              opacity: tActiva ? 1 : 0.72,
            }}
          >
            {/* Fechas claras */}
            <Stack
              sx={{
                flexDirection: "row",
                alignItems: "center",
                gap: 1.25,
                minWidth: 0,
              }}
            >
              <CalendarTodayOutlinedIcon
                sx={{
                  fontSize: 16,
                  color: tActiva ? "primary.main" : "text.disabled",
                  flexShrink: 0,
                }}
              />
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: tActiva ? "text.primary" : "text.secondary",
                    lineHeight: 1.3,
                  }}
                >
                  Desde: {inicio}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", mt: 0.25 }}
                >
                  Hasta: {fin}
                </Typography>
              </Box>
            </Stack>

            {/* Monto y estado */}
            <Stack
              sx={{
                flexDirection: "row",
                alignItems: "center",
                gap: 1.5,
                alignSelf: { xs: "flex-end", sm: "center" },
              }}
            >
              <Chip
                label={t.estado}
                size="small"
                color={tActiva ? "success" : "default"}
                variant={tActiva ? "outlined" : "filled"}
                sx={{
                  height: 22,
                  fontSize: "0.7rem",
                  fontWeight: 600,
                  textTransform: "capitalize",
                }}
              />
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  color: tActiva ? "primary.main" : "text.secondary",
                }}
              >
                Bs. {t.monto}
              </Typography>
            </Stack>
          </Box>
        );
      })}
    </Stack>
  );
}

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
          mb: 2,
          gap: 2,
        }}
      >
        <Stack
          sx={{
            flexDirection: "row",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, letterSpacing: 0.2 }}
          >
            {titulo}
          </Typography>
          <Chip
            label={relaciones.length}
            size="small"
            sx={{
              height: 20,
              fontSize: "0.7rem",
              fontWeight: 700,
              bgcolor: "action.selected",
            }}
          />
        </Stack>

        {accion}
      </Box>

      {relaciones.length === 0 ? (
        <Box
          sx={{
            py: 4,
            px: 2,
            textAlign: "center",
            border: "1px dashed",
            borderColor: "divider",
            borderRadius: 2,
            bgcolor: "action.hover",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            No existen relaciones registradas.
          </Typography>
        </Box>
      ) : (
        <Stack sx={{ flexDirection: "column", gap: 1.25 }}>
          {relaciones.map((relacion) => {
            const activo = esActivo(relacion.estado);
            const detalle = relacion.detalle;
            const esVariable = Boolean(detalle.monto_variable);

            return (
              <Accordion
                key={relacion.id}
                disableGutters
                elevation={0}
                slotProps={{ transition: { unmountOnExit: true } }}
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: "10px !important",
                  overflow: "hidden",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                  "&:before": { display: "none" },
                  "&:hover": {
                    borderColor: "primary.main",
                    boxShadow: (theme) =>
                      `0 2px 10px ${theme.palette.action.hover}`,
                  },
                  "&.Mui-expanded": {
                    borderColor: "primary.main",
                    boxShadow: (theme) =>
                      `0 2px 12px ${theme.palette.action.hover}`,
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon fontSize="small" />}
                  sx={{
                    minHeight: 64,
                    px: 2,
                    "& .MuiAccordionSummary-content": {
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 2,
                      my: 1,
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 4,
                      alignSelf: "stretch",
                      borderRadius: 1,
                      bgcolor: activo ? "success.main" : "text.disabled",
                      my: 0.5,
                      flexShrink: 0,
                    }}
                  />

                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      ARANCEL {detalle.nro_arancel} —{" "}
                      <Box
                        component="span"
                        sx={{ color: "text.secondary", fontWeight: 400 }}
                      >
                        {detalle.descripcion}
                      </Box>
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mt: 0.25 }}
                    >
                      Tipo relación:{" "}
                      <Box
                        component="span"
                        sx={{ color: "text.primary", fontWeight: 500 }}
                      >
                        {relacion.tipo_relacion}
                      </Box>
                    </Typography>
                  </Box>

                  <Stack
                    sx={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 0.5,
                      flexShrink: 0,
                    }}
                  >
                    <Chip
                      label={relacion.estado}
                      size="small"
                      color={activo ? "success" : "default"}
                      variant={activo ? "filled" : "outlined"}
                      sx={{
                        fontWeight: 600,
                        textTransform: "capitalize",
                      }}
                    />

                    <Tooltip title="Ver detalle del arancel">
                      <IconButton
                        component={Link}
                        href={`/arancel/detalle/${detalle.id}`}
                        size="small"
                        onClick={(e) => e.stopPropagation()}
                        sx={{ color: "text.secondary" }}
                      >
                        <VisibilityOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </AccordionSummary>

                <AccordionDetails sx={{ px: 2, pt: 0, pb: 2 }}>
                  <Divider sx={{ mb: 2 }} />

                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: 2,
                      bgcolor: "action.hover",
                    }}
                  >
                    {esVariable ? (
                      <Stack
                        sx={{
                          flexDirection: { xs: "column", sm: "row" },
                          justifyContent: "space-between",
                          alignItems: { xs: "flex-start", sm: "center" },
                          gap: 2,
                        }}
                      >
                        <Campo
                          etiqueta="Monto (Variable)"
                          valor={
                            detalle.monto ? (
                              <Typography
                                variant="subtitle1"
                                sx={{ fontWeight: 700, color: "primary.main" }}
                              >
                                Bs. {detalle.monto}
                              </Typography>
                            ) : (
                              "Monto no definido"
                            )
                          }
                        />

                        <Campo
                          etiqueta="Estado del arancel"
                          valor={
                            <Chip
                              label={detalle.estado}
                              size="small"
                              color={
                                esActivo(detalle.estado) ? "success" : "default"
                              }
                              variant={
                                esActivo(detalle.estado) ? "filled" : "outlined"
                              }
                              sx={{
                                height: 22,
                                fontSize: "0.72rem",
                                fontWeight: 600,
                                textTransform: "capitalize",
                              }}
                            />
                          }
                        />
                      </Stack>
                    ) : (
                      <Box>
                        <Stack
                          sx={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 1.5,
                          }}
                        >
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              fontWeight: 700,
                              textTransform: "uppercase",
                              letterSpacing: 0.4,
                              fontSize: "0.7rem",
                            }}
                          >
                            Vigencia y tarifas ({detalle.tarifas.length})
                          </Typography>

                          <Chip
                            label={`Arancel ${detalle.estado}`}
                            size="small"
                            color={
                              esActivo(detalle.estado) ? "success" : "default"
                            }
                            variant={
                              esActivo(detalle.estado) ? "filled" : "outlined"
                            }
                            sx={{
                              height: 20,
                              fontSize: "0.68rem",
                              fontWeight: 600,
                              textTransform: "capitalize",
                            }}
                          />
                        </Stack>

                        <ListaTarifas tarifas={detalle.tarifas} />
                      </Box>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
