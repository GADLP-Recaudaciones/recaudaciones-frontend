// app/verificacion/[idTransmision]/page.tsx

import { Suspense } from "react";
import { Box, Container, Typography } from "@mui/material";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";

import {
  obtenerFormularioVerificacion,
  verificarFormularioTransmision,
} from "@/features/tributaria/transmision/services/servicio-transmisiones";

type Props = { params: Promise<{ idTransmision: string }> };
type Par = [etiqueta: string, valor: React.ReactNode];

const FONDO = "#f3f6f5";
const ACENTO = "#f2b705"; // Amarillo GADLP
const ACENTO_OSCURO = "#b8860b"; // Amarillo oscuro para texto sobre blanco
const HERO = "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 55%, #3d3d3d 100%)";

export default function VerificacionPage({ params }: Props) {
  return (
    <Suspense fallback={<Pantalla>Cargando formulario...</Pantalla>}>
      <ContenidoVerificacion params={params} />
    </Suspense>
  );
}

async function ContenidoVerificacion({ params }: Props) {
  const { idTransmision } = await params;

  if (!idTransmision || idTransmision === "undefined") {
    return (
      <EstadoError
        titulo="Enlace inválido"
        mensaje="El enlace de verificación no contiene un ID de transmisión válido."
      />
    );
  }

  let formulario;
  try {
    formulario = await verificarFormularioTransmision(idTransmision);
  } catch {
    return (
      <EstadoError
        titulo="Formulario no encontrado"
        mensaje="No se encontró el formulario solicitado. Verifica el enlace o contacta al área tributaria."
      />
    );
  }

  let htmlFormulario = "";
  try {
    const res = await obtenerFormularioVerificacion(idTransmision);
    htmlFormulario = res.html;
  } catch {
    htmlFormulario = "";
  }

  const { bien, pago, actuantes } = formulario;
  const esInmueble = bien.tipo === "INMUEBLE";

  const datosBien: Par[] =
    bien.tipo === "INMUEBLE"
      ? [
          ["N° inmueble", bien.numeroInmueble],
          ["Código catastral", bien.codigoCatastral],
          ["Folio real", bien.folioReal],
          ["Tipo inmueble", bien.tipoInmueble],
          ["Superficie total", bien.superficieTotal],
          ["Superficie transferida", bien.superficieTransferida],
          ["Dirección", bien.direccion],
          ["Localidad", bien.localidad],
          ["Zona", bien.zona],
          ["Ámbito", bien.ambito],
          ["Valor catastral", bien.valorCatastral],
          ["Gestión catastro", bien.gestionCatastro],
        ]
      : [
          ["N° mueble", bien.numeroMueble],
          ["Tipo de bien", bien.tipoBien],
          ["Descripción", bien.descripcionMueble],
          ["Matrícula", bien.matricula],
          ["Placa", bien.placa],
          ["Marca", bien.marca],
          ["Modelo", bien.modelo],
          ["Año", bien.anio],
          ["Valor", bien.valorMueble],
        ];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: FONDO, pb: { xs: 5, md: 8 } }}>
      {/* Encabezado */}
      <Box
        component="header"
        sx={{
          position: "relative",
          zIndex: 1,
          background: HERO,
          color: "white",
          textAlign: "center",
          px: 3,
          pt: { xs: 6, md: 8 },
          pb: { xs: 12, md: 14 },
          overflow: "hidden",
        }}
      >
        {/* Marca de agua en el hero */}
        <Box
          component="img"
          src="/logo-marca-agua.png"
          alt=""
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "min(70vw, 420px)",
            maxHeight: "70vh",
            objectFit: "contain",
            opacity: 0.08,
            pointerEvents: "none",
            userSelect: "none",
            zIndex: 0,
          }}
        />
        <Box sx={{ position: "relative", zIndex: 1 }}>
          <VerifiedRoundedIcon sx={{ fontSize: 72, color: ACENTO }} />
          <Typography component="p" sx={{ color: ACENTO, fontWeight: 700 }}>
            {formulario.mensaje}
          </Typography>
          <Typography
            component="h1"
            sx={{
              maxWidth: 720,
              mx: "auto",
              my: 2,
              fontSize: { xs: 24, md: 34 },
              fontWeight: 800,
              lineHeight: 1.3,
            }}
          >
            {formulario.titulo}
          </Typography>
          <Typography component="p" variant="body2" sx={{ opacity: 0.8 }}>
            {formulario.tipoFormulario}
          </Typography>
        </Box>
      </Box>

      {/* Una sola hoja para todo el contenido */}
      <Container
        maxWidth="md"
        sx={{ position: "relative", zIndex: 1, mt: { xs: -7, md: -8 } }}
      >
        <Box
          sx={{
            position: "relative",
            bgcolor: "white",
            borderRadius: 3,
            overflow: "hidden",
            boxShadow: "0 20px 50px -28px rgba(0,0,0,0.45)",
            px: { xs: 2, sm: 3 },
            py: { xs: 3, sm: 4 },
          }}
        >
          {/* 👇 Marca de agua DENTRO del card */}
          <Box
            component="img"
            src="/logo-marca-agua.png"
            alt=""
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(70%, 420px)",
              maxHeight: "70%",
              objectFit: "contain",
              opacity: 0.07,
              pointerEvents: "none",
              userSelect: "none",
              zIndex: 0,
            }}
          />

          {/* Contenido del card por encima de la marca de agua */}
          <Box sx={{ position: "relative", zIndex: 1 }}>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: 3,
                pb: { xs: 3, sm: 4 },
                mb: { xs: 1, sm: 1.5 },
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <Resumen
                etiqueta="N° de trámite"
                valor={formulario.numeroTramite}
              />
              <Resumen
                etiqueta="Monto pagado"
                valor={pago ? `${pago.monto} ${pago.moneda}` : "Sin pago"}
              />
            </Box>

            <Seccion titulo="Titular">
              <Datos
                items={[
                  ["Beneficiario", formulario.beneficiario],
                  ["Cédula de identidad", formulario.ci],
                  ["Teléfono", formulario.telefono],
                  ["Fecha de liquidación", formulario.fechaLiquidacion],
                ]}
              />
            </Seccion>

            <Seccion titulo="Información tributaria">
              <Datos
                items={[
                  ["Fecha hecho generador", formulario.fechaHechoGenerador],
                  [
                    "Superficie transferencia",
                    formulario.superficieTransferencia,
                  ],
                  [
                    "Base imponible documental",
                    formulario.baseImponibleDocumental,
                  ],
                  [
                    "Base imponible declarada",
                    formulario.baseImponibleDeclarada,
                  ],
                  ["UFV actual", formulario.ufvActual],
                  ["UFV hecho generador", formulario.ufvHechoGenerador],
                  ["Estado transmisión", formulario.estadoTransmision],
                  ["Observaciones", formulario.observaciones],
                ]}
              />
            </Seccion>

            <Seccion
              titulo={
                esInmueble
                  ? "Información del inmueble"
                  : "Información del mueble"
              }
            >
              <Datos items={datosBien} />
            </Seccion>

            <Seccion titulo="Información de pago">
              {pago ? (
                <Datos
                  items={[
                    ["Estado del pago", pago.estadoPago],
                    ["Tipo de pago", pago.tipoPago],
                    ["Fecha de pago", pago.fecha],
                    ["Fecha de confirmación", pago.fechaConfirmacion],
                    ["Referencia de pago", pago.referenciaPago],
                    ["N° comprobante", pago.nroComprobante],
                    ["N° transacción", pago.nroTransaccion],
                    ["Nombre del pagador", pago.nombrePagador],
                  ]}
                />
              ) : (
                <Typography color="text.secondary">
                  No se registró información de pago para este trámite.
                </Typography>
              )}
            </Seccion>

            {actuantes && actuantes.length > 0 && (
              <Seccion titulo="Actuantes">
                <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {actuantes.map((actuante, indice) => (
                    <Datos
                      key={indice}
                      items={[
                        ["Nombre", actuante.nombre],
                        ["Rol", actuante.rol],
                        ["Documento", actuante.documento],
                        ["Participación", actuante.participacion],
                        ["Parentesco", actuante.parentesco],
                      ]}
                    />
                  ))}
                </Box>
              </Seccion>
            )}
          </Box>
        </Box>

        {htmlFormulario ? (
          <Box
            sx={{
              mt: 4,
              bgcolor: "white",
              borderRadius: 3,
              overflow: "hidden",
              boxShadow: "0 20px 50px -28px rgba(0,0,0,0.45)",
            }}
          >
            <Box
              sx={{
                px: { xs: 2, sm: 3 },
                py: { xs: 2, sm: 2.5 },
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <Typography
                variant="h6"
                component="h2"
                sx={{ fontWeight: 800, color: ACENTO_OSCURO }}
              >
                {formulario.tipoFormulario}
              </Typography>
            </Box>
            <Box
              component="iframe"
              title={formulario.tipoFormulario}
              srcDoc={htmlFormulario}
              sx={{
                width: "100%",
                height: { xs: 420, sm: 560, md: 680 },
                border: 0,
                display: "block",
              }}
            />
          </Box>
        ) : null}

        <Typography
          variant="body2"
          component="p"
          sx={{
            mt: 4,
            px: 2,
            textAlign: "center",
            color: "text.secondary",
            lineHeight: 1.8,
          }}
        >
          Este documento fue verificado contra los registros del sistema
          tributario. Si detecta alguna inconsistencia, contacte al área
          correspondiente.
        </Typography>
      </Container>
    </Box>
  );
}

