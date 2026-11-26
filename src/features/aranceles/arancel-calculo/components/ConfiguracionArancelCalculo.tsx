import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import { obtenerArancelCalculoPorArancelDetalleAction } from "../acciones";
import { DialogoActualizarArancelCalculo } from "./DialogoActualizarArancelCalculo";
import { listarArancelesCalculoDetallePorConfiguracionAction } from "../../arancel-calculo-detalles/acciones";

import { formatearFecha } from "@/features/seguridad/comun/utilidades";
import { DialogoArancelCalculoDetalleVarios } from "../../arancel-calculo-detalles/components/DialogoArancelCalculoDetalleVarios";

interface Props {
  arancelDetalleId: string;
}

export async function ConfiguracionArancelCalculo({ arancelDetalleId }: Props) {
  const resultadoConfiguracion =
    await obtenerArancelCalculoPorArancelDetalleAction(arancelDetalleId);

  if (!resultadoConfiguracion.ok) {
    return (
      <Alert severity="info">
        No existe una configuración de cálculo para este arancel.
      </Alert>
    );
  }

  const configuracion = resultadoConfiguracion.datos;

  const resultadoDetalles =
    await listarArancelesCalculoDetallePorConfiguracionAction(configuracion.id);

  if (!resultadoDetalles.ok) {
    return (
      <Alert severity="error">
        No fue posible obtener los rangos de cálculo.
      </Alert>
    );
  }

  const detalles = resultadoDetalles.datos;

  return (
    <Stack spacing={3}>
      {/* Información de la configuración */}
      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              <Typography variant="h6">
                Información de la configuración
              </Typography>

              <DialogoActualizarArancelCalculo configuracion={configuracion} />
            </Box>

            <Divider />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Nombre
                </Typography>

                <Typography sx={{ fontWeight: 600 }}>
                  {configuracion.nombre}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Estado
                </Typography>

                <Chip
                  label={configuracion.estado}
                  color={
                    configuracion.estado === "ACTIVO" ? "success" : "default"
                  }
                  size="small"
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Vigencia desde
                </Typography>

                <Typography>
                  {formatearFecha(String(configuracion.vigencia_desde))}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Vigencia hasta
                </Typography>

                <Typography>
                  {configuracion.vigencia_hasta
                    ? formatearFecha(String(configuracion.vigencia_hasta))
                    : "Sin límite de fecha"}
                </Typography>
              </Grid>
            </Grid>
          </Stack>
        </CardContent>
      </Card>

      {/* Rangos de cálculo */}
      <Box>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "stretch", sm: "center" },
            gap: 2,
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="h6">Rangos de cálculo</Typography>

            <Typography variant="body2" color="text.secondary">
              Administra los rangos asociados a esta configuración.
            </Typography>
          </Box>

          <DialogoArancelCalculoDetalleVarios
            arancelCalculoId={configuracion.id}
          />
        </Box>

        {detalles.length === 0 ? (
          <Alert severity="info">
            Esta configuración todavía no tiene rangos registrados. Puedes
            agregarlos utilizando el botón superior.
          </Alert>
        ) : (
          <Grid container spacing={2}>
            {detalles.map((detalle) => (
              <Grid key={detalle.id} size={{ xs: 12, md: 6, lg: 4 }}>
                <Card variant="outlined">
                  <CardContent>
                    <Stack spacing={1.5}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography sx={{ fontWeight: 600 }}>
                          Rango {detalle.orden}
                        </Typography>

                        <Chip
                          label={detalle.estado}
                          color={
                            detalle.estado === "ACTIVO" ? "success" : "default"
                          }
                          size="small"
                        />
                      </Box>

                      <Divider />

                      <Typography variant="body2">
                        <strong>Desde:</strong> {detalle.desde}
                      </Typography>

                      <Typography variant="body2">
                        <strong>Hasta:</strong> {detalle.hasta ?? "Sin límite"}
                      </Typography>

                      <Typography variant="body2">
                        <strong>Porcentaje base:</strong>{" "}
                        {detalle.porcentaje_base}%
                      </Typography>

                      <Typography variant="body2">
                        <strong>Monto base:</strong> {detalle.monto_base}
                      </Typography>

                      <Typography variant="body2">
                        <strong>Porcentaje excedente:</strong>{" "}
                        {detalle.porcentaje_excedente}%
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Stack>
  );
}
