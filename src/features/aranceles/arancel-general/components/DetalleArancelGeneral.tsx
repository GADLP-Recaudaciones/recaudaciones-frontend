"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";

import { useToast } from "@/common/components/ToastProvider";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { PERMISOS } from "@/features/seguridad/comun/constantes";

import {
  AcordeonRecurso,
  AcordeonRecursoItem,
} from "../../comun/components/AcordeonRecursoArancel";
import type { OpcionSelect } from "../../comun/components/tipos";

import { crearArancelRequisitoEnBloqueAction } from "../../requisitos/acciones";
import type { ArancelRequisitoBulkDto } from "../../requisitos/tipos";
import { listarRequisitosCatalogoAction } from "@/features/catalogos/requisitos/acciones";
import type { RequisitoCatalogo } from "@/features/catalogos/requisitos/tipos";

import type {
  ArancelGeneralCompletoResponse,
  ArancelGeneralDetalleResponse,
} from "../tipos";
import { DialogoNuevoDetalleArancel } from "./DialogoNuevoDetalleArancel";
import { DialogoAgregarRequisitosBloque } from "./DialogoAgregarRequisitosBloque";
import { GrupoArancelDetalle } from "../../detalles/tipos";
import { DetalleContenido } from "./DetalleContenido";
import {
  cambiarEstadoArancelDetalleAction,
  previewNroArancelDetalleAction,
} from "../../detalles/acciones";
import { DialogoConfigurarCalculo } from "../../arancel-calculo/components/DialogoConfigurarCalculo";

interface Props {
  datos: ArancelGeneralCompletoResponse;
}

type Item = AcordeonRecursoItem & { detalle: ArancelGeneralDetalleResponse };

/* ---------- Helpers locales de presentación ---------- */

function Campo({
  etiqueta,
  valor,
}: {
  etiqueta: string;
  valor: React.ReactNode;
}) {
  return (
    <Box>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontWeight: 600 }}
      >
        {etiqueta}
      </Typography>
      <Typography variant="body2">{valor || "—"}</Typography>
    </Box>
  );
}

function EstadoChip({ estado }: { estado: string }) {
  return (
    <Chip
      label={estado}
      size="small"
      variant="outlined"
      color={estado === "ACTIVO" ? "success" : "default"}
    />
  );
}

/* ---------- Componente principal ---------- */

