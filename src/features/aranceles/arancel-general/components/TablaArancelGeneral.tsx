"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { useRouter } from "next/navigation";
import { MenuItem, TextField } from "@mui/material";

import type {
  CampoFormulario,
  OpcionSelect,
} from "@/features/shared/crud/tipos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { useToast } from "@/common/components/ToastProvider";

import type { ArancelGeneral } from "../tipos";
import type { UnidadEjecutora } from "../../unidad-ejecutora/tipos";

import { arancelGeneralSchema } from "../schemas/arancel-general.schema";

import {
  actualizarArancelGeneralAction,
  cambiarEstadoArancelGeneralAction,
  crearArancelGeneralAction,
  listarArancelesGeneralesAction,
  previewCodigoArancelGeneralAction,
} from "../acciones";

import { listarUnidadesEjecutorasAction } from "../../unidad-ejecutora/acciones";

import { TablaRecursoArancel } from "../../comun/components/TablaRecursoArancel";

export function TablaArancelGeneral() {
  const router = useRouter();
  const toast = useToast();

  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  // Opciones dinámicas de unidades ejecutoras.
  const [opcionesUnidades, setOpcionesUnidades] = useState<OpcionSelect[]>([]);
  const [cargandoUnidades, setCargandoUnidades] = useState(false);

  const cargarUnidades = useCallback(
    async (search = "") => {
      setCargandoUnidades(true);

      try {
        const resultado = await listarUnidadesEjecutorasAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesUnidades(
          resultado.pagina.items.map((unidad: UnidadEjecutora) => ({
            valor: unidad.id,
            etiqueta: `${unidad.codigo} - ${unidad.nombre}`,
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

  useEffect(() => {
    const ejecutarCargaInicial = async () => {
      await Promise.all([cargarUnidades()]);
    };

    void ejecutarCargaInicial();
  }, [cargarUnidades]);

  /**
   * Campos del formulario.
   * - `codigo` es solo lectura y se calcula con `previewAsync` al cambiar
   *   la unidad ejecutora.
   */
  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "codigo",
        etiqueta: "Código",
        soloLectura: true,
        ayuda: "Se genera automáticamente al guardar.",
        previewAsync: {
          campoOrigen: "unidad_ejecutora_id",
          calcular: async (unidadEjecutoraId: string): Promise<string> => {
            const resultado =
              await previewCodigoArancelGeneralAction(unidadEjecutoraId);
            return resultado.ok ? resultado.datos.codigo : "";
          },
        },
      },
      {
        nombre: "nombre",
        etiqueta: "Nombre",
        requerido: true,
        maxLength: 150,
      },
      {
        nombre: "unidad_ejecutora_id",
        etiqueta: "Unidad ejecutora",
        tipo: "select",
        requerido: true,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar unidad ejecutora...",
      },
      {
        nombre: "descripcion",
        etiqueta: "Descripción",
        tipo: "multiline",
        maxLength: 2000,
      },
    ],
    [],
  );

  const columnas = useMemo<GridColDef<ArancelGeneral>[]>(
    () => [
      {
        field: "codigo",
        headerName: "Código",
        minWidth: 130,
        flex: 0.5,
      },
      {
        field: "nombre",
        headerName: "Nombre",
        minWidth: 260,
        flex: 1,
      },
      {
        field: "descripcion",
        headerName: "Descripción",
        minWidth: 300,
        flex: 1.5,
        valueGetter: (_valor, fila) => fila.descripcion || "—",
      },
      {
        field: "unidad_ejecutora",
        headerName: "Unidad ejecutora",
        minWidth: 250,
        flex: 1,
        sortable: false,
        valueGetter: (_valor, fila) =>
          fila.unidad_ejecutora
            ? `${fila.unidad_ejecutora.codigo} - ${fila.unidad_ejecutora.nombre}`
            : "—",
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
        valueFormatter: (valor) => valor || "—",
      },
      {
        field: "_created_at",
        headerName: "Fecha de creación",
        minWidth: 180,
        flex: 0.8,
        sortable: false,
        valueFormatter: (valor) =>
          valor ? new Date(valor).toLocaleString("es-BO") : "—",
      },
      {
        field: "_updated_at",
        headerName: "Última actualización",
        minWidth: 220,
        flex: 1,
        sortable: false,
        valueFormatter: (valor) =>
          valor ? new Date(valor).toLocaleString("es-BO") : "—",
      },
    ],
    [],
  );

  return (
    <TablaRecursoArancel<ArancelGeneral>
      cargar={listarArancelesGeneralesAction}
      esquema={arancelGeneralSchema}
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
      valoresIniciales={(fila) => ({
        codigo: fila?.codigo ?? "",
        nombre: fila?.nombre ?? "",
        descripcion: fila?.descripcion ?? "",
        unidad_ejecutora_id: fila?.unidad_ejecutora_id ?? "",
      })}
      crear={crearArancelGeneralAction}
      actualizar={actualizarArancelGeneralAction}
      cambiarEstado={cambiarEstadoArancelGeneralAction}
      permisos={{
        crear: PERMISOS.arancelGeneralGestionar,
        editar: PERMISOS.arancelGeneralGestionar,
        estado: PERMISOS.arancelGeneralGestionar,
      }}
      etiquetaCrear="Nuevo arancel general"
      etiquetaEntidad="arancel general"
      searchPlaceholder="Buscar por código, nombre o descripción..."
      mostrarRefrescar
      ocultarEditar={(fila) => fila.estado === "INACTIVO"}
      opcionesDinamicas={{
        unidad_ejecutora_id: opcionesUnidades,
      }}
      cargandoOpciones={{
        unidad_ejecutora_id: cargandoUnidades,
      }}
      onBuscarOpciones={{
        unidad_ejecutora_id: cargarUnidades,
      }}
      erroresServidorComoToast
      onVer={(fila) => {
        router.push(`${RUTAS.arancelGeneral}/${fila.id}`);
      }}
    />
  );
}
