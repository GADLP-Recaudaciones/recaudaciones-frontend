"use client";

import { useCallback, useMemo, useState } from "react";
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
import { DialogoFormularioArancel } from "../../comun/components/DialogoFormularioArancel";
import type {
  CampoFormulario,
  OpcionSelect,
  ValoresFormulario,
} from "../../comun/components/tipos";

import { arancelRequisitoCrearSchema } from "../../requisitos/schemas/arancel-requisito.schema";
import { crearArancelRequisitoAction } from "../../requisitos/acciones";
import { listarRequisitosCatalogoAction } from "@/features/catalogos/requisitos/acciones";
import type { RequisitoCatalogo } from "@/features/catalogos/requisitos/tipos";

import type {
  ArancelGeneralCompletoResponse,
  ArancelGeneralDetalleResponse,
} from "../tipos";

interface Props {
  datos: ArancelGeneralCompletoResponse;
}

type Item = AcordeonRecursoItem & { detalle: ArancelGeneralDetalleResponse };

export function DetalleArancelGeneral({ datos }: Props) {
  const toast = useToast();
  const { puede } = useSession();

  const [detalleParaRequisito, setDetalleParaRequisito] =
    useState<ArancelGeneralDetalleResponse | null>(null);

  // Opciones dinámicas de requisitos
  const [opcionesRequisitos, setOpcionesRequisitos] = useState<OpcionSelect[]>(
    [],
  );
  const [cargandoRequisitos, setCargandoRequisitos] = useState(false);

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

        // IDs ya asociados al detalle activo (si hay uno seleccionado)
        const yaAsociados = new Set(
          detalleParaRequisito?.requisitos.map((r) => r.requisito_id) ?? [],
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
    [toast, detalleParaRequisito],
  );

  // ---- Items del acordeón ----
  const items: Item[] = useMemo(
    () =>
      datos.detalles.map((d) => ({
        id: d.id,
        titulo: `Arancel ${d.nro_arancel} — ${d.grupo}`,
        subtitulo: d.descripcion || "Sin descripción",
        estado: d.estado,
        chipExtra: (
          <Chip
            label={`${d.requisitos.length} requisitos`}
            size="small"
            variant="outlined"
          />
        ),
        acciones: puede(PERMISOS.arancelRequisitoGestionar) ? (
          <Button
            component="span"
            role="button"
            size="small"
            startIcon={<AddIcon />}
            onClick={(e) => {
              e.stopPropagation();
              setDetalleParaRequisito(d);
              void cargarRequisitos("");
            }}
          >
            Requisito
          </Button>
        ) : null,
        detalle: d,
      })),
    [datos.detalles, puede, cargarRequisitos],
  );

  // ---- Formulario de requisitos (sin `orden`) ----
  const camposRequisito: CampoFormulario[] = useMemo(
    () => [
      {
        nombre: "requisito_id",
        etiqueta: "Requisito",
        tipo: "select",
        requerido: true,
        ancho: 12,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar requisito...",
      },
    ],
    [],
  );

  const valoresInicialesRequisito = useCallback(
    (): ValoresFormulario => ({
      arancel_detalle_id: detalleParaRequisito?.id ?? "",
      requisito_id: "",
      // 👈 sin `orden`
    }),
    [detalleParaRequisito],
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* ---------- Info general ---------- */}
      <Paper variant="outlined" sx={{ p: 3 }}>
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
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {datos.nombre}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Código: {datos.codigo}
            </Typography>
          </Box>
          <Chip
            label={datos.estado}
            size="small"
            variant="outlined"
            color={datos.estado === "ACTIVO" ? "success" : "default"}
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" },
            gap: 2,
          }}
        >
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Descripción
            </Typography>
            <Typography variant="body2">
              {datos.descripcion || "Sin descripción"}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Detalles
            </Typography>
            <Typography variant="body2">{datos.detalles.length}</Typography>
          </Box>
        </Box>
      </Paper>

      {/* ---------- Detalles en acordeón ---------- */}
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          Detalles del arancel
        </Typography>

        <AcordeonRecurso<Item>
          items={items}
          idInicial={items[0]?.id ?? null}
          vacio="No existen detalles registrados."
          renderContenido={(item) => (
            <DetalleContenido detalle={item.detalle} />
          )}
        />
      </Box>

      {/* ---------- Formulario de requisitos (reutilizado) ---------- */}
      <DialogoFormularioArancel
        abierto={detalleParaRequisito !== null}
        titulo="Agregar requisito"
        campos={camposRequisito}
        valoresIniciales={valoresInicialesRequisito()}
        guardando={false}
        error={null}
        esquema={arancelRequisitoCrearSchema}
        textoGuardar="Agregar"
        onCerrar={() => {
          setDetalleParaRequisito(null);
          setOpcionesRequisitos([]);
        }}
        opcionesDinamicas={{ requisito_id: opcionesRequisitos }}
        cargandoOpciones={{ requisito_id: cargandoRequisitos }}
        onBuscarOpciones={{ requisito_id: cargarRequisitos }}
        onGuardar={async (valores) => {
          const r = await crearArancelRequisitoAction(valores);
          if (r.ok) {
            toast.success(r.mensaje);
            setDetalleParaRequisito(null);
            setOpcionesRequisitos([]);
            // TODO: recargar datos del arancel (router.refresh() o refetch)
          } else {
            toast.error(r.mensaje);
          }
        }}
      />
    </Box>
  );
}

/* ---------- Contenido de un detalle (sin cambios) ---------- */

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
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Número de arancel
            </Typography>
            <Typography variant="body2">{detalle.nro_arancel}</Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Grupo
            </Typography>
            <Typography variant="body2">{detalle.grupo}</Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Monto variable
            </Typography>
            <Typography variant="body2">
              {detalle.monto_variable ? "Sí" : "No"}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Monto fijo
            </Typography>
            <Typography variant="body2">
              {detalle.monto ? `Bs. ${detalle.monto}` : "No definido"}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider />

      {/* Unidad ejecutora */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Unidad ejecutora
        </Typography>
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
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Nombre
            </Typography>
            <Typography variant="body2">
              {detalle.unidad_ejecutora.nombre}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Código
            </Typography>
            <Typography variant="body2">
              {detalle.unidad_ejecutora.codigo}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Tipo de arancel
            </Typography>
            <Typography variant="body2">
              {detalle.unidad_ejecutora.tipo_arancel.nombre}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Código tipo arancel
            </Typography>
            <Typography variant="body2">
              {detalle.unidad_ejecutora.tipo_arancel.codigo}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Tipo
            </Typography>
            <Typography variant="body2">
              {detalle.unidad_ejecutora.tipo_arancel.tipo}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              Grupo tributario
            </Typography>
            <Typography variant="body2">
              {detalle.unidad_ejecutora.tipo_arancel.grupo}
            </Typography>
          </Box>
        </Box>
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
                    <Chip
                      label={r.estado}
                      size="small"
                      variant="outlined"
                      color={r.estado === "ACTIVO" ? "success" : "default"}
                    />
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
                      <Chip
                        label={t.estado}
                        size="small"
                        variant="outlined"
                        color={t.estado === "ACTIVO" ? "success" : "default"}
                      />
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