/* ---------- Componentes auxiliares ---------- */

function Pantalla({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: FONDO,
        p: 3,
      }}
    >
      {children}
    </Box>
  );
}

function EstadoError({ titulo, mensaje }: { titulo: string; mensaje: string }) {
  return (
    <Pantalla>
      <Box sx={{ maxWidth: 420, textAlign: "center" }}>
        <ErrorOutlineRoundedIcon sx={{ color: "#dc2626", fontSize: 64 }} />
        <Typography variant="h5" component="h1" sx={{ fontWeight: 800, my: 2 }}>
          {titulo}
        </Typography>
        <Typography component="p" color="text.secondary">
          {mensaje}
        </Typography>
      </Box>
    </Pantalla>
  );
}

function Resumen({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="body2" component="p" color="text.secondary">
        {etiqueta}
      </Typography>
      <Typography
        component="p"
        sx={{
          mt: 0.5,
          fontSize: { xs: 22, sm: 26 },
          fontWeight: 800,
          color: ACENTO_OSCURO,
          wordBreak: "break-word",
        }}
      >
        {valor}
      </Typography>
    </Box>
  );
}

function Seccion({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <Box
      component="section"
      sx={{
        py: { xs: 2.5, sm: 3 },
        borderTop: "1px solid #e2e8f0",
      }}
    >
      <Typography
        variant="h6"
        component="h2"
        sx={{ mb: 2.5, fontWeight: 800, color: ACENTO_OSCURO }}
      >
        {titulo}
      </Typography>
      {children}
    </Box>
  );
}

function Datos({ items }: { items: Par[] }) {
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: "grid",
        columnGap: 4,
        rowGap: 2.5,
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))",
      }}
    >
      {items.map(([etiqueta, valor]) => (
        <Box key={etiqueta} sx={{ minWidth: 0 }}>
          <Box component="dt" sx={{ fontSize: 13, color: "text.secondary" }}>
            {etiqueta}
          </Box>
          <Box
            component="dd"
            sx={{
              m: 0,
              mt: 0.5,
              fontWeight: 600,
              lineHeight: 1.5,
              wordBreak: "break-word",
            }}
          >
            {valor ?? "—"}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
