import {
  Box,
  Chip,
  Divider,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import type { ReactNode } from "react";
import type { ArancelGeneralCompletoResponse } from "../tipos";

interface Props {
  datos: ArancelGeneralCompletoResponse;
}

const campoSx = {
  color: "text.secondary",
  fontSize: "0.75rem",
  fontWeight: 600,
  mb: 0.5,
};

const valorSx = {
  fontSize: "0.9rem",
  fontWeight: 500,
  color: "text.primary",
  overflowWrap: "anywhere",
};

function Campo({ etiqueta, valor }: { etiqueta: string; valor: ReactNode }) {
  return (
    <Box>
      <Typography sx={campoSx}>{etiqueta}</Typography>
      <Typography sx={valorSx}>{valor || "—"}</Typography>
    </Box>
  );
}

function EstadoChip({ estado }: { estado: string }) {
  return (
    <Chip
      label={estado}
      size="small"
      color={estado === "ACTIVO" ? "success" : "default"}
      variant="outlined"
      sx={{ fontWeight: 600, borderRadius: 2 }}
    />
  );
}

export function DetalleArancelGeneral({ datos }: Props) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* INFORMACIÓN GENERAL */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            gap: 2,
          }}
        >
          <Box>
            <Typography
              sx={{
                color: "primary.main",
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 1,
                mb: 0.5,
              }}
            >
              Administración de aranceles
            </Typography>

            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {datos.nombre}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Código: {datos.codigo}
            </Typography>
          </Box>

          <EstadoChip estado={datos.estado} />
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
            },
            gap: 3,
          }}
        >
          <Campo
            etiqueta="Descripción"
            valor={datos.descripcion || "Sin descripción"}
          />

          <Campo etiqueta="Total de detalles" valor={datos.detalles.length} />
        </Box>
      </Paper>

      {/* DETALLES */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Detalles del arancel
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Información de los aranceles asociados
            </Typography>
          </Box>

          <Chip
            label={`${datos.detalles.length} registros`}
            color="primary"
            variant="outlined"
            size="small"
          />
        </Box>

        {datos.detalles.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: "center",
              border: "1px dashed",
              borderColor: "divider",
              borderRadius: 3,
            }}
          >
            <Typography color="text.secondary">
              No existen detalles registrados.
            </Typography>
          </Paper>
        ) : (
          datos.detalles.map((detalle, index) => (
            <Paper
              key={detalle.id}
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 3,
                transition: "box-shadow 0.2s",
                "&:hover": {
                  boxShadow: 3,
                },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                }}
              >
                {/* CABECERA DEL DETALLE */}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", sm: "center" },
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 2,
                        bgcolor: "action.selected",
                        color: "primary.main",
                        fontWeight: 700,
                      }}
                    >
                      {index + 1}
                    </Box>

                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>
                        Arancel {detalle.nro_arancel}
                      </Typography>

                      <Typography variant="caption" color="text.secondary">
                        {detalle.grupo}
                      </Typography>
                    </Box>
                  </Box>

                  <EstadoChip estado={detalle.estado} />
                </Box>

                <Divider />

                {/* INFORMACIÓN DEL ARANCEL */}
                <Box>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 700, mb: 2 }}
                  >
                    Información del detalle
                  </Typography>

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, minmax(0, 1fr))",
                        md: "repeat(3, minmax(0, 1fr))",
                      },
                      gap: 2.5,
                    }}
                  >
                    <Campo
                      etiqueta="Número de arancel"
                      valor={detalle.nro_arancel}
                    />

                    <Campo etiqueta="Grupo" valor={detalle.grupo} />

                    <Campo etiqueta="Descripción" valor={detalle.descripcion} />

                    <Campo
                      etiqueta="Monto variable"
                      valor={detalle.monto_variable ? "Sí" : "No"}
                    />

                    <Campo
                      etiqueta="Monto fijo"
                      valor={
                        detalle.monto ? `Bs. ${detalle.monto}` : "No definido"
                      }
                    />
                  </Box>
                </Box>

                <Divider />

                {/* UNIDAD EJECUTORA */}
                <Box>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 700, mb: 2 }}
                  >
                    Unidad ejecutora
                  </Typography>

                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: "action.hover",
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, minmax(0, 1fr))",
                        md: "repeat(3, minmax(0, 1fr))",
                      },
                      gap: 2.5,
                    }}
                  >
                    <Campo
                      etiqueta="Nombre"
                      valor={detalle.unidad_ejecutora.nombre}
                    />

                    <Campo
                      etiqueta="Código"
                      valor={detalle.unidad_ejecutora.codigo}
                    />

                    <Campo
                      etiqueta="Tipo de arancel"
                      valor={detalle.unidad_ejecutora.tipo_arancel.nombre}
                    />

                    <Campo
                      etiqueta="Código tipo arancel"
                      valor={detalle.unidad_ejecutora.tipo_arancel.codigo}
                    />

                    <Campo
                      etiqueta="Tipo"
                      valor={detalle.unidad_ejecutora.tipo_arancel.tipo}
                    />

                    <Campo
                      etiqueta="Grupo tributario"
                      valor={detalle.unidad_ejecutora.tipo_arancel.grupo}
                    />
                  </Box>
                </Box>

                <Divider />

                {/* TARIFAS */}
                <Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 2,
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      Tarifas
                    </Typography>

                    <Chip
                      label={detalle.tarifas.length}
                      size="small"
                      variant="outlined"
                    />
                  </Box>

                  {detalle.tarifas.length === 0 ? (
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: "action.hover",
                        textAlign: "center",
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Este detalle no tiene tarifas registradas.
                      </Typography>
                    </Box>
                  ) : (
                    <TableContainer
                      sx={{
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                      }}
                    >
                      <Table size="small">
                        <TableHead>
                          <TableRow sx={{ bgcolor: "action.hover" }}>
                            <TableCell sx={{ fontWeight: 700 }}>
                              Vigente desde
                            </TableCell>

                            <TableCell sx={{ fontWeight: 700 }}>
                              Vigente hasta
                            </TableCell>

                            <TableCell sx={{ fontWeight: 700 }}>
                              Monto
                            </TableCell>

                            <TableCell sx={{ fontWeight: 700 }}>
                              Estado
                            </TableCell>
                          </TableRow>
                        </TableHead>

                        <TableBody>
                          {detalle.tarifas.map((tarifa, i) => (
                            <TableRow key={`${tarifa.vigente_desde}-${i}`}>
                              <TableCell>{tarifa.vigente_desde}</TableCell>

                              <TableCell>
                                {tarifa.vigente_hasta || "Indefinido"}
                              </TableCell>

                              <TableCell sx={{ fontWeight: 600 }}>
                                Bs. {tarifa.monto}
                              </TableCell>

                              <TableCell>
                                <EstadoChip estado={tarifa.estado} />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Box>
              </Box>
            </Paper>
          ))
        )}
      </Box>
    </Box>
  );
}
