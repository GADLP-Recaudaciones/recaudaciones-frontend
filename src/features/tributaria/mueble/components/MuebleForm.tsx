"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { muebleSchema } from "../schemas/mueble.schema";
import type { Mueble } from "../tipos";

const TIPOS_BIEN = ["MOTONAVE", "AERONAVE", "VEHICULO", "OTROS"] as const;
type TipoBien = (typeof TIPOS_BIEN)[number];

const TIPOS_CASCO = [
  "MADERA",
  "FIBRA_DE_VIDRIO",
  "ALUMINIO",
  "ACERO",
  "HORMIGON",
  "OTRO",
] as const;

const TIPOS_VEHICULO = [
  "AUTOMOVIL",
  "CAMIONETA",
  "MOTOCICLETA",
  "CAMION",
  "BUS",
  "MAQUINARIA_PESADA",
  "OTRO",
] as const;

const VACIO = {
  numero_mueble: "",
  tipo_bien: "VEHICULO",
  descripcion: "",
  matricula: "",
  marca: "",
  modelo: "",
  anio: "",
  placa: "",
  valor: "",
  detalle: "",
  eslora: "",
  material_construccion: "",
  potencia_motor: "",
  cilindrada: "",
  procedencia: "",
  tipo_casco: "",
  tipo_vehiculo: "",
};

