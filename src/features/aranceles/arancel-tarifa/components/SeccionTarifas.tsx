"use client";

import {
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add,
  BlockOutlined,
  CheckCircleOutlined,
  EditOutlined,
} from "@mui/icons-material";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { useToast } from "@/common/components/ToastProvider";
import {
  DialogoGestionarArancelTarifa,
  type TarifaFormulario,
} from "../../arancel-tarifa/components/DialogoGestionarArancelTarifa";
import { cambiarEstadoArancelTarifaAction } from "../../arancel-tarifa/acciones";

const esActivo = (estado: string) => estado.toUpperCase() === "ACTIVO";

/* -------------------------------------------------------------------------- */
/*                              Subcomponentes                                */
/* -------------------------------------------------------------------------- */

function TituloSeccion({
  titulo,
  contador,
  accion,
}: {
  titulo: string;
  contador?: number;
  accion?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        mb: 1.5,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {titulo}
        </Typography>
        {contador !== undefined && (
          <Chip
            label={contador}
            size="small"
            sx={{
              height: 20,
              fontSize: "0.7rem",
              fontWeight: 700,
              bgcolor: "action.selected",
            }}
          />
        )}
      </Box>
      {accion}
    </Box>
  );
}

function EstadoChip({ estado }: { estado: string }) {
  const activo = esActivo(estado);
  return (
    <Chip
      label={estado}
      size="small"
      variant={activo ? "filled" : "outlined"}
      color={activo ? "success" : "default"}
      sx={{
        fontWeight: 600,
        textTransform: "capitalize",
        height: 22,
        fontSize: "0.72rem",
      }}
    />
  );
}

function MensajeVacio({ mensaje }: { mensaje: string }) {
  return (
    <Box
      sx={{
        py: 3,
        px: 2,
        textAlign: "center",
        border: "1px dashed",
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "action.hover",
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {mensaje}
      </Typography>
    </Box>
  );
}

interface Props {
  /** ID del detalle de arancel al que pertenecen las tarifas */
  arancelDetalleId: string;
  /** Lista de tarifas a mostrar */
  tarifas: {
    id: string;
    vigente_desde: string;
    vigente_hasta: string | null;
    monto: number;
    estado: string;
  }[];
  /**
   * Callback opcional tras guardar o cambiar estado.
   * Si no se pasa, se usa `router.refresh()` por defecto.
   */
  onRefrescar?: () => void;
}

export function SeccionTarifas({
  arancelDetalleId,
  tarifas,
  onRefrescar,
}: Props) {
  const router = useRouter();
  const toast = useToast();

  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [tarifaSeleccionada, setTarifaSeleccionada] =
    useState<TarifaFormulario | null>(null);
  const [cambiandoEstadoId, setCambiandoEstadoId] = useState<string | null>(
    null,
  );

  const refrescar = () => {
    if (onRefrescar) {
      onRefrescar();
    } else {
      router.refresh();
    }
  };

  const abrirNueva = () => {
    setTarifaSeleccionada(null);
    setDialogoAbierto(true);
  };

  const abrirEditar = (tarifa: TarifaFormulario) => {
    setTarifaSeleccionada(tarifa);
    setDialogoAbierto(true);
  };

  const cerrarDialogo = () => {
    setDialogoAbierto(false);
    setTarifaSeleccionada(null);
  };

  const onGuardado = () => {
    refrescar();
  };

  const alternarEstado = async (id: string) => {
    if (cambiandoEstadoId) return;
    setCambiandoEstadoId(id);

    try {
      const resultado = await cambiarEstadoArancelTarifaAction(id);
      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }
      toast.success(resultado.mensaje);
      refrescar();
    } catch {
      toast.error("No fue posible cambiar el estado de la tarifa.");
    } finally {
      setCambiandoEstadoId(null);
    }
  };

  return (
    <Box>
      <TituloSeccion
        titulo="Tarifas"
        contador={tarifas.length}
        accion={
          <Button
            size="small"
            variant="contained"
            startIcon={<Add />}
            onClick={abrirNueva}
            sx={{
              textTransform: "none",
              fontWeight: 600,
              borderRadius: 2,
              px: 1.75,
            }}
          >
            Agregar tarifa
          </Button>
        }
      />

      {tarifas.length === 0 ? (
        <MensajeVacio mensaje="Este detalle no tiene tarifas registradas." />
      ) : (
        <TableContainer
          component={Paper}
          variant="outlined"
          sx={{ borderRadius: 2 }}
        >
          <Table size="small">
            <TableHead>
              <TableRow
                sx={{
                  "& th": {
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    textTransform: "uppercase",
                    letterSpacing: 0.3,
                    color: "text.secondary",
                    bgcolor: "action.hover",
                    py: 1,
                  },
                }}
              >
                <TableCell>Vigente desde</TableCell>
                <TableCell>Vigente hasta</TableCell>
                <TableCell align="right">Monto</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tarifas.map((t, i) => {
                const activo = esActivo(t.estado);
                const cambiando = cambiandoEstadoId === t.id;

                return (
                  <TableRow
                    key={`${t.vigente_desde}-${i}`}
                    sx={{
                      "&:hover": { bgcolor: "action.hover" },
                      "&:last-child td": { borderBottom: 0 },
                    }}
                  >
                    <TableCell sx={{ fontSize: "0.8rem" }}>
                      {t.vigente_desde}
                    </TableCell>
                    <TableCell sx={{ fontSize: "0.8rem" }}>
                      {t.vigente_hasta || "Indefinido"}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ fontWeight: 600, fontSize: "0.8rem" }}
                    >
                      Bs. {t.monto}
                    </TableCell>
                    <TableCell>
                      <EstadoChip estado={t.estado} />
                    </TableCell>
                    <TableCell align="right">
                      {activo && (
                        <Tooltip title="Editar tarifa">
                          <span>
                            <IconButton
                              size="small"
                              onClick={() => abrirEditar(t)}
                              disabled={cambiando}
                              sx={{ color: "text.secondary" }}
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      )}

                      <Tooltip
                        title={activo ? "Desactivar tarifa" : "Activar tarifa"}
                      >
                        <span>
                          <IconButton
                            size="small"
                            onClick={() => alternarEstado(t.id)}
                            disabled={cambiando}
                            color={activo ? "error" : "success"}
                          >
                            {cambiando ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : activo ? (
                              <BlockOutlined fontSize="small" />
                            ) : (
                              <CheckCircleOutlined fontSize="small" />
                            )}
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <DialogoGestionarArancelTarifa
        key={tarifaSeleccionada?.id ?? "nueva-tarifa"}
        abierto={dialogoAbierto}
        tarifa={tarifaSeleccionada}
        arancelDetalleId={arancelDetalleId}
        onCerrar={cerrarDialogo}
        onGuardado={onGuardado}
      />
    </Box>
  );
}
