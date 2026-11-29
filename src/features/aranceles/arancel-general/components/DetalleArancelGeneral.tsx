"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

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

import { listarUnidadesEjecutorasAction } from "../../unidad-ejecutora/acciones";
import type { UnidadEjecutora } from "../../unidad-ejecutora/tipos";

import type {
  ArancelGeneralCompletoResponse,
  ArancelGeneralDetalleResponse,
} from "../tipos";
import { DialogoNuevoDetalleArancel } from "./DialogoNuevoDetalleArancel";
import { DialogoAgregarRequisitosBloque } from "./DialogoAgregarRequisitosBloque";
import { ArancelDetalle, GrupoArancelDetalle } from "../../detalles/tipos";
import { listarArancelesDetalleAction } from "../../detalles/acciones";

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

function GrillaCampos({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, minmax(0,1fr))",
          md: "repeat(3, minmax(0,1fr))",
        },
        gap: 2,
      }}
    >
      {children}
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
  const [opcionesUnidades, setOpcionesUnidades] = useState<OpcionSelect[]>([]);
  const [cargandoUnidades, setCargandoUnidades] = useState(false);

  const [opcionesPadres, setOpcionesPadres] = useState<OpcionSelect[]>([]);
  const [cargandoPadres, setCargandoPadres] = useState(false);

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

  const cargarPadres = useCallback(
    async (search = "") => {
      setCargandoPadres(true);

      try {
        const resultado = await listarArancelesDetalleAction({
          page: 1,
          limit: 100,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesPadres(
          resultado.pagina.items
            .filter(
              (detalle: ArancelDetalle) =>
                detalle.estado === "ACTIVO" &&
                detalle.arancel_general_id === datos.id,
            )
            .map((detalle: ArancelDetalle) => ({
              valor: detalle.id,
              etiqueta: `${detalle.nro_arancel} - ${detalle.descripcion}`,
            })),
        );
      } catch {
        toast.error("No fue posible cargar los aranceles padres.");
      } finally {
        setCargandoPadres(false);
      }
    },
    [toast, datos.id],
  );

  // ---- Carga de unidades ejecutoras (al hacer clic en "Nuevo detalle") ----
  const cargarUnidades = useCallback(
    async (search = "") => {
      setCargandoUnidades(true);
      try {
        const resultado = await listarUnidadesEjecutorasAction({
          page: 1,
          limit: 100,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesUnidades(
          resultado.pagina.items
            .filter((u: UnidadEjecutora) => u.estado === "ACTIVO")
            .map((u: UnidadEjecutora) => ({
              valor: u.id,
              etiqueta: `${u.codigo} - ${u.nombre}`,
            })),
        );
      } catch {
        toast.error("No fue posible cargar las unidades ejecutoras.");
      } finally {
        setCargandoUnidades(false);
      }
    },
    [toast],
  );

  // ---- Items del acordeón ----
  const items: Item[] = useMemo(
    () =>
      datos.detalles.map((d) => {
        const esGrupoRequisitos = d.grupo === GrupoArancelDetalle.REQUISITOS;
        const puedeGestionar = puede(PERMISOS.arancelRequisitoGestionar);

        return {
          id: d.id,
          titulo: `ARANCEL ${d.nro_arancel} — ${d.grupo}`,
          subtitulo: d.descripcion || "Sin descripción",
          estado: d.estado,
          chipExtra: (
            <Chip
              label={`${d.requisitos.length} requisitos`}
              size="small"
              variant="outlined"
            />
          ),
          acciones:
            puedeGestionar && esGrupoRequisitos ? (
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
            ) : null,
          detalle: d,
        };
      }),
    [datos.detalles, puede, cargarRequisitos],
  );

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
            gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" },
            gap: 2,
          }}
        >
          <Campo
            etiqueta="Descripción"
            valor={datos.descripcion || "Sin descripción"}
          />
          <Campo etiqueta="Detalles" valor={datos.detalles.length} />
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

          {puede(PERMISOS.arancelDetalleGestionar) &&
            datos.estado === "ACTIVO" && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setDialogoDetalleAbierto(true);
                  void cargarUnidades("");
                  void cargarPadres("");
                }}
              >
                Nuevo detalle
              </Button>
            )}
        </Box>

        <AcordeonRecurso<Item>
          items={items}
          idInicial={items[0]?.id ?? null}
          vacio="No existen detalles registrados."
          renderContenido={(item) => (
            <DetalleContenido detalle={item.detalle} />
          )}
        />
      </Box>

      {/* ---------- Diálogo "Nuevo detalle" ---------- */}
      <DialogoNuevoDetalleArancel
        abierto={dialogoDetalleAbierto}
        arancelGeneralId={datos.id}
        opcionesUnidades={opcionesUnidades}
        cargandoUnidades={cargandoUnidades}
        onBuscarUnidades={cargarUnidades}
        opcionesPadres={opcionesPadres}
        cargandoPadres={cargandoPadres}
        onBuscarPadres={cargarPadres}
        onCerrar={() => {
          setDialogoDetalleAbierto(false);
          setOpcionesUnidades([]);
          setOpcionesPadres([]);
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
    </Box>
  );
}

