"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Button, Tooltip } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";

import { useToast } from "@/common/components/ToastProvider";

import { DialogoFormularioArancel } from "../../comun/components/DialogoFormularioArancel";

import type {
  CampoFormulario,
  ValorFormulario,
} from "../../comun/components/tipos";

import type { ArancelCalculo } from "../tipos";

import { actualizarArancelCalculoAction } from "../acciones";
import { arancelCalculoSchema } from "../schemas/arancel-calculo.schema";

interface Props {
  configuracion: ArancelCalculo;
}

function fechaParaInput(fecha: Date | string | null | undefined): string {
  if (!fecha) return "";

  if (typeof fecha === "string") {
    return fecha.slice(0, 10);
  }

  return fecha.toISOString().slice(0, 10);
}

export function DialogoActualizarArancelCalculo({ configuracion }: Props) {
  const router = useRouter();
  const toast = useToast();

  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "nombre",
        etiqueta: "Nombre de configuración",
        requerido: true,
        maxLength: 150,
      },
      {
        nombre: "vigencia_desde",
        etiqueta: "Vigente desde",
        tipo: "date",
        requerido: true,
      },
      {
        nombre: "vigencia_hasta",
        etiqueta: "Vigente hasta",
        tipo: "date",
      },
    ],
    [],
  );

  const valoresIniciales = useMemo(
    () => ({
      arancel_detalle_id: configuracion.arancel_detalle_id,
      nombre: configuracion.nombre,
      vigencia_desde: fechaParaInput(configuracion.vigencia_desde),
      vigencia_hasta: fechaParaInput(configuracion.vigencia_hasta),
    }),
    [configuracion],
  );

  const cerrar = () => {
    if (guardando) return;
    setAbierto(false);
  };

  const guardar = async (valores: Record<string, ValorFormulario>) => {
    setGuardando(true);

    try {
      const resultado = await actualizarArancelCalculoAction(
        configuracion.id,
        valores,
      );

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(
        resultado.mensaje || "Configuración actualizada correctamente.",
      );

      setAbierto(false);
      router.refresh();
    } catch {
      toast.error("No fue posible actualizar la configuración.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <Tooltip title="Actualizar configuración">
        <span>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<EditIcon />}
            onClick={() => setAbierto(true)}
            disabled={guardando}
          >
            Actualizar configuración
          </Button>
        </span>
      </Tooltip>

      <DialogoFormularioArancel
        abierto={abierto}
        titulo="Actualizar configuración de cálculo"
        campos={campos}
        valoresIniciales={valoresIniciales}
        guardando={guardando}
        error={null}
        esquema={arancelCalculoSchema}
        textoGuardar="Guardar cambios"
        onCerrar={cerrar}
        onGuardar={guardar}
      />
    </>
  );
}
