"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";

import type {
  CampoFormulario,
  OpcionSelect,
} from "@/features/shared/crud/tipos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { formatearFecha } from "@/features/seguridad/comun/utilidades";
import { useToast } from "@/common/components/ToastProvider";

import type { ArancelTarifa } from "../tipos";
import type { ArancelDetalle } from "../../detalles/tipos";

import { arancelTarifaSchema } from "../schemas/arancel-tarifa.schema";

import {
  actualizarArancelTarifaAction,
  cambiarEstadoArancelTarifaAction,
  crearArancelTarifaAction,
  listarArancelesTarifasAction,
} from "../acciones";

import { listarArancelesDetalleAction } from "../../detalles/acciones";

import { texto } from "@/features/shared/schemas/campos";
import { TablaRecursoArancel } from "../../comun/components/TablaRecursoArancel";

const OPCIONES_TIPO: OpcionSelect[] = [
  { valor: "FIJO", etiqueta: "Fijo" },
  { valor: "PORCENTAJE", etiqueta: "Porcentaje" },
  { valor: "CALCULABLE", etiqueta: "Calculable" },
];

const OPCIONES_MONEDA: OpcionSelect[] = [
  { valor: "Bs", etiqueta: "Bs" },
  { valor: "$us", etiqueta: "$us" },
];

