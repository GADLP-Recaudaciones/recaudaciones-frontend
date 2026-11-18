"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { PageHeader } from "@/common/components/PageHeader";

const PASOS = [
  "Solicitud y persona",
  "Bien y transmisión",
  "Participantes",
  "Documentos",
  "Valoración y revisión",
  "Pago",
  "Control y resultado",
  "Entrega",
];

export default function AtencionTributariaPage() {
  const [paso, setPaso] = useState(0);
  const [claseBien, setClaseBien] = useState("INMUEBLE");

  return (
    <>
      <PageHeader title="Atender en Tributaria" subtitle="Recorra la atención paso a paso y consulte qué falta para continuar." />
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "230px minmax(0, 1fr)" }, gap: 2.5 }}>
        <Paper variant="outlined" sx={{ p: 2, alignSelf: "start", borderRadius: 2 }}>
          <Typography sx={{ mb: 1.5, fontWeight: 700 }}>Pasos de esta atención</Typography>
          <Stack spacing={0.5}>
            {PASOS.map((titulo, indice) => (
              <Button
                key={titulo}
                onClick={() => setPaso(indice)}
                startIcon={indice < paso ? <CheckCircleOutlineIcon color="success" /> : undefined}
                variant={indice === paso ? "contained" : "text"}
                color={indice === paso ? "primary" : "inherit"}
                sx={{ justifyContent: "flex-start", textAlign: "left", minHeight: 42, px: 1.25, textTransform: "none" }}
              >
                {indice >= paso ? <Box component="span" sx={{ width: 22, mr: 0.5, fontSize: 12 }}>{indice + 1}</Box> : null}
                {titulo}
              </Button>
            ))}
          </Stack>
          <Button component={Link} href="/tributaria/transmision" size="small" sx={{ mt: 2 }}>Ver transmisiones</Button>
        </Paper>

        <Box>
          <Typography variant="overline" color="primary.main" sx={{ fontWeight: 800 }}>PASO {paso + 1} DE {PASOS.length}</Typography>
          <Typography variant="h5" sx={{ mb: 0.5, fontWeight: 750 }}>{PASOS[paso]}</Typography>
          <Typography color="text.secondary" sx={{ mb: 2.5 }}>{paso === 1 ? "Registre el bien y los datos del hecho generador." : "Complete la información de la atención tributaria."}</Typography>

          {paso === 0 ? (
            <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Solicitud y persona</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                <TextField select label="Tipo de atención tributaria" required defaultValue="">
                  <MenuItem value=""><em>Seleccione un tipo</em></MenuItem>
                  <MenuItem value="">Los tipos disponibles se cargarán desde el catálogo</MenuItem>
                </TextField>
                  <TextField label="Fecha de recepción" type="date" slotProps={{ inputLabel: { shrink: true } }} />
                <TextField label="Asunto o referencia" helperText="Opcional. Si se omite, se usará el nombre del servicio." />
              </Box>
              <Paper variant="outlined" sx={{ p: 2, mt: 2.5, bgcolor: "action.hover" }}>
                <Typography sx={{ mb: 1, fontWeight: 700 }}>Solicitante</Typography>
                <Stack spacing={1.5} sx={{ flexDirection: { xs: "column", sm: "row" }, alignItems: { sm: "center" } }}>
                  <TextField fullWidth label="Buscar persona por nombre o documento" />
                  <Button variant="outlined" sx={{ whiteSpace: "nowrap" }}>Buscar persona</Button>
                </Stack>
                <Typography variant="caption" color="text.secondary">Busque a la persona antes de registrar una nueva.</Typography>
              </Paper>
              <TextField fullWidth multiline minRows={3} label="Observaciones" sx={{ mt: 2.5 }} />
            </Paper>
          ) : paso === 1 ? (
            <Stack spacing={2}>
              <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>¿Qué bien se transmite?</Typography>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                  <TextField select label="Clase de bien" required value={claseBien} onChange={(e) => setClaseBien(e.target.value)}>
                    <MenuItem value="INMUEBLE">Inmueble</MenuItem><MenuItem value="MUEBLE">Mueble u otro bien</MenuItem>
                  </TextField>
                  {claseBien === "INMUEBLE" ? <>
                    <TextField label="Dirección del inmueble" required /><TextField label="Referencia del bien" />
                    <TextField label="Código catastral" /><TextField label="Folio real" />
                    <TextField label="Localidad" /><TextField select label="Urbano / rural" defaultValue=""><MenuItem value=""><em>Seleccione una opción</em></MenuItem><MenuItem value="URBANO">Urbano</MenuItem><MenuItem value="RURAL">Rural</MenuItem></TextField>
                    <TextField label="Superficie total" type="number" /><TextField label="Tipo de vivienda" />
                    <TextField label="Valor catastral" type="number" /><TextField label="Gestión catastro" type="number" />
                  </> : <>
                    <TextField select label="Tipo de bien mueble" defaultValue=""><MenuItem value=""><em>Seleccione una opción</em></MenuItem><MenuItem value="VEHICULO">Vehículo</MenuItem><MenuItem value="AERONAVE">Aeronave</MenuItem><MenuItem value="MOTONAVE">Motonave</MenuItem><MenuItem value="ACCIONES">Acciones</MenuItem><MenuItem value="CUOTA_CAPITAL">Cuota de capital</MenuItem></TextField>
                    <TextField label="Descripción del bien" required /><TextField label="Identificación o registro" />
                    <TextField label="Marca" /><TextField label="Modelo" /><TextField label="Año" type="number" /><TextField label="Valor" type="number" />
                  </>}
                </Box>
              </Paper>
              <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Datos de la transmisión</Typography>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                  <TextField label="Fecha del hecho generador" type="date" required slotProps={{ inputLabel: { shrink: true } }} />
                  <TextField label="Base documental (Bs.)" type="number" required helperText="Use punto decimal, por ejemplo 100000.00." />
                  <TextField label="Fecha de liquidación" type="date" slotProps={{ inputLabel: { shrink: true } }} />
                  {claseBien === "INMUEBLE" ? <TextField label="Superficie transmitida" type="number" /> : null}
                  <TextField label="Base declarada (Bs.)" type="number" />
                  <TextField label="Observaciones" multiline minRows={2} />
                </Box>
              </Paper>
              <Alert severity="info">La documentación describe cálculo, documentos y participantes como pasos siguientes. Esta vista presenta el recorrido; su guardado depende de iniciar la atención y vincular el trámite con la transmisión.</Alert>
            </Stack>
          ) : paso === 2 ? (
            <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 0.5, fontWeight: 700 }}>¿Quiénes transmiten y quiénes reciben?</Typography>
              <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Seleccione personas ya registradas. Una persona puede aparecer en roles diferentes si corresponde.</Typography>
              {[
                { title: "Personas que transmiten", role: "ENAJENANTE" },
                { title: "Personas que reciben", role: "ADQUIRIENTE" },
              ].map((group, index) => (
                <Box key={group.role} sx={{ py: 1.5 }}>
                  {index ? <Divider sx={{ mb: 2 }} /> : null}
                  <Stack direction="row" sx={{ mb: 1.5, justifyContent: "space-between", alignItems: "center" }}>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{group.title}</Typography>
                      <Typography variant="body2" color="text.secondary">Todavía no hay personas agregadas a este grupo.</Typography>
                    </Box>
                    <Chip label="Total: 0 %" size="small" color="warning" />
                  </Stack>
                  <Button variant="outlined" disabled>＋ Agregar persona</Button>
                </Box>
              ))}
              <Alert severity="info" sx={{ mt: 1 }}>Cada grupo debe sumar 100 %. Para registrar personas aquí primero debe guardarse la transmisión.</Alert>
            </Paper>
          ) : paso === 3 ? (
            <Stack spacing={2}>
              <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
                <Stack direction="row" sx={{ mb: 1, justifyContent: "space-between", alignItems: "center" }}>
                  <Box><Typography variant="h6" sx={{ fontWeight: 700 }}>Documentos de la atención</Typography><Typography color="text.secondary">Reciba y verifique los documentos antes de continuar.</Typography></Box>
                  <Chip label="0 verificados" size="small" color="warning" />
                </Stack>
                {["Identidad de participantes", "Documento de la transmisión", "Respaldo del bien"].map((name, index) => (
                  <Box key={name} sx={{ py: 1.5, borderBottom: 1, borderColor: "divider" }}>
                    <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                      <Box><Typography sx={{ fontWeight: 650 }}>{name}</Typography><Stack direction="row" spacing={1} sx={{ mt: 0.5 }}><Chip size="small" label={index < 2 ? "Obligatorio" : "Opcional"} /><Chip size="small" label="Pendiente" color="warning" /></Stack></Box>
                      <Button variant="outlined" disabled>Revisar documento</Button>
                    </Stack>
                  </Box>
                ))}
                <Stack direction="row" spacing={1} sx={{ mt: 2, justifyContent: "flex-end" }}><Button disabled>Observar expediente</Button><Button variant="contained" disabled>Ver qué falta</Button></Stack>
              </Paper>
              <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>Revise en este orden</Typography>
                <Stack spacing={1}><Typography>1. Registre si se recibió el documento.</Typography><Divider /><Typography>2. Adjunte la referencia o marque respaldo físico.</Typography><Divider /><Typography>3. Verifique el contenido u observe indicando el motivo.</Typography></Stack>
                <Alert severity="info" sx={{ mt: 2 }}>Un documento recibido todavía puede requerir revisión. Para continuar, los obligatorios deben estar verificados.</Alert>
              </Paper>
            </Stack>
          ) : paso === 4 ? (
            <Stack spacing={2}>
              <Alert severity="warning">El cálculo oficial requiere fórmulas, parámetros y vigencias aprobadas. No se emitirán importes tributarios ficticios.</Alert>
              <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Antes de valorar</Typography>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                  <Box><Typography variant="caption" color="text.secondary">BIEN REGISTRADO</Typography><Typography>Pendiente</Typography></Box>
                  <Box><Typography variant="caption" color="text.secondary">PARTICIPANTES</Typography><Typography>Pendiente</Typography></Box>
                </Box>
                <Stack direction="row" spacing={1} sx={{ mt: 2 }}><Button component={Link} href="/tributaria/inmueble" variant="outlined">Revisar bienes</Button><Button disabled variant="outlined">Revisar participantes</Button></Stack>
              </Paper>
              <Paper variant="outlined" sx={{ p: { xs: 2, md: 4 }, borderRadius: 2, textAlign: "center" }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Aún no hay valoración</Typography>
                <Typography color="text.secondary" sx={{ my: 1 }}>Guarde el bien, complete participantes y requisitos para consultar un cálculo existente.</Typography>
                <Button variant="contained" disabled>Recalcular tributo</Button>
              </Paper>
            </Stack>
          ) : paso === 5 ? (
            <Stack spacing={2}>
              <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}><Box><Typography variant="h6" sx={{ fontWeight: 700 }}>Documento de origen del cobro</Typography><Typography color="text.secondary">La valoración tributaria determina el importe; este paso no acredita el pago.</Typography></Box><Chip label="Por preparar" color="warning" size="small" /></Stack>
                <Box sx={{ textAlign: "center", py: 3 }}><Typography sx={{ fontWeight: 700 }}>Prepare el documento de origen</Typography><Typography color="text.secondary" variant="body2" sx={{ my: 1 }}>Complete la valoración antes de emitir la proforma.</Typography><Button disabled variant="contained">Ir a valoración</Button></Box>
              </Paper>
              <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}><Box><Typography variant="h6" sx={{ fontWeight: 700 }}>Proforma para ir a pagar</Typography><Typography color="text.secondary">Debe presentarse al realizar el pago.</Typography></Box><Chip label="Por emitir" color="warning" size="small" /></Stack>
                <Box sx={{ textAlign: "center", py: 3 }}><Typography sx={{ fontWeight: 700 }}>Emita la proforma antes de ir al banco</Typography><Typography color="text.secondary" variant="body2" sx={{ my: 1 }}>La emisión de proforma no está disponible para Tributaria en los endpoints actuales.</Typography><Button disabled variant="contained">Completar valoración / cargo</Button></Box>
              </Paper>
              <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Comprobantes y comparación SIGEP</Typography><Typography color="text.secondary" sx={{ mb: 2 }}>No hay comprobantes registrados.</Typography><Alert severity="info">El backend no expone todavía el flujo de comprobante, contraste SIGEP y aplicación de pago para este expediente.</Alert>
              </Paper>
            </Stack>
          ) : (
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
              <Typography sx={{ mb: 1, fontWeight: 700 }}>{PASOS[paso]}</Typography>
              <Typography color="text.secondary">Este paso forma parte del recorrido documentado. Se habilitará al completar y guardar los pasos previos con los endpoints correspondientes.</Typography>
            </Paper>
          )}

          <Paper variant="outlined" sx={{ mt: 2, p: 1.5, borderRadius: 2 }}>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
              <Button disabled={paso === 0} onClick={() => setPaso((actual) => actual - 1)}>← Paso anterior</Button>
              <Typography variant="body2" color="text.secondary">{paso < 2 ? "Complete los datos para continuar." : "Paso aún no disponible"}</Typography>
              <Button variant="contained" onClick={() => setPaso((actual) => Math.min(actual + 1, PASOS.length - 1))}>Siguiente paso →</Button>
            </Stack>
          </Paper>
        </Box>
      </Box>
    </>
  );
}
