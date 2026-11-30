import {
  Alert,
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { listarArancelesCalculoDetallePorConfiguracionAction } from "../../arancel-calculo-detalles/acciones";

import { DialogoArancelCalculoDetalleVarios } from "../../arancel-calculo-detalles/components/DialogoArancelCalculoDetalleVarios";
import { formatearDecimal } from "../util/formatear-decimal";
import { DialogoEditarArancelCalculoDetalle } from "./DialogoEditarArancelCalculoDetalle";

interface Props {
  arancelCalculoId: string;
}

export async function DetallesArancelCalculo({ arancelCalculoId }: Props) {
  const resultado =
    await listarArancelesCalculoDetallePorConfiguracionAction(arancelCalculoId);

  if (!resultado.ok) {
    return (
      <Alert severity="error">
        No fue posible obtener los rangos de cálculo.
      </Alert>
    );
  }

  const detalles = resultado.datos;

  return (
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
          arancelCalculoId={arancelCalculoId}
        />
      </Box>

      {detalles.length === 0 ? (
        <Alert severity="info">
          Esta configuración todavía no tiene rangos registrados. Puedes
          agregarlos utilizando el botón superior.
        </Alert>
      ) : (
        <Paper
          variant="outlined"
          sx={{
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <TableContainer>
            <Table sx={{ minWidth: 850 }}>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "action.hover",
                    "& th": {
                      fontWeight: 700,
                      color: "text.secondary",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell>Orden</TableCell>
                  <TableCell>Desde</TableCell>
                  <TableCell>Hasta</TableCell>
                  <TableCell align="right">Porcentaje base</TableCell>
                  <TableCell align="right">Monto base</TableCell>
                  <TableCell align="right">Porcentaje excedente</TableCell>
                  <TableCell align="center">Estado</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {detalles.map((detalle) => (
                  <TableRow
                    key={detalle.id}
                    hover
                    sx={{
                      "&:last-child td": {
                        borderBottom: 0,
                      },
                    }}
                  >
                    <TableCell>{detalle.orden}</TableCell>
                    <TableCell>{detalle.desde}</TableCell>
                    <TableCell>{detalle.hasta ?? "Sin límite"}</TableCell>
                    <TableCell align="right">
                      {formatearDecimal(detalle.porcentaje_base)}%
                    </TableCell>
                    <TableCell align="right">
                      {formatearDecimal(detalle.monto_base)}
                    </TableCell>
                    <TableCell align="right">
                      {formatearDecimal(detalle.porcentaje_excedente)}%
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={detalle.estado}
                        color={
                          detalle.estado === "ACTIVO" ? "success" : "default"
                        }
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <DialogoEditarArancelCalculoDetalle
                        detalle={{
                          id: detalle.id,
                          desde: Number(detalle.desde),
                          hasta:
                            detalle.hasta === null
                              ? null
                              : Number(detalle.hasta),
                          porcentaje_base: Number(detalle.porcentaje_base),
                          monto_base: Number(detalle.monto_base),
                          porcentaje_excedente: Number(
                            detalle.porcentaje_excedente,
                          ),
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Box>
  );
}
