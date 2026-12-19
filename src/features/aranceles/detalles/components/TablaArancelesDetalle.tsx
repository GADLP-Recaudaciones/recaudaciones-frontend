"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";

import { CampoFormulario, OpcionSelect } from "../../comun/components/tipos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { useToast } from "@/common/components/ToastProvider";

import { GrupoArancelDetalle, type ArancelDetalle } from "../tipos";
import type { ArancelGeneral } from "../../arancel-general/tipos";
import { useRouter } from "next/navigation";
import { arancelDetalleSchema } from "../schemas/arancel-detalle.schema";
import { DialogoConfigurarCalculo } from "../../arancel-calculo/components/DialogoConfigurarCalculo";
import {
  actualizarArancelDetalleAction,
  cambiarEstadoArancelDetalleAction,
  crearArancelDetalleAction,
  listarArancelesDetalleAction,
  previewNroArancelDetalleAction,
} from "../acciones";

import { listarArancelesGeneralesAction } from "../../arancel-general/acciones";
import { IconButton, MenuItem, TextField, Tooltip } from "@mui/material";
import { TablaRecursoArancel } from "../../comun/components/TablaRecursoArancel";
import { AccountTree } from "@mui/icons-material";
import { DialogoGestionarHijosArancel } from "./DialogoGestionarHijosArancel";

