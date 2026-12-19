import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import { obtenerArancelCalculoPorArancelDetalleAction } from "../acciones";
import { DialogoActualizarArancelCalculo } from "./DialogoActualizarArancelCalculo";
import { formatearFecha } from "@/features/seguridad/comun/utilidades";

interface Props {
  arancelDetalleId: string;
}

interface RangoEscalonado {
  desde: number;
  hasta: number | null;
  orden: number;
  monto_base: number;
  porcentaje_base: number;
  porcentaje_excedente: number;
}

interface TramoValor {
  desde: number;
  hasta: number | null;
}

interface ConfiguracionJson {
  TIPO?: string;
  tipo?: string;
  calculo?: Record<string, unknown>;
  version?: number;
}

function leerNumero(
  obj: Record<string, unknown> | undefined,
  clave: string,
): number | null {
  const v = obj?.[clave];
  return typeof v === "number" ? v : null;
}

function leerString(
  obj: Record<string, unknown> | undefined,
  clave: string,
): string {
  const v = obj?.[clave];
  return typeof v === "string" ? v : "—";
}

function leerRangos(
  obj: Record<string, unknown> | undefined,
): RangoEscalonado[] {
  const v = obj?.rangos;
  if (!Array.isArray(v)) return [];
  return v as RangoEscalonado[];
}

function leerTramo(
  obj: Record<string, unknown> | undefined,
): TramoValor | null {
  const v = obj?.tramo;
  if (!v || typeof v !== "object") return null;
  const t = v as Record<string, unknown>;
  return {
    desde: typeof t.desde === "number" ? t.desde : 0,
    hasta: typeof t.hasta === "number" ? t.hasta : null,
  };
}

function formatearNumero(n: number | null): string {
  if (n === null) return "—";
  return n.toLocaleString("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatearPorcentaje(n: number | null): string {
  if (n === null) return "—";
  return `${n.toLocaleString("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} %`;
}

function DatoConfig({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {etiqueta}
      </Typography>
      <Typography sx={{ fontWeight: 600 }}>{valor}</Typography>
    </Box>
  );
}

function DetalleConfiguracion({
  configuracion,
}: {
  configuracion: ConfiguracionJson;
}) {
  const tipo = configuracion.TIPO ?? "";
  const calculo = configuracion.calculo;

  if (tipo === "PROTOCOLIZACION") {
    const rangos = leerRangos(calculo);
    const campoInput = leerString(calculo, "campo_input");

    return (
      <Stack spacing={2}>
        <DatoConfig etiqueta="Campo base" valor={campoInput} />

        {rangos.length === 0 ? (
          <Alert severity="info">No hay rangos configurados.</Alert>
        ) : (
          <TableContainer
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1,
            }}
          >
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "grey.50" }}>
                  <TableCell align="right">Desde</TableCell>
                  <TableCell align="right">Hasta</TableCell>
                  <TableCell align="right">Orden</TableCell>
                  <TableCell align="right">Monto base</TableCell>
                  <TableCell align="right">% Base</TableCell>
                  <TableCell align="right">% Excedente</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rangos.map((r, i) => (
                  <TableRow key={i} hover>
                    <TableCell align="right">
                      {formatearNumero(r.desde)}
                    </TableCell>
                    <TableCell align="right">
                      {r.hasta === null
                        ? "Sin límite"
                        : formatearNumero(r.hasta)}
                    </TableCell>
                    <TableCell align="right">{r.orden}</TableCell>
                    <TableCell align="right">
                      {formatearNumero(r.monto_base)}
                    </TableCell>
                    <TableCell align="right">
                      {formatearPorcentaje(r.porcentaje_base)}
                    </TableCell>
                    <TableCell align="right">
                      {formatearPorcentaje(r.porcentaje_excedente)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Stack>
    );
  }

  if (tipo === "PORCENTAJE_INGRESOS") {
    return (
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <DatoConfig
            etiqueta="Porcentaje"
            valor={formatearPorcentaje(leerNumero(calculo, "porcentaje"))}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <DatoConfig
            etiqueta="Campo base"
            valor={leerString(calculo, "campo_input")}
          />
        </Grid>
      </Grid>
    );
  }

  if (tipo === "FACTOR_SALARIO_MINIMO") {
    return (
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <DatoConfig
            etiqueta="Factor"
            valor={formatearNumero(leerNumero(calculo, "factor"))}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <DatoConfig
            etiqueta="Salario mínimo"
            valor={formatearNumero(leerNumero(calculo, "salario_minimo"))}
          />
        </Grid>
      </Grid>
    );
  }

  if (tipo === "VALOR_ENTRE_FACTORES") {
    const tramo = leerTramo(calculo);
    const campoInput = leerString(calculo, "campo_input");

    return (
      <Stack spacing={2}>
        <DatoConfig etiqueta="Campo base" valor={campoInput} />
        {tramo ? (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <DatoConfig
                etiqueta="Desde"
                valor={formatearNumero(tramo.desde)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <DatoConfig
                etiqueta="Hasta"
                valor={
                  tramo.hasta === null
                    ? "Sin límite"
                    : formatearNumero(tramo.hasta)
                }
              />
            </Grid>
          </Grid>
        ) : (
          <Alert severity="info">No hay tramo configurado.</Alert>
        )}
      </Stack>
    );
  }

  return (
    <Alert severity="info">
      No hay detalle para el tipo de cálculo seleccionado.
    </Alert>
  );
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
  const configuracionJson = (configuracion.configuracion ??
    {}) as ConfiguracionJson;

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
              <Box>
                <Typography variant="h6">
                  Información de la configuración
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {configuracion.nombre}
                </Typography>
              </Box>

              <DialogoActualizarArancelCalculo configuracion={configuracion} />
            </Box>

            <Divider />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <DatoConfig etiqueta="Nombre" valor={configuracion.nombre} />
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
                  sx={{ mt: 0.5 }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <DatoConfig
                  etiqueta="Origen del cálculo"
                  valor={configuracion.origen_calculo ?? "—"}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Tipo de cálculo
                </Typography>
                <Chip
                  label={configuracion.tipo_calculo ?? "—"}
                  color="primary"
                  size="small"
                  sx={{ mt: 0.5 }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <DatoConfig
                  etiqueta="Vigencia desde"
                  valor={formatearFecha(String(configuracion.vigencia_desde))}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <DatoConfig
                  etiqueta="Vigencia hasta"
                  valor={
                    configuracion.vigencia_hasta
                      ? formatearFecha(String(configuracion.vigencia_hasta))
                      : "Sin límite de fecha"
                  }
                />
              </Grid>
            </Grid>
          </Stack>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h6">Detalle del cálculo</Typography>
            <Divider />
            <DetalleConfiguracion configuracion={configuracionJson} />
          </Stack>
        </CardContent>
      </Card>

      <Accordion variant="outlined">
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="body2" color="text.secondary">
            Ver JSON completo
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box
            component="pre"
            sx={{
              m: 0,
              p: 2,
              bgcolor: "grey.100",
              borderRadius: 1,
              fontSize: 12,
              overflowX: "auto",
              fontFamily: "monospace",
            }}
          >
            {JSON.stringify(configuracion.configuracion ?? {}, null, 2)}
          </Box>
        </AccordionDetails>
      </Accordion>
    </Stack>
  );
}
