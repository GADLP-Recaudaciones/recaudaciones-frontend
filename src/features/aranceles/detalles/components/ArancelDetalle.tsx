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

import type { ArancelDetalleIdResponse } from "../tipos";

interface Props {
  datos: ArancelDetalleIdResponse;
}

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
      color={estado === "ACTIVO" ? "success" : "default"}
      variant="outlined"
      sx={{ fontWeight: 600, borderRadius: 2 }}
    />
  );
}

function SeccionEncabezado({
  titulo,
  subtitulo,
  contador,
  accion,
}: {
  titulo: string;
  subtitulo?: string;
  contador?: number;
  accion?: React.ReactNode;
}) {
  return (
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
          {titulo}
        </Typography>
        {subtitulo && (
          <Typography variant="body2" color="text.secondary">
            {subtitulo}
          </Typography>
        )}
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {typeof contador === "number" && (
          <Chip
            label={`${contador} ${contador === 1 ? "registro" : "registros"}`}
            color="primary"
            variant="outlined"
            size="small"
          />
        )}
        {accion}
      </Box>
    </Box>
  );
}

function EstadoVacio({ mensaje }: { mensaje: string }) {
  return (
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
      <Typography color="text.secondary">{mensaje}</Typography>
    </Paper>
  );
}

export function DetalleArancel({ datos }: Props) {
  const toast = useToast();
  const { puede } = useSession();
  const router = useRouter();

  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [opcionesRequisitos, setOpcionesRequisitos] = useState<OpcionSelect[]>(
    [],
  );
  const [cargandoRequisitos, setCargandoRequisitos] = useState(false);

  const requisitos = useMemo(
    () => [...(datos.requisitos ?? [])].sort((a, b) => a.orden - b.orden),
    [datos.requisitos],
  );

  const tarifas = useMemo(
    () =>
      [...(datos.tarifas ?? [])].sort(
        (a, b) =>
          new Date(b.vigente_desde).getTime() -
          new Date(a.vigente_desde).getTime(),
      ),
    [datos.tarifas],
  );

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

        const yaAsociados = new Set(requisitos.map((r) => r.requisito_id));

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
    [toast, requisitos],
  );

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
      arancel_detalle_id: datos.id,
      requisito_id: "",
    }),
    [datos.id],
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* INFORMACION GENERAL */}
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
              Administracion de aranceles
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Arancel {datos.nro_arancel}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {datos.grupo}
            </Typography>
          </Box>
          <EstadoChip estado={datos.estado} />
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
            gap: 3,
          }}
        >
          <Campo etiqueta="Descripcion" valor={datos.descripcion} />
          <Campo etiqueta="Numero de arancel" valor={datos.nro_arancel} />
          <Campo etiqueta="Grupo" valor={datos.grupo} />
          <Campo
            etiqueta="Monto variable"
            valor={datos.monto_variable ? "Si" : "No"}
          />
          <Campo
            etiqueta="Monto"
            valor={datos.monto !== null ? `Bs. ${datos.monto}` : "No definido"}
          />
        </Box>
      </Paper>

      {/* TARIFAS (seccion pequena arriba) */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <SeccionEncabezado titulo="Tarifas" contador={tarifas.length} />

        {tarifas.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Sin tarifas registradas.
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
                {tarifas.map((t) => (
                  <TableRow key={t.id} hover>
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

      {/* REQUISITOS */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <SeccionEncabezado
          titulo="Requisitos del arancel"
          subtitulo="Documentacion necesaria para este tramite"
          contador={requisitos.length}
          accion={
            puede(PERMISOS.arancelRequisitoGestionar) &&
            datos.grupo !== "VALORES" ? (
              <Button
                size="small"
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setDialogoAbierto(true);
                  void cargarRequisitos("");
                }}
              >
                Agregar requisito
              </Button>
            ) : null
          }
        />

        {requisitos.length === 0 ? (
          <EstadoVacio mensaje="Este arancel no tiene requisitos registrados." />
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ width: 80 }}>
                    Orden
                  </TableCell>
                  <TableCell>Codigo</TableCell>
                  <TableCell>Descripcion del requisito</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {requisitos.map((requisito) => (
                  <TableRow key={requisito.requisito_id} hover>
                    <TableCell align="center">
                      <Chip
                        label={requisito.orden}
                        size="small"
                        color="primary"
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {requisito.codigo}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {requisito.descripcion}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* FORMULARIO PARA AGREGAR REQUISITO */}
      <DialogoFormularioArancel
        abierto={dialogoAbierto}
        titulo="Agregar requisito"
        campos={camposRequisito}
        valoresIniciales={valoresInicialesRequisito()}
        guardando={false}
        error={null}
        esquema={arancelRequisitoCrearSchema}
        textoGuardar="Agregar"
        onCerrar={() => {
          setDialogoAbierto(false);
          setOpcionesRequisitos([]);
        }}
        opcionesDinamicas={{ requisito_id: opcionesRequisitos }}
        cargandoOpciones={{ requisito_id: cargandoRequisitos }}
        onBuscarOpciones={{ requisito_id: cargarRequisitos }}
        onGuardar={async (valores) => {
          const r = await crearArancelRequisitoAction(valores);
          if (r.ok) {
            toast.success(r.mensaje);
            setDialogoAbierto(false);
            setOpcionesRequisitos([]);
            router.refresh();
          } else {
            toast.error(r.mensaje);
          }
        }}
      />
    </Box>
  );
}