export function TablaTarifas() {
  const toast = useToast();

  const [opcionesDetalles, setOpcionesDetalles] = useState<OpcionSelect[]>([]);
  const [cargandoDetalles, setCargandoDetalles] = useState(false);

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "arancel_detalle_id",
        etiqueta: "Detalle de arancel",
        tipo: "select",
        requerido: true,
        ancho: 12,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar por número de arancel o descripción...",
      },
      {
        nombre: "tipo",
        etiqueta: "Tipo",
        tipo: "select",
        opciones: OPCIONES_TIPO,
        requerido: true,
      },
      {
        nombre: "tipo_moneda",
        etiqueta: "Moneda",
        tipo: "select",
        opciones: OPCIONES_MONEDA,
        requerido: true,
        mostrarSi: { campo: "tipo", valor: "FIJO" },
      },
      {
        nombre: "vigente_desde",
        etiqueta: "Vigente desde",
        tipo: "date",
        requerido: true,
      },
      {
        nombre: "vigente_hasta",
        etiqueta: "Vigente hasta",
        tipo: "date",
      },
      {
        nombre: "monto",
        etiqueta: "Monto",
        tipo: "number",
        requerido: true,
        min: 0,
        step: 0.01,
      },
      {
        nombre: "descripcion",
        etiqueta: "Descripción de la tarifa",
        tipo: "multiline",
        maxLength: 1000,
        ancho: 12,
      },
    ],
    [],
  );

  /**
   * Carga TODOS los detalles de arancel paginando.
   * Así el Autocomplete tiene todas las opciones disponibles
   * y no falla al editar una tarifa cuyo detalle no está en los primeros 100.
   */
  const cargarTodosLosDetalles = useCallback(async () => {
    setCargandoDetalles(true);

    try {
      const todos: OpcionSelect[] = [];
      let page = 1;
      const limit = 100;
      let hasNext = true;

      while (hasNext) {
        const resultado = await listarArancelesDetalleAction({
          page,
          limit,
          search: "",
          status: "TODOS",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          break;
        }

        todos.push(
          ...resultado.pagina.items.map((detalle: ArancelDetalle) => ({
            valor: detalle.id,
            etiqueta: `${detalle.nro_arancel} - ${detalle.descripcion}`,
          })),
        );

        hasNext = resultado.pagina.pagination.hasNextPage;
        page += 1;
      }

      setOpcionesDetalles(todos);
    } catch (error) {
      console.error(error);
      toast.error("No fue posible cargar los detalles de arancel.");
    } finally {
      setCargandoDetalles(false);
    }
  }, [toast]);

  /**
   * Carga los detalles bajo demanda (búsqueda).
   * Mantiene las opciones ya cargadas y añade las nuevas.
   */
  const cargarDetalles = useCallback(
    async (search = "", detalleId?: string) => {
      setCargandoDetalles(true);

      try {
        const resultado = await listarArancelesDetalleAction(
          {
            page: 1,
            limit: 100,
            search,
            status: "TODOS",
          },
          detalleId ? { id: detalleId } : undefined,
        );

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        const nuevasOpciones: OpcionSelect[] = resultado.pagina.items.map(
          (detalle: ArancelDetalle) =>
            ({
              valor: detalle.id,
              etiqueta: `${detalle.nro_arancel} - ${detalle.descripcion}`,
              nro_arancel: detalle.nro_arancel,
              descripcion: detalle.descripcion,
              grupo: detalle.grupo ?? undefined,
            }) as OpcionSelect & {
              nro_arancel?: string;
              descripcion?: string;
              grupo?: string;
            },
        );

        setOpcionesDetalles((actuales) => {
          const mapa = new Map(
            actuales.map((opcion) => [String(opcion.valor), opcion]),
          );

          nuevasOpciones.forEach((opcion) => {
            mapa.set(String(opcion.valor), opcion);
          });

          return Array.from(mapa.values());
        });
      } catch (error) {
        console.error(error);
        toast.error("No fue posible cargar los detalles de arancel.");
      } finally {
        setCargandoDetalles(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    void Promise.resolve().then(() => {
      cargarTodosLosDetalles();
    });
  }, [cargarTodosLosDetalles]);

  const valoresIniciales = useCallback(
    (fila: ArancelTarifa | null) => ({
      arancel_detalle_id: fila?.arancel_detalle_id
        ? String(fila.arancel_detalle_id)
        : "",
      tipo: fila?.tipo ?? "FIJO",
      tipo_moneda:
        fila?.tipo === "CALCULABLE"
          ? "0"
          : fila?.tipo === "PORCENTAJE"
            ? ""
            : (fila?.tipo_moneda ?? "Bs"),
      vigente_desde: fila?.vigente_desde?.slice(0, 10) ?? "",
      vigente_hasta: fila?.vigente_hasta?.slice(0, 10) ?? "",
      monto: fila?.monto != null ? String(fila.monto) : "",
      descripcion: fila?.descripcion ?? "",
    }),
    [],
  );

  const columnas = useMemo<GridColDef<ArancelTarifa>[]>(
    () => [
      {
        field: "arancel_detalle_id",
        headerName: "Detalle de arancel",
        minWidth: 260,
        flex: 1.2,
        sortable: false,
        valueGetter: (_valor, fila) =>
          fila.nro_arancel && fila.descripcion_detalle
            ? `${fila.nro_arancel} - ${fila.descripcion_detalle}`
            : "—",
      },
      {
        field: "descripcion",
        headerName: "Descripción",
        minWidth: 220,
        flex: 1,
        sortable: false,
        valueGetter: (_valor, fila) => fila.descripcion || "—",
      },
      {
        field: "tipo",
        headerName: "Tipo",
        minWidth: 110,
        flex: 0.4,
        sortable: false,
      },
      {
        field: "monto",
        headerName: "Monto",
        minWidth: 130,
        flex: 0.5,
        valueGetter: (_valor, fila) => {
          const montoFormateado = Number(fila.monto).toLocaleString("es-BO", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });

          if (fila.tipo === "PORCENTAJE") {
            return `${montoFormateado}%`;
          }

          if (fila.tipo === "CALCULABLE") {
            return montoFormateado;
          }

          return `${fila.tipo_moneda}. ${montoFormateado}`;
        },
      },
      {
        field: "vigente_desde",
        headerName: "Desde",
        minWidth: 130,
        flex: 0.5,
        valueGetter: (_valor, fila) => formatearFecha(fila.vigente_desde),
      },
      {
        field: "vigente_hasta",
        headerName: "Hasta",
        minWidth: 130,
        flex: 0.5,
        valueGetter: (_valor, fila) =>
          fila.vigente_hasta ? formatearFecha(fila.vigente_hasta) : "—",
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

  const parsearMonto = (valor: unknown): number => {
    if (typeof valor === "number") return valor;

    const bruto = texto(valor).trim();

    if (!bruto) return Number.NaN;

    if (bruto.includes(",") && bruto.includes(".")) {
      return Number(bruto.replace(/\./g, "").replace(",", "."));
    }

    if (bruto.includes(",")) {
      return Number(bruto.replace(",", "."));
    }

    return Number(bruto);
  };

  const prepararDatos = (valores: Record<string, unknown>) => {
    const tipo = texto(valores.tipo) || "FIJO";

    const tipoMoneda =
      tipo === "PORCENTAJE"
        ? undefined
        : tipo === "CALCULABLE"
          ? "0"
          : texto(valores.tipo_moneda) || "Bs";

    return {
      arancel_detalle_id: texto(valores.arancel_detalle_id),
      vigente_desde: texto(valores.vigente_desde),
      vigente_hasta: texto(valores.vigente_hasta).trim() || null,
      monto: parsearMonto(valores.monto),
      tipo,
      descripcion: texto(valores.descripcion) || null,
      tipo_moneda: tipoMoneda,
    };
  };

  return (
    <TablaRecursoArancel<ArancelTarifa>
      cargar={listarArancelesTarifasAction}
      esquema={arancelTarifaSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={valoresIniciales}
      crear={(valores) => crearArancelTarifaAction(prepararDatos(valores))}
      actualizar={(id, valores) =>
        actualizarArancelTarifaAction(id, prepararDatos(valores))
      }
      cambiarEstado={cambiarEstadoArancelTarifaAction}
      permisos={{
        crear: PERMISOS.arancelTarifaGestionar,
        editar: PERMISOS.arancelTarifaGestionar,
        estado: PERMISOS.arancelTarifaGestionar,
      }}
      ocultarEditar={(fila) => fila.estado === "INACTIVO"}
      etiquetaCrear="Nueva tarifa"
      etiquetaEntidad="tarifa"
      searchPlaceholder="Buscar por número de arancel..."
      mostrarRefrescar
      opcionesDinamicas={{
        arancel_detalle_id: opcionesDetalles,
      }}
      cargandoOpciones={{
        arancel_detalle_id: cargandoDetalles,
      }}
      onBuscarOpciones={{
        arancel_detalle_id: cargarDetalles,
      }}
      erroresServidorComoToast
    />
  );
}