export function DetalleArancelGeneral({ datos }: Props) {
  const toast = useToast();
  const router = useRouter();
  const { puede } = useSession();

  // ---- Búsqueda ----
  const [busqueda, setBusqueda] = useState("");

  // ---- Detalle seleccionado para agregar requisitos (bulk) ----
  const [detalleParaRequisitos, setDetalleParaRequisitos] =
    useState<ArancelGeneralDetalleResponse | null>(null);
  const [bloqueRequisitosAbierto, setBloqueRequisitosAbierto] = useState(false);
  const [guardandoBloque, setGuardandoBloque] = useState(false);

  // Opciones dinámicas de requisitos
  const [opcionesRequisitos, setOpcionesRequisitos] = useState<OpcionSelect[]>(
    [],
  );
  const [cargandoRequisitos, setCargandoRequisitos] = useState(false);

  // Diálogo "Nuevo detalle"
  const [dialogoDetalleAbierto, setDialogoDetalleAbierto] = useState(false);
  const [nroArancelPreview, setNroArancelPreview] = useState("");
  const [cargandoPreview, setCargandoPreview] = useState(false);

  // Diálogo "Cambiar estado del detalle"
  const [detalleACambiarEstado, setDetalleACambiarEstado] =
    useState<ArancelGeneralDetalleResponse | null>(null);
  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  // ---- Carga de requisitos (al abrir el bloque) ----
  const cargarRequisitos = useCallback(
    async (search = "") => {
      setCargandoRequisitos(true);
      try {
        const resultado = await listarRequisitosCatalogoAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        const yaAsociados = new Set(
          detalleParaRequisitos?.requisitos.map((r) => r.requisito_id) ?? [],
        );

        setOpcionesRequisitos(
          resultado.pagina.items
            .filter((r: RequisitoCatalogo) => !yaAsociados.has(r.id))
            .map((r: RequisitoCatalogo) => ({
              valor: r.id,
              etiqueta: r.descripcion,
            })),
        );
      } catch {
        toast.error("No fue posible cargar los requisitos.");
      } finally {
        setCargandoRequisitos(false);
      }
    },
    [toast, detalleParaRequisitos],
  );

  // ---- Abrir "Nuevo detalle" con preview del nro_arancel ----
  const abrirNuevoDetalle = useCallback(async () => {
    setCargandoPreview(true);
    try {
      const resultado = await previewNroArancelDetalleAction(datos.id);
      if (resultado.ok && resultado.datos) {
        setNroArancelPreview(resultado.datos.nro_arancel);
      } else {
        setNroArancelPreview("");
      }
    } catch {
      setNroArancelPreview("");
    } finally {
      setCargandoPreview(false);
      setDialogoDetalleAbierto(true);
    }
  }, [datos.id]);

  // ---- Items del acordeón ----
  const items: Item[] = useMemo(
    () =>
      datos.detalles.map((d) => {
        const esGrupoRequisitos = d.grupo === GrupoArancelDetalle.REQUISITOS;
        const puedeGestionar = puede(PERMISOS.arancelRequisitoGestionar);
        const puedeGestionarDetalle = puede(PERMISOS.arancelDetalleGestionar);
        const esActivo = d.estado === "ACTIVO";

        return {
          id: d.id,
          titulo: `ARANCEL ${d.nro_arancel} — ${d.descripcion}`,
          estado: d.estado,
          chipExtra: (
            <Chip
              label={`${d.requisitos.length} requisitos`}
              size="small"
              variant="outlined"
            />
          ),
          acciones: (
            <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
              {/* 👇 Botón de configurar cálculo SOLO para grupo REQUISITOS activos */}
              {esGrupoRequisitos && esActivo && (
                <DialogoConfigurarCalculo
                  key={`configurar-${d.id}`}
                  arancelDetalleId={d.id}
                />
              )}

              {puedeGestionar && esGrupoRequisitos && (
                <Button
                  component="span"
                  role="button"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={(e) => {
                    e.stopPropagation();
                    setDetalleParaRequisitos(d);
                    setBloqueRequisitosAbierto(true);
                    void cargarRequisitos("");
                  }}
                >
                  Requisitos
                </Button>
              )}

              {puedeGestionarDetalle && (
                <Tooltip
                  title={esActivo ? "Inactivar detalle" : "Activar detalle"}
                >
                  <IconButton
                    size="small"
                    color={esActivo ? "error" : "success"}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetalleACambiarEstado(d);
                    }}
                  >
                    {esActivo ? (
                      <BlockOutlined fontSize="small" />
                    ) : (
                      <CheckCircleOutlineOutlined fontSize="small" />
                    )}
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          ),
          detalle: d,
        };
      }),
    [datos.detalles, puede, cargarRequisitos],
  );

  // ---- Filtrado por búsqueda ----
  const itemsFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return items;

    return items.filter((item) => {
      const d = item.detalle;
      const texto = [
        d.nro_arancel,
        d.descripcion ?? "",
        d.grupo,
        d.codigo_anterior ?? "",
        ...d.requisitos.map(
          (r) => `${r.orden} ${r.nombre} ${r.descripcion ?? ""}`,
        ),
      ]
        .join(" ")
        .toLowerCase();

      return texto.includes(q);
    });
  }, [items, busqueda]);

  // ---- Submit del bloque de requisitos ----
  const guardarRequisitosBloque = async (payload: ArancelRequisitoBulkDto) => {
    if (detalleParaRequisitos?.grupo !== GrupoArancelDetalle.REQUISITOS) {
      toast.error(
        "Solo puedes asociar requisitos a detalles del grupo REQUISITOS.",
      );
      return;
    }

    setGuardandoBloque(true);
    try {
      const resultado = await crearArancelRequisitoEnBloqueAction(payload);

      if (resultado.ok) {
        toast.success(resultado.mensaje);
        setBloqueRequisitosAbierto(false);
        setDetalleParaRequisitos(null);
        setOpcionesRequisitos([]);
        router.refresh();
      } else {
        toast.error(resultado.mensaje);

        if (resultado.errores && Object.keys(resultado.errores).length > 0) {
          Object.values(resultado.errores).forEach((mensaje) =>
            toast.error(mensaje),
          );
        }
      }
    } catch {
      toast.error("No fue posible asociar los requisitos.");
    } finally {
      setGuardandoBloque(false);
    }
  };

  // ---- Cambiar estado del detalle ----
  const confirmarCambiarEstado = async () => {
    if (!detalleACambiarEstado || cambiandoEstado) return;

    setCambiandoEstado(true);
    try {
      const resultado = await cambiarEstadoArancelDetalleAction(
        detalleACambiarEstado.id,
      );

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje);
      setDetalleACambiarEstado(null);
      router.refresh();
    } catch {
      toast.error("No fue posible cambiar el estado del detalle.");
    } finally {
      setCambiandoEstado(false);
    }
  };

  const hayBusqueda = busqueda.trim().length > 0;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* ---------- Info general ---------- */}
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {datos.nombre}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Código: {datos.codigo}
            </Typography>
          </Box>

          <EstadoChip estado={datos.estado} />
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
            },
            gap: 2.5,
          }}
        >
          <Campo
            etiqueta="Unidad ejecutora"
            valor={
              datos.unidad_ejecutora
                ? `${datos.unidad_ejecutora.codigo} - ${datos.unidad_ejecutora.nombre}`
                : "—"
            }
          />

          <Campo
            etiqueta="Tipo de arancel"
            valor={datos.unidad_ejecutora?.tipo_arancel?.nombre ?? "—"}
          />

          <Campo
            etiqueta="Código tipo de arancel"
            valor={datos.unidad_ejecutora?.tipo_arancel?.codigo ?? "—"}
          />

          <Campo
            etiqueta="Descripción"
            valor={datos.descripcion || "Sin descripción"}
          />

          <Campo
            etiqueta="Detalles registrados"
            valor={datos.detalles.length}
          />
        </Box>
      </Paper>

      {/* ---------- Detalles en acordeón ---------- */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Detalles del arancel
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Administra los detalles, valores y requisitos de este arancel.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              alignItems: "center",
              flexWrap: "wrap",
              width: { xs: "100%", sm: "auto" },
            }}
          >
            <TextField
              size="small"
              placeholder="Buscar detalle..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              sx={{ minWidth: { xs: "100%", sm: 280 } }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: busqueda ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setBusqueda("")}
                        edge="end"
                        aria-label="Limpiar búsqueda"
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                },
              }}
            />

            {puede(PERMISOS.arancelDetalleGestionar) &&
              datos.estado === "ACTIVO" && (
                <Button
                  variant="contained"
                  startIcon={
                    cargandoPreview ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <AddIcon />
                    )
                  }
                  disabled={cargandoPreview}
                  onClick={() => void abrirNuevoDetalle()}
                >
                  Nuevo detalle
                </Button>
              )}
          </Box>
        </Box>

        {hayBusqueda && (
          <Typography variant="caption" color="text.secondary">
            {itemsFiltrados.length} resultado
            {itemsFiltrados.length === 1 ? "" : "s"} para “{busqueda.trim()}”
          </Typography>
        )}

        <AcordeonRecurso<Item>
          key={hayBusqueda ? `busqueda-${busqueda.trim()}` : "sin-busqueda"}
          items={itemsFiltrados}
          idInicial={
            hayBusqueda
              ? (itemsFiltrados[0]?.id ?? null)
              : (items[0]?.id ?? null)
          }
          vacio={
            hayBusqueda
              ? "No se encontraron detalles que coincidan con la búsqueda."
              : "No existen detalles registrados."
          }
          renderContenido={(item) => (
            <DetalleContenido detalle={item.detalle} />
          )}
        />
      </Box>

      {/* ---------- Diálogo "Nuevo detalle" ---------- */}
      <DialogoNuevoDetalleArancel
        abierto={dialogoDetalleAbierto}
        arancelGeneralId={datos.id}
        nroArancelPreview={nroArancelPreview}
        onCerrar={() => {
          setDialogoDetalleAbierto(false);
          setNroArancelPreview("");
        }}
      />

      {/* ---------- Diálogo "Agregar requisitos en bloque" ---------- */}
      <DialogoAgregarRequisitosBloque
        abierto={bloqueRequisitosAbierto}
        arancelDetalleId={detalleParaRequisitos?.id ?? ""}
        requisitosCatalogo={opcionesRequisitos}
        cargandoRequisitos={cargandoRequisitos}
        onBuscarRequisitos={cargarRequisitos}
        guardando={guardandoBloque}
        onGuardar={guardarRequisitosBloque}
        onCerrar={() => {
          setBloqueRequisitosAbierto(false);
          setDetalleParaRequisitos(null);
          setOpcionesRequisitos([]);
        }}
      />

      {/* ---------- Diálogo "Cambiar estado del detalle" ---------- */}
      <Dialog
        open={detalleACambiarEstado !== null}
        onClose={
          cambiandoEstado ? undefined : () => setDetalleACambiarEstado(null)
        }
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {detalleACambiarEstado?.estado === "ACTIVO"
            ? "Inactivar detalle"
            : "Activar detalle"}
        </DialogTitle>

        <DialogContent>
          <DialogContentText>
            ¿Deseas{" "}
            {detalleACambiarEstado?.estado === "ACTIVO"
              ? "inactivar"
              : "activar"}{" "}
            el detalle{" "}
            <strong>
              {detalleACambiarEstado?.nro_arancel} —{" "}
              {detalleACambiarEstado?.descripcion}
            </strong>
            ?
          </DialogContentText>
        </DialogContent>

        <DialogActions>
          <Button
            color="inherit"
            disabled={cambiandoEstado}
            onClick={() => setDetalleACambiarEstado(null)}
          >
            Cancelar
          </Button>

          <Button
            color={
              detalleACambiarEstado?.estado === "ACTIVO" ? "error" : "success"
            }
            variant="contained"
            disabled={cambiandoEstado}
            onClick={() => void confirmarCambiarEstado()}
            startIcon={
              cambiandoEstado ? <CircularProgress size={16} /> : undefined
            }
          >
            {detalleACambiarEstado?.estado === "ACTIVO"
              ? "Inactivar"
              : "Activar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
