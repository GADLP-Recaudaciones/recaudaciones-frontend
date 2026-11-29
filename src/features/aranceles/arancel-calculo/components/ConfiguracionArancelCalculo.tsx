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
import { DetallesArancelCalculo } from "../../arancel-calculo-detalles/components/DetallesArancelCalculo";
import { formatearFecha } from "@/features/seguridad/comun/utilidades";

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

  return (
    <Stack spacing={3}>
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

      <DetallesArancelCalculo arancelCalculoId={configuracion.id} />
    </Stack>
  );
}