export function TablaArancelesDetalle() {
  const toast = useToast();
  const router = useRouter();

  const [opcionesAranceles, setOpcionesAranceles] = useState<OpcionSelect[]>(
    [],
  );
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const [cargandoAranceles, setCargandoAranceles] = useState(false);
  const [opcionesPadres, setOpcionesPadres] = useState<OpcionSelect[]>([]);
  const [cargandoPadres, setCargandoPadres] = useState(false);
  const [filaRelaciones, setFilaRelaciones] = useState<ArancelDetalle | null>(
    null,
  );
  const gruposArancel = useMemo<OpcionSelect[]>(
    () => [
      {
        valor: GrupoArancelDetalle.VALORES,
        etiqueta: "Valores",
      },
      {
        valor: GrupoArancelDetalle.REQUISITOS,
        etiqueta: "Requisitos",
      },
    ],
    [],
  );

  /**
   * Campos del formulario.
   * - `nro_arancel` es solo lectura y se calcula con `previewAsync`
   *   al cambiar el arancel general.
   * - `codigo_anterior` es opcional y solo se envía en creación.
   */
  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "arancel_general_id",
        etiqueta: "Arancel general",
        tipo: "select",
        requerido: true,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar arancel general...",
      },
      {
        nombre: "nro_arancel",
        etiqueta: "N° arancel",
        soloLectura: true,
        ayuda: "Se genera automáticamente al guardar.",
        previewAsync: {
          campoOrigen: "arancel_general_id",
          calcular: async (arancelGeneralId: string): Promise<string> => {
            const resultado =
              await previewNroArancelDetalleAction(arancelGeneralId);
            if (!resultado.ok || !resultado.datos) return "";
            return resultado.datos.nro_arancel;
          },
        },
      },
      {
        nombre: "grupo",
        etiqueta: "Grupo",
        tipo: "select",
        opciones: gruposArancel,
        requerido: true,
      },
      {
        nombre: "descripcion",
        etiqueta: "Descripción",
        tipo: "multiline",
        requerido: true,
        maxLength: 250,
      },
      {
        nombre: "codigo_anterior",
        etiqueta: "Código anterior",
        maxLength: 50,
        ayuda: "Opcional. Solo se registra al crear el detalle.",
        soloLecturaEnEdicion: true,
      },
    ],
    [gruposArancel],
  );

  /**
   * Carga aranceles detalle activos para seleccionar como padre.
   */
  const cargarPadres = useCallback(
    async (search = "") => {
      setCargandoPadres(true);

      try {
        const resultado = await listarArancelesDetalleAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesPadres(
          resultado.pagina.items.map((detalle: ArancelDetalle) => ({
            valor: detalle.id,
            etiqueta: `${detalle.nro_arancel} - ${detalle.descripcion}`,
          })),
        );
      } catch {
        toast.error("No fue posible cargar los aranceles padre.");
      } finally {
        setCargandoPadres(false);
      }
    },
    [toast],
  );

  /**
   * Carga aranceles generales activos.
   * 👇 Etiqueta del SELECT: código - nombre - descripción
   */
  const cargarAranceles = useCallback(
    async (search = "") => {
      setCargandoAranceles(true);

      try {
        const resultado = await listarArancelesGeneralesAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesAranceles(
          resultado.pagina.items.map((arancel: ArancelGeneral) => {
            const partes = [
              arancel.codigo,
              arancel.nombre,
              arancel.descripcion,
            ].filter(Boolean);

            return {
              valor: arancel.id,
              etiqueta: partes.join(" - "),
            };
          }),
        );
      } catch {
        toast.error("No fue posible cargar los aranceles generales.");
      } finally {
        setCargandoAranceles(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    const ejecutarCargaInicial = async () => {
      await Promise.all([cargarAranceles(), cargarPadres()]);
    };

    void ejecutarCargaInicial();
  }, [cargarAranceles, cargarPadres]);

  const cerrarRelaciones = useCallback(() => {
    setFilaRelaciones(null);
  }, []);

  const columnas = useMemo<GridColDef<ArancelDetalle>[]>(
    () => [
      {
        field: "nro_arancel",
        headerName: "N° arancel",
        minWidth: 130,
        flex: 0.5,
      },
      {
        field: "descripcion",
        headerName: "Descripción",
        minWidth: 260,
        flex: 1.4,
      },
      {
        field: "codigo_anterior",
        headerName: "Código anterior",
        minWidth: 130,
        flex: 0.6,
        sortable: false,
        valueGetter: (_valor, fila) => fila.codigo_anterior || "—",
      },
      {
        field: "arancel_general",
        headerName: "Arancel general",
        minWidth: 220,
        flex: 1,
        sortable: false,
        valueGetter: (_valor, fila) => fila.arancel_general ?? "—",
      },
      {
        field: "grupo",
        headerName: "Grupo",
        minWidth: 130,
        flex: 0.6,
        sortable: false,
        valueGetter: (_valor, fila) =>
          fila.grupo === GrupoArancelDetalle.REQUISITOS
            ? "REQUISITOS"
            : "VALORES",
      },
      {
        field: "estado",
        headerName: "Estado",
        minWidth: 110,
        flex: 0.5,
        sortable: false,
        renderCell: (parametros) => (
          <EtiquetaEstado estado={parametros.row.estado} />
        ),
      },
      {
        field: "_user_created",
        headerName: "Creado por",
        minWidth: 150,
        flex: 0.7,
        sortable: false,
        valueFormatter: (value) => value || "—",
      },
      {
        field: "_created_at",
        headerName: "Fecha de creación",
        minWidth: 180,
        flex: 0.8,
        sortable: false,
        valueFormatter: (value) =>
          value ? new Date(value).toLocaleString("es-BO") : "—",
      },
      {
        field: "_updated_at",
        headerName: "Última actualización",
        minWidth: 220,
        flex: 1,
        sortable: false,
        valueFormatter: (value) =>
          value ? new Date(value).toLocaleString("es-BO") : "—",
      },
    ],
    [],
  );

  return (
    <>
      <TablaRecursoArancel<ArancelDetalle>
        cargar={listarArancelesDetalleAction}
        esquema={arancelDetalleSchema}
        columnas={columnas}
        campos={campos}
        filtrosDinamicos={(_parametros, actualizarFiltro) => (
          <TextField
            select
            size="small"
            label="Estado"
            value={filtroEstado}
            onChange={(evento) => {
              const valor = evento.target.value;
              setFiltroEstado(valor);

              actualizarFiltro("status", valor === "TODOS" ? undefined : valor);
            }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="TODOS">Todos</MenuItem>
            <MenuItem value="ACTIVO">Activos</MenuItem>
            <MenuItem value="INACTIVO">Inactivos</MenuItem>
          </TextField>
        )}
        ocultarEditar={(fila) => fila.estado === "INACTIVO"}
        valoresIniciales={(fila) => ({
          arancel_general_id: fila?.arancel_general_id ?? "",
          nro_arancel: fila?.nro_arancel ?? "",
          codigo_anterior: fila?.codigo_anterior ?? "",
          descripcion: fila?.descripcion ?? "",
          grupo: fila?.grupo ?? GrupoArancelDetalle.VALORES,
        })}
        crear={crearArancelDetalleAction}
        actualizar={actualizarArancelDetalleAction}
        cambiarEstado={cambiarEstadoArancelDetalleAction}
        permisos={{
          crear: PERMISOS.arancelDetalleGestionar,
          editar: PERMISOS.arancelDetalleGestionar,
          estado: PERMISOS.arancelDetalleGestionar,
        }}
        etiquetaCrear="Nuevo detalle"
        etiquetaEntidad="detalle de arancel"
        searchPlaceholder="Buscar por número o descripción..."
        mostrarRefrescar
        opcionesDinamicas={{
          arancel_general_id: opcionesAranceles,
          padre_id: opcionesPadres,
        }}
        cargandoOpciones={{
          arancel_general_id: cargandoAranceles,
          padre_id: cargandoPadres,
        }}
        onBuscarOpciones={{
          arancel_general_id: cargarAranceles,
          padre_id: cargarPadres,
        }}
        erroresServidorComoToast
        onVer={(fila) => {
          router.push(`${RUTAS.arancelDetalles}/${fila.id}`);
        }}
        accionesExtra={(fila) => {
          if (fila.estado !== "ACTIVO") {
            return [];
          }

          return [
            <DialogoConfigurarCalculo
              key={`configurar-${fila.id}`}
              arancelDetalleId={fila.id}
            />,

            <Tooltip
              key={`relaciones-${fila.id}`}
              title="Gestionar padres e hijos"
            >
              <IconButton
                color="primary"
                size="small"
                onClick={() => setFilaRelaciones(fila)}
              >
                <AccountTree fontSize="small" />
              </IconButton>
            </Tooltip>,
          ];
        }}
      />
      <DialogoGestionarHijosArancel
        key={filaRelaciones?.id ?? "sin-padre"}
        abierto={filaRelaciones !== null}
        padreId={filaRelaciones?.id ?? ""}
        onCerrar={cerrarRelaciones}
      />
    </>
  );
}
