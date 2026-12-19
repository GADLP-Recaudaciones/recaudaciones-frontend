"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Button, Tooltip } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";

import { useToast } from "@/common/components/ToastProvider";
import { ValorCalculo } from "../tipos-calculo";
import { DialogoFormularioCalculo } from "./DialogoFormularioArancelCalculo";
import type { ArancelCalculo } from "../tipos";

import { actualizarArancelCalculoAction } from "../acciones";
import {
  construirConfiguracion,
  obtenerCamposCalculo,
  valoresInicialesCalculo,
  type TipoCalculo,
} from "./plantillas-calculo";

interface Props {
  configuracion: ArancelCalculo;
}

function fechaParaInput(fecha: Date | string | null | undefined): string {
  if (!fecha) return "";
  if (typeof fecha === "string") return fecha.slice(0, 10);
  return fecha.toISOString().slice(0, 10);
}

export function DialogoActualizarArancelCalculo({ configuracion }: Props) {
  const router = useRouter();
  const toast = useToast();

  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [tipoCalculo, setTipoCalculo] = useState<TipoCalculo>(
    (configuracion.tipo_calculo as TipoCalculo) ?? "PROTOCOLIZACION",
  );

  const campos = useMemo(
    () => obtenerCamposCalculo(tipoCalculo),
    [tipoCalculo],
  );

  const valoresIniciales = useMemo(
    () => ({
      arancel_detalle_id: configuracion.arancel_detalle_id,
      nombre: configuracion.nombre,
      vigencia_desde: fechaParaInput(configuracion.vigencia_desde),
      vigencia_hasta: fechaParaInput(configuracion.vigencia_hasta),
      origen_calculo: configuracion.origen_calculo ?? "SISTEMA",
      tipo_calculo: tipoCalculo,
      ...valoresInicialesCalculo(
        tipoCalculo,
        configuracion.configuracion as Record<string, unknown> | null,
      ),
    }),
    [configuracion, tipoCalculo],
  );

  const cerrar = () => {
    if (guardando) return;
    setAbierto(false);
  };

  const guardar = async (valores: Record<string, ValorCalculo>) => {
    setGuardando(true);

    try {
      const configuracionActualizada = construirConfiguracion(
        tipoCalculo,
        valores,
      );

      const resultado = await actualizarArancelCalculoAction(configuracion.id, {
        ...valores,
        tipo_calculo: tipoCalculo,
        configuracion: JSON.stringify(configuracionActualizada),
      });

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

      <DialogoFormularioCalculo
        abierto={abierto}
        titulo="Actualizar configuración de cálculo"
        campos={campos}
        valoresIniciales={valoresIniciales}
        guardando={guardando}
        error={null}
        esEdicion
        textoGuardar="Guardar cambios"
        onCerrar={cerrar}
        onGuardar={guardar}
        onCambioCampo={(nombre, valor) => {
          if (nombre === "tipo_calculo") {
            setTipoCalculo(valor as TipoCalculo);
          }
        }}
      />
    </>
  );
}
