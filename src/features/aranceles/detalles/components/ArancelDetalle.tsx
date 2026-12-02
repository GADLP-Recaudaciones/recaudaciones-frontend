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

import type { OpcionSelect } from "../../comun/components/tipos";

import { crearArancelRequisitoEnBloqueAction } from "../../requisitos/acciones";
import type { ArancelRequisitoBulkDto } from "../../requisitos/tipos";
import { listarRequisitosCatalogoAction } from "@/features/catalogos/requisitos/acciones";
import type { RequisitoCatalogo } from "@/features/catalogos/requisitos/tipos";

import { GrupoArancelDetalle } from "../tipos";
import { DialogoAgregarRequisitosBloque } from "../../arancel-general/components/DialogoAgregarRequisitosBloque";
import { DialogoGestionarHijosArancel } from "./DialogoGestionarHijosArancel";
import { SeccionTarifas } from "../../arancel-tarifa/components/SeccionTarifas";
import { SeccionRelaciones } from "../../arancel-general/components/SeccionRelaciones";
import { ArancelDetalleRelacionesResponse } from "../arancel-detalle-relaciones.interface";

interface Props {
  datos: ArancelDetalleRelacionesResponse;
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
  const [dialogoHijosAbierto, setDialogoHijosAbierto] = useState(false);
  const [bloqueRequisitosAbierto, setBloqueRequisitosAbierto] = useState(false);
  const [guardandoBloque, setGuardandoBloque] = useState(false);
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
      [...(datos.tarifas ?? [])]
        .sort(
          (a, b) =>
            new Date(b.vigente_desde).getTime() -
            new Date(a.vigente_desde).getTime(),
        )
        // Defensivo: si `monto` viniera como string, lo normalizamos a number.
        // Si tu tipo ya es number, puedes eliminar este `.map`.
        .map((t) => ({ ...t, monto: Number(t.monto) })),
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

  const guardarRequisitosBloque = async (payload: ArancelRequisitoBulkDto) => {
    setGuardandoBloque(true);
    try {
      const resultado = await crearArancelRequisitoEnBloqueAction(payload);

      if (resultado.ok) {
        toast.success(resultado.mensaje);
        setBloqueRequisitosAbierto(false);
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
          {datos.monto_variable && (
            <Campo
              etiqueta="Monto"
              valor={
                datos.monto !== null ? `Bs. ${datos.monto}` : "No definido"
              }
            />
          )}
        </Box>
      </Paper>

      {/* RELACIONES JERÁRQUICAS */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "repeat(2, minmax(0, 1fr))",
          },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        {/* Relaciones padre */}
        <SeccionRelaciones
          titulo="Aranceles padres"
          relaciones={datos.padres ?? []}
        />

        {/* Relaciones hijo */}
        <SeccionRelaciones
          titulo="Aranceles hijos"
          relaciones={datos.hijos ?? []}
          accion={
            puede(PERMISOS.arancelDetalleGestionar) ? (
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setDialogoHijosAbierto(true)}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  borderRadius: 2,
                }}
              >
                Gestionar hijos
              </Button>
            ) : null
          }
        />
      </Box>
      {/* TARIFAS */}
      <SeccionTarifas arancelDetalleId={datos.id} tarifas={tarifas} />

      {/* REQUISITOS */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <SeccionEncabezado
          titulo="Requisitos del arancel"
          subtitulo="Documentacion necesaria para este tramite"
          contador={requisitos.length}
          accion={
            puede(PERMISOS.arancelRequisitoGestionar) &&
            datos.grupo !== GrupoArancelDetalle.VALORES ? (
              <Button
                size="small"
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setBloqueRequisitosAbierto(true);
                  void cargarRequisitos("");
                }}
              >
                Agregar requisitos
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

      {/* DIALOGO BULK */}
      <DialogoAgregarRequisitosBloque
        abierto={bloqueRequisitosAbierto}
        arancelDetalleId={datos.id}
        requisitosCatalogo={opcionesRequisitos}
        cargandoRequisitos={cargandoRequisitos}
        onBuscarRequisitos={cargarRequisitos}
        guardando={guardandoBloque}
        onGuardar={guardarRequisitosBloque}
        onCerrar={() => {
          setBloqueRequisitosAbierto(false);
          setOpcionesRequisitos([]);
        }}
      />
      <DialogoGestionarHijosArancel
        abierto={dialogoHijosAbierto}
        padreId={datos.id}
        onCerrar={() => {
          setDialogoHijosAbierto(false);
          router.refresh();
        }}
      />
    </Box>
  );
}