/* ---------- Contenido de un detalle (reducido) ---------- */

function DetalleContenido({
  detalle,
}: {
  detalle: ArancelGeneralDetalleResponse;
}) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* Información del detalle */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Información del detalle
        </Typography>
        <GrillaCampos>
          <Campo etiqueta="Número de arancel" valor={detalle.nro_arancel} />
          <Campo etiqueta="Grupo" valor={detalle.grupo} />
          <Campo
            etiqueta="Monto variable"
            valor={detalle.monto_variable ? "Sí" : "No"}
          />
          <Campo
            etiqueta="Monto fijo"
            valor={detalle.monto ? `Bs. ${detalle.monto}` : "No definido"}
          />
        </GrillaCampos>
      </Box>

      <Divider />

      {/* Unidad ejecutora */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Unidad ejecutora
        </Typography>
        <GrillaCampos>
          <Campo etiqueta="Nombre" valor={detalle.unidad_ejecutora.nombre} />
          <Campo etiqueta="Código" valor={detalle.unidad_ejecutora.codigo} />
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
        </GrillaCampos>
      </Box>

      <Divider />

      {/* Requisitos */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Requisitos ({detalle.requisitos.length})
        </Typography>
        {detalle.requisitos.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Sin requisitos registrados.
          </Typography>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {[...detalle.requisitos]
              .sort((a, b) => a.orden - b.orden)
              .map((r) => (
                <Paper key={r.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {r.orden}. {r.nombre}
                      </Typography>
                      {r.descripcion && (
                        <Typography variant="caption" color="text.secondary">
                          {r.descripcion}
                        </Typography>
                      )}
                    </Box>
                    <EstadoChip estado={r.estado} />
                  </Box>
                </Paper>
              ))}
          </Box>
        )}
      </Box>

      <Divider />

      {/* Tarifas */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Tarifas ({detalle.tarifas.length})
        </Typography>
        {detalle.tarifas.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Este detalle no tiene tarifas registradas.
          </Typography>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Vigente desde</TableCell>
                  <TableCell>Vigente hasta</TableCell>
                  <TableCell align="right">Monto</TableCell>
                  <TableCell>Estado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {detalle.tarifas.map((t, i) => (
                  <TableRow key={`${t.vigente_desde}-${i}`}>
                    <TableCell>{t.vigente_desde}</TableCell>
                    <TableCell>{t.vigente_hasta || "Indefinido"}</TableCell>
                    <TableCell align="right">Bs. {t.monto}</TableCell>
                    <TableCell>
                      <EstadoChip estado={t.estado} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </Box>
  );
}
