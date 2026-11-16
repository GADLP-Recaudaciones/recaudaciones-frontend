"use client";

import { cuentaBancariaSchema } from "../schemas/cuenta-bancaria.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaCuentasBancarias.tsx
 *
 * Listado y formulario de cuentas bancarias con banco y dependencia.
 */

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { OpcionSelect } from "@/features/shared/crud/tipos";
import { etiquetaOpcion } from "@/features/shared/utils/opciones";
import type { CuentaBancaria } from "../tipos";
import {
  actualizarCuentaBancariaAction,
  cambiarEstadoCuentaBancariaAction,
  crearCuentaBancariaAction,
  listarCuentasBancariasAction,
} from "../acciones";
import { useCatalogoOpciones } from "../../comun/components/CatalogoOpciones";

function etiquetaDe(opciones: OpcionSelect[], id: string | null): string {
  return etiquetaOpcion(opciones, id);
}

export function TablaCuentasBancarias() {
  const { bancos, dependencias } = useCatalogoOpciones();

  const campos = useMemo<CampoFormulario[]>(
    () => [
      { nombre: "banco_id", etiqueta: "Banco", tipo: "select", opciones: bancos, requerido: true },
      {
        nombre: "dependencia_id",
        etiqueta: "Dependencia",
        tipo: "select",
        opciones: dependencias,
      },
      { nombre: "nro_cuenta", etiqueta: "Número de cuenta", requerido: true, maxLength: 50 },
      { nombre: "nombre_cuenta", etiqueta: "Nombre de la cuenta", requerido: true, maxLength: 150, ancho: 12 },
      { nombre: "tipo", etiqueta: "Tipo", requerido: true, maxLength: 30 },
    ],
    [bancos, dependencias],
  );

  const columnas: GridColDef<CuentaBancaria>[] = [
    { field: "nro_cuenta", headerName: "N° cuenta", minWidth: 160, flex: 0.8 },
    { field: "nombre_cuenta", headerName: "Nombre", minWidth: 240, flex: 1.3 },
    {
      field: "banco_id",
      headerName: "Banco",
      minWidth: 200,
      flex: 1,
      valueGetter: (_valor, fila) => etiquetaDe(bancos, fila.banco_id),
    },
    {
      field: "dependencia_id",
      headerName: "Dependencia",
      minWidth: 220,
      flex: 1,
      valueGetter: (_valor, fila) => etiquetaDe(dependencias, fila.dependencia_id),
    },
    { field: "tipo", headerName: "Tipo", minWidth: 120, flex: 0.5 },
    {
      field: "estado",
      headerName: "Estado",
      minWidth: 110,
      flex: 0.5,
      sortable: false,
      renderCell: (parametros) => <EtiquetaEstado estado={parametros.row.estado} />,
    },
  ];

  return (
    <TablaRecurso<CuentaBancaria>
      cargar={listarCuentasBancariasAction}
      esquema={cuentaBancariaSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        banco_id: fila?.banco_id ?? "",
        dependencia_id: fila?.dependencia_id ?? "",
        nro_cuenta: fila?.nro_cuenta ?? "",
        nombre_cuenta: fila?.nombre_cuenta ?? "",
        tipo: fila?.tipo ?? "",
      })}
      crear={crearCuentaBancariaAction}
      actualizar={actualizarCuentaBancariaAction}
      cambiarEstado={cambiarEstadoCuentaBancariaAction}
      permisos={{
        crear: PERMISOS.cuentaBancariaGestionar,
        editar: PERMISOS.cuentaBancariaGestionar,
        estado: PERMISOS.cuentaBancariaGestionar,
      }}
      etiquetaCrear="Nueva cuenta"
      etiquetaEntidad="cuenta bancaria"
      searchPlaceholder="Buscar por número o nombre de cuenta…"
    />
  );
}