export function MuebleForm({
  abierto,
  fila,
  guardando,
  error,
  erroresServidor,
  onCerrar,
  onGuardar,
}: {
  abierto: boolean;
  fila: Mueble | null;
  guardando: boolean;
  error: string | null;
  erroresServidor?: Record<string, string>;
  onCerrar: () => void;
  onGuardar: (valores: Record<string, string | boolean>) => Promise<void>;
}) {
  const [valores, setValores] = useState<Record<string, string | boolean>>(() =>
    fila
      ? {
          numero_mueble: fila.numero_mueble,
          tipo_bien: fila.tipo_bien,
          descripcion: fila.descripcion,
          matricula: fila.matricula ?? "",
          marca: fila.marca ?? "",
          modelo: fila.modelo ?? "",
          anio: fila.anio != null ? String(fila.anio) : "",
          placa: fila.placa ?? "",
          valor: fila.valor ?? "",
          detalle: fila.detalle ? JSON.stringify(fila.detalle, null, 2) : "",
          eslora: fila.eslora ?? "",
          material_construccion: fila.material_construccion ?? "",
          potencia_motor: fila.potencia_motor ?? "",
          cilindrada: fila.cilindrada ?? "",
          procedencia: fila.procedencia ?? "",
          tipo_casco:
            typeof fila.detalle?.tipo_casco === "string"
              ? fila.detalle.tipo_casco
              : "",
          tipo_vehiculo:
            typeof fila.detalle?.tipo_vehiculo === "string"
              ? fila.detalle.tipo_vehiculo
              : "",
        }
      : VACIO,
  );
  const [errores, setErrores] = useState<Record<string, string>>({});
  const formId = "form-mueble";

  const cambiar = (nombre: string, valor: string | boolean) => {
    setValores((p) => ({ ...p, [nombre]: valor }));

    setErrores((p) => {
      if (!p[nombre]) return p;

      const n = { ...p };
      delete n[nombre];
      return n;
    });
  };

  const esOtros = (valores.tipo_bien as TipoBien) === "OTROS";

  return (
    <FormModal
      open={abierto}
      title={fila ? "Editar mueble" : "Nuevo mueble"}
      onClose={onCerrar}
      maxWidth="md"
      actions={
        <>
          <Button onClick={onCerrar} color="inherit" disabled={guardando}>
            Cancelar
          </Button>

          <LoadingButton
            type="submit"
            form={formId}
            formNoValidate
            variant="contained"
            loading={guardando}
          >
            {fila ? "Guardar cambios" : "Registrar"}
          </LoadingButton>
        </>
      }
    >
      <Box
        id={formId}
        component="form"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();

          // tipo_casco (MOTONAVE) y tipo_vehiculo (VEHICULO) no son columnas
          // de la tabla `mueble`; se guardan dentro de `detalle` (jsonb).
          const detalleTexto = String(valores.detalle ?? "").trim();
          let detalle: Record<string, unknown> = {};
          if (detalleTexto) {
            try {
              const parseado: unknown = JSON.parse(detalleTexto);
              if (
                typeof parseado === "object" &&
                parseado !== null &&
                !Array.isArray(parseado)
              ) {
                detalle = parseado as Record<string, unknown>;
              }
            } catch {
              // Si el JSON es inválido, el schema lo reportará al validar.
              detalle = {};
            }
          }
          const tipoCasco = String(valores.tipo_casco ?? "").trim();
          const tipoVehiculo = String(valores.tipo_vehiculo ?? "").trim();
          if (tipoCasco) detalle.tipo_casco = tipoCasco;
          if (tipoVehiculo) detalle.tipo_vehiculo = tipoVehiculo;

          // Para OTROS solo se guardan numero_mueble, tipo_bien y descripcion.
          // El resto de campos se envían vacíos para no arrastrar valores
          // de un tipo anterior si el usuario cambió de tipo en el formulario.
          const valoresBase: Record<string, string | boolean> = esOtros
            ? {
                numero_mueble: valores.numero_mueble,
                tipo_bien: valores.tipo_bien,
                descripcion: valores.descripcion,
                matricula: "",
                marca: "",
                modelo: "",
                anio: "",
                placa: "",
                valor: "",
                detalle: "",
                eslora: "",
                material_construccion: "",
                potencia_motor: "",
                cilindrada: "",
                procedencia: "",
                tipo_casco: "",
                tipo_vehiculo: "",
              }
            : valores;

          const valoresParaValidar = {
            ...valoresBase,
            detalle: Object.keys(detalle).length
              ? JSON.stringify(detalle)
              : "",
          };

          const v = validarFormulario(muebleSchema, valoresParaValidar);

          if (!v.ok) {
            setErrores(v.errores);
            return;
          }

          setErrores({});
          await onGuardar(valoresParaValidar);
        }}
      >
        {error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : null}

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Número de mueble"
              required
              value={valores.numero_mueble as string}
              onChange={(e) => cambiar("numero_mueble", e.target.value)}
              error={Boolean(errores.numero_mueble ?? erroresServidor?.numero_mueble)}
              helperText={errores.numero_mueble ?? erroresServidor?.numero_mueble ?? "Máx. 50 caracteres"}
              slotProps={{ htmlInput: { maxLength: 50 } }}
            />
          </Grid>
          {/* Tipo de bien */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Tipo de bien"
              required
              value={valores.tipo_bien as string}
              onChange={(e) => cambiar("tipo_bien", e.target.value)}
              error={Boolean(errores.tipo_bien ?? erroresServidor?.tipo_bien)}
              helperText={errores.tipo_bien ?? erroresServidor?.tipo_bien}
            >
              {TIPOS_BIEN.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Tipo de casco (solo MOTONAVE) */}
          {(valores.tipo_bien as TipoBien) === "MOTONAVE" ? (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Tipo de casco"
                required
                value={valores.tipo_casco as string}
                onChange={(e) => cambiar("tipo_casco", e.target.value)}
                error={Boolean(errores.tipo_casco)}
                helperText={errores.tipo_casco}
              >
                {TIPOS_CASCO.map((tipo) => (
                  <MenuItem key={tipo} value={tipo}>
                    {tipo}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          ) : null}

          {/* Tipo de vehículo (solo VEHICULO) */}
          {(valores.tipo_bien as TipoBien) === "VEHICULO" ? (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Tipo de vehículo"
                required
                value={valores.tipo_vehiculo as string}
                onChange={(e) => cambiar("tipo_vehiculo", e.target.value)}
                error={Boolean(errores.tipo_vehiculo)}
                helperText={errores.tipo_vehiculo}
              >
                {TIPOS_VEHICULO.map((tipo) => (
                  <MenuItem key={tipo} value={tipo}>
                    {tipo}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          ) : null}

          {/* Eslora (solo MOTONAVE) */}
          {(valores.tipo_bien as TipoBien) === "MOTONAVE" ? (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Eslora"
                value={valores.eslora as string}
                onChange={(e) => cambiar("eslora", e.target.value)}
                error={Boolean(errores.eslora)}
                helperText={errores.eslora ?? "Hasta 2 decimales"}
                slotProps={{
                  htmlInput: { maxLength: 50 },
                }}
              />
            </Grid>
          ) : null}

          {/* Descripción */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size="small"
              label="Descripción"
              required
              multiline
              rows={2}
              value={valores.descripcion as string}
              onChange={(e) => cambiar("descripcion", e.target.value)}
              error={Boolean(errores.descripcion)}
              helperText={
                errores.descripcion ?? "Máx. 250 caracteres"
              }
              slotProps={{
                htmlInput: { maxLength: 250 },
              }}
            />
          </Grid>

          {/* Matrícula (MOTONAVE y AERONAVE) */}
          {(valores.tipo_bien as TipoBien) === "MOTONAVE" ||
          (valores.tipo_bien as TipoBien) === "AERONAVE" ? (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Matrícula"
                value={valores.matricula as string}
                onChange={(e) => cambiar("matricula", e.target.value)}
                error={Boolean(errores.matricula)}
                helperText={errores.matricula}
                slotProps={{
                  htmlInput: { maxLength: 50 },
                }}
              />
            </Grid>
          ) : null}

                    {/* Material de construcción y potencia (solo MOTONAVE) */}
          {(valores.tipo_bien as TipoBien) === "MOTONAVE" ? (
            <>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Material de construcción"
                  value={valores.material_construccion as string}
                  onChange={(e) =>
                    cambiar("material_construccion", e.target.value)
                  }
                  error={Boolean(errores.material_construccion)}
                  helperText={errores.material_construccion}
                  slotProps={{ htmlInput: { maxLength: 120 } }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Potencia del motor"
                  value={valores.potencia_motor as string}
                  onChange={(e) => cambiar("potencia_motor", e.target.value)}
                  error={Boolean(errores.potencia_motor)}
                  helperText={errores.potencia_motor ?? "Hasta 2 decimales"}
                  slotProps={{ htmlInput: { inputMode: "decimal" } }}
                />
              </Grid>
            </>
          ) : null}

          {/* Cilindrada (solo VEHICULO) */}
          {(valores.tipo_bien as TipoBien) === "VEHICULO" ? (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Cilindrada"
                value={valores.cilindrada as string}
                onChange={(e) => cambiar("cilindrada", e.target.value)}
                error={Boolean(errores.cilindrada)}
                helperText={errores.cilindrada ?? "Hasta 2 decimales"}
                slotProps={{ htmlInput: { inputMode: "decimal" } }}
              />
            </Grid>
          ) : null}

          {/* Procedencia (no aplica para OTROS) */}
          {!esOtros ? (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Procedencia"
                value={valores.procedencia as string}
                onChange={(e) => cambiar("procedencia", e.target.value)}
                error={Boolean(errores.procedencia)}
                helperText={errores.procedencia}
                slotProps={{ htmlInput: { maxLength: 120 } }}
              />
            </Grid>
          ) : null}

          {/* Placa (no aplica para OTROS) */}
          {!esOtros ? (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Placa"
                value={valores.placa as string}
                onChange={(e) => cambiar("placa", e.target.value)}
                error={Boolean(errores.placa)}
                helperText={errores.placa}
                slotProps={{
                  htmlInput: { maxLength: 20 },
                }}
              />
            </Grid>
          ) : null}

          {/* Marca y modelo (AERONAVE y VEHICULO) */}
          {(valores.tipo_bien as TipoBien) === "AERONAVE" ||
          (valores.tipo_bien as TipoBien) === "VEHICULO" ? (
            <>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Marca"
                  value={valores.marca as string}
                  onChange={(e) => cambiar("marca", e.target.value)}
                  error={Boolean(errores.marca)}
                  helperText={errores.marca}
                  slotProps={{
                    htmlInput: { maxLength: 80 },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Modelo"
                  value={valores.modelo as string}
                  onChange={(e) => cambiar("modelo", e.target.value)}
                  error={Boolean(errores.modelo)}
                  helperText={errores.modelo}
                  slotProps={{
                    htmlInput: { maxLength: 80 },
                  }}
                />
              </Grid>
            </>
          ) : null}

          {/* Año (no aplica para OTROS) */}
          {!esOtros ? (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Año"
                type="number"
                value={valores.anio as string}
                onChange={(e) => cambiar("anio", e.target.value)}
                error={Boolean(errores.anio)}
                helperText={errores.anio}
                slotProps={{
                  htmlInput: { min: 1900 },
                }}
              />
            </Grid>
          ) : null}

          {/* Valor (no aplica para OTROS) */}
          {!esOtros ? (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Valor (Bs.)"
                value={valores.valor as string}
                onChange={(e) => cambiar("valor", e.target.value)}
                error={Boolean(errores.valor)}
                helperText={errores.valor ?? "Hasta 2 decimales"}
                slotProps={{
                  htmlInput: { inputMode: "decimal" },
                }}
              />
            </Grid>
          ) : null}

          {/* Detalle JSON (no aplica para OTROS) */}
          {!esOtros ? (
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label="Detalle complementario (JSON)"
                multiline
                minRows={2}
                value={valores.detalle as string}
                onChange={(e) => cambiar("detalle", e.target.value)}
                error={Boolean(errores.detalle)}
                helperText={errores.detalle ?? 'Ejemplo: {"color":"ROJO","puertas":4}'}
              />
            </Grid>
          ) : null}
        </Grid>
      </Box>
    </FormModal>
  );
}