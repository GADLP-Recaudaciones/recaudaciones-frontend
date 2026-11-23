"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Stack } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";

import { DataTable } from "@/common/components/DataTable";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { useToast } from "@/common/components/ToastProvider";

import { DialogoFormulario } from "@/features/shared/crud/DialogoFormulario";
import type {
  CampoFormulario,
  OpcionSelect,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

import { texto } from "@/features/shared/schemas/campos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { formatearFecha } from "@/features/seguridad/comun/utilidades";

import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";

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

const CAMPOS: CampoFormulario[] = [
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
];

function valoresDe(tarifa: ArancelTarifa | null): Record<string, string> {
  return {
    arancel_detalle_id: tarifa?.arancel_detalle_id ?? "",
    vigente_desde: tarifa?.vigente_desde?.slice(0, 10) ?? "",
    vigente_hasta: tarifa?.vigente_hasta?.slice(0, 10) ?? "",
    monto: tarifa ? String(tarifa.monto) : "",
  };
}

/**
 * Normaliza un monto escrito por el usuario.
 * Acepta "1.234,56", "1234.56", "1234,56" y devuelve un number.
 */
function parsearMonto(valor: unknown): number {
  if (typeof valor === "number") return valor;
  const bruto = texto(valor).trim();
  if (!bruto) return Number.NaN;

  // Si hay coma como separador decimal y punto como miles: "1.234,56"
  if (bruto.includes(",") && bruto.includes(".")) {
    return Number(bruto.replace(/\./g, "").replace(",", "."));
  }
  // Solo coma decimal: "1234,56"
  if (bruto.includes(",")) {
    return Number(bruto.replace(",", "."));
  }
  return Number(bruto);
}

export function TablaTarifas() {
  const { puede } = useSession();
  const toast = useToast();

  // Ref para evitar setState tras desmontaje / respuestas fuera de orden
  const solicitudDetallesRef = useRef(0);
  const montadoRef = useRef(true);

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
    };
  }, []);

  const listado = useListadoSeguridad(listarArancelesTarifasAction, {
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    tarifa: ArancelTarifa | null;
  }>({
    abierto: false,
    tarifa: null,
  });

  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  const [opcionesDetalles, setOpcionesDetalles] = useState<OpcionSelect[]>([]);
  const [cargandoDetalles, setCargandoDetalles] = useState(false);

  const [porCambiarEstado, setPorCambiarEstado] =
    useState<ArancelTarifa | null>(null);

  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  // Extraemos la función para que las dependencias no cambien si el toast se re-crea.
  const toastError = toast.error;
  const toastSuccess = toast.success;

  /**
   * Carga los detalles de arancel activos.
   * Usa un contador de solicitud para descartar respuestas obsoletas.
   */
  const cargarDetalles = useCallback(
    async (search = "") => {
      const solicitudId = ++solicitudDetallesRef.current;
      setCargandoDetalles(true);

      try {
        const resultado = await listarArancelesDetalleAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        // Descartar respuesta si llegó después de otra más reciente
        if (solicitudId !== solicitudDetallesRef.current) return;
        if (!montadoRef.current) return;

        if (!resultado.ok) {
          toastError(resultado.mensaje);
          return;
        }

        setOpcionesDetalles(
          resultado.pagina.items.map((detalle: ArancelDetalle) => ({
            valor: detalle.id,
            etiqueta: `${detalle.nro_arancel} - ${detalle.descripcion}`,
          })),
        );
      } catch (error) {
        if (solicitudId !== solicitudDetallesRef.current) return;
        if (!montadoRef.current) return;
        console.error("Error cargando detalles:", error);
        toastError("No fue posible cargar los detalles de arancel.");
      } finally {
        if (solicitudId === solicitudDetallesRef.current) {
          setCargandoDetalles(false);
        }
      }
    },
    [toastError],
  );

  const abrirFormulario = useCallback(
    (tarifa: ArancelTarifa | null) => {
      setErrorFormulario(null);
      setErroresCampo({});

      setFormulario({
        abierto: true,
        tarifa,
      });

      void cargarDetalles();
    },
    [cargarDetalles],
  );

  const cerrarFormulario = useCallback(() => {
    if (guardando) return;
    setErroresCampo({});
    setErrorFormulario(null);
    setFormulario({ abierto: false, tarifa: null });
    // Invalida cualquier carga pendiente
    solicitudDetallesRef.current++;
  }, [guardando]);

  const columnas = useMemo<GridColDef<ArancelTarifa>[]>(
    () => [
      {
        field: "arancel_detalle_id",
        headerName: "Detalle de arancel",
        minWidth: 260,
        flex: 1.2,
        valueGetter: (_valor, fila) => fila.nro_arancel ?? "—",
      },
      {
        field: "monto",
        headerName: "Monto",
        minWidth: 130,
        flex: 0.5,
        valueGetter: (_valor, fila) =>
          Number(fila.monto).toLocaleString("es-BO", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }),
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
        field: "acciones",
        type: "actions",
        headerName: "Acciones",
        width: 110,
        sortable: false,
        filterable: false,
        getActions: (parametros) => {
          const acciones = [];

          if (puede(PERMISOS.arancelTarifaGestionar)) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={<EditOutlinedIcon />}
                label="Editar"
                onClick={() => abrirFormulario(parametros.row)}
              />,
            );

            acciones.push(
              <GridActionsCellItem
                key="estado"
                icon={
                  parametros.row.estado === "ACTIVO" ? (
                    <BlockOutlinedIcon />
                  ) : (
                    <CheckCircleOutlineOutlinedIcon />
                  )
                }
                label={
                  parametros.row.estado === "ACTIVO" ? "Desactivar" : "Activar"
                }
                onClick={() => setPorCambiarEstado(parametros.row)}
              />,
            );
          }

          return acciones;
        },
      },
    ],
    [puede, abrirFormulario],
  );

  const guardar = async (valores: ValoresFormulario) => {
    setGuardando(true);
    setErrorFormulario(null);
    setErroresCampo({});

    try {
      const monto = parsearMonto(valores.monto);

      const datos = {
        arancel_detalle_id: texto(valores.arancel_detalle_id),
        vigente_desde: texto(valores.vigente_desde),
        vigente_hasta: texto(valores.vigente_hasta) || null,
        monto,
      };

      // Validación mínima defensiva (el schema debería cubrir el resto).
      if (!datos.arancel_detalle_id) {
        setErrorFormulario("Debes seleccionar un detalle de arancel.");
        return;
      }

      if (!datos.vigente_desde) {
        setErrorFormulario("Debes ingresar la fecha de inicio.");
        return;
      }

      if (!Number.isFinite(datos.monto) || datos.monto < 0) {
        setErrorFormulario("El monto debe ser un número mayor o igual a cero.");
        return;
      }

      if (datos.vigente_hasta && datos.vigente_hasta < datos.vigente_desde) {
        setErrorFormulario(
          "La fecha final no puede ser anterior a la fecha inicial.",
        );
        return;
      }

      const resultado = formulario.tarifa
        ? await actualizarArancelTarifaAction(formulario.tarifa.id, datos)
        : await crearArancelTarifaAction(datos);

      if (!resultado.ok) {
        setErrorFormulario(resultado.mensaje);
        setErroresCampo(resultado.errores ?? {});
        return;
      }

      toastSuccess(resultado.mensaje);

      setFormulario({ abierto: false, tarifa: null });
      setErroresCampo({});
      setErrorFormulario(null);

      listado.recargar();
    } catch (error) {
      console.error("Error al guardar tarifa:", error);
      setErrorFormulario("Ocurrió un error inesperado al guardar la tarifa.");
    } finally {
      setGuardando(false);
    }
  };

  const confirmarCambioEstado = async () => {
    if (!porCambiarEstado) return;

    setCambiandoEstado(true);

    try {
      const resultado = await cambiarEstadoArancelTarifaAction(
        porCambiarEstado.id,
      );

      if (resultado.ok) {
        toastSuccess(resultado.mensaje);
        listado.recargar();
      } else {
        toastError(resultado.mensaje);
      }

      setPorCambiarEstado(null);
    } catch (error) {
      console.error("Error al cambiar estado:", error);
      toastError("No fue posible cambiar el estado de la tarifa.");
    } finally {
      setCambiandoEstado(false);
    }
  };

  return (
    <>
      {listado.error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {listado.error}
        </Alert>
      ) : null}

      <DataTable<ArancelTarifa>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={String(listado.parametros.search ?? "")}
        onSearchChange={(valor) => listado.actualizarFiltro("search", valor)}
        searchPlaceholder="Buscar por número de arancel..."
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(modelo) =>
          listado.cambiarOrden(
            modelo[0]?.field,
            modelo[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onCreate={
          puede(PERMISOS.arancelTarifaGestionar)
            ? () => abrirFormulario(null)
            : undefined
        }
        createLabel="Nueva tarifa"
        extraToolbar={
          <Stack
            direction="row"
            useFlexGap
            sx={{
              gap: 1,
              flexWrap: "wrap",
              alignItems: "center",
              minWidth: 0,
              width: "100%",
            }}
          >
            <SelectorEstado
              valor={String(listado.parametros.status ?? "TODOS")}
              onChange={(valor) => listado.actualizarFiltro("status", valor)}
            />
          </Stack>
        }
      />

      <DialogoFormulario
        abierto={formulario.abierto}
        titulo={formulario.tarifa ? "Editar tarifa" : "Nueva tarifa"}
        campos={CAMPOS}
        valoresIniciales={valoresDe(formulario.tarifa)}
        guardando={guardando}
        error={errorFormulario}
        esquema={arancelTarifaSchema}
        erroresServidor={erroresCampo}
        opcionesDinamicas={{
          arancel_detalle_id: opcionesDetalles,
        }}
        cargandoOpciones={{
          arancel_detalle_id: cargandoDetalles,
        }}
        onBuscarOpciones={{
          arancel_detalle_id: cargarDetalles,
        }}
        textoGuardar={formulario.tarifa ? "Guardar cambios" : "Registrar"}
        onCerrar={cerrarFormulario}
        onGuardar={guardar}
      />

      <ConfirmDialog
        open={porCambiarEstado !== null}
        title={
          porCambiarEstado?.estado === "ACTIVO"
            ? "Desactivar tarifa"
            : "Activar tarifa"
        }
        message={
          porCambiarEstado
            ? `¿Confirmas ${
                porCambiarEstado.estado === "ACTIVO" ? "desactivar" : "activar"
              } la tarifa del arancel ${porCambiarEstado.nro_arancel ?? ""}?`
            : ""
        }
        confirmLabel={
          porCambiarEstado?.estado === "ACTIVO" ? "Desactivar" : "Activar"
        }
        confirmColor={
          porCambiarEstado?.estado === "ACTIVO" ? "error" : "success"
        }
        loading={cambiandoEstado}
        onCancel={() => setPorCambiarEstado(null)}
        onConfirm={confirmarCambioEstado}
      />
    </>
  );
}
