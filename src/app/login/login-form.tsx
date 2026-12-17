"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CircularProgress from "@mui/material/CircularProgress";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useToast } from "@/common/components/ToastProvider";
import {
  iniciarSesionAction,
  iniciarSesionFormularioAction,
} from "@/features/seguridad/auth/acciones";
import {
  loginSchema,
  loginSoloUsuarioSchema,
  permitirLoginDesarrolloSoloUsuario,
} from "@/features/seguridad/auth/schemas/login.schema";
import { validarFormulario } from "@/features/shared/schemas/zod";
import styles from "./login.module.css";

/**
 * Módulo: Seguridad / Autenticación
 * Archivo: login-form.tsx
 *
 * Formulario de acceso de SIGAF-GADLP (Sistema Integral de Gestión
 * Administrativa y Financiera del GADLP). Delega la autenticación a la Server Action
 * `iniciarSesionAction`, que guarda la sesión en cookies httpOnly.
 * Ningún token llega al navegador.
 */

/* ───────────── Moneda de 2 Bs (arte decorativo en SVG) ───────────── */

const ANIO = 2026;

/** Cambia a "plata" si prefieres el acero de la moneda real. */
const TONO: "oro" | "plata" = "plata";

const TONOS = {
  oro: {
    canto: ["#f7e7ad", "#b88a2e", "#6a4a12"],
    cara: ["#f6e4a6", "#d6b055", "#a07526"],
    campo: ["#f1d98d", "#b98f36"],
    relieve: ["#fff3c9", "#ecd185"],
    sombra: "#4f360c",
    brillo: "#fff3c9",
  },
  plata: {
    canto: ["#f4f6f8", "#9aa4ae", "#4d5761"],
    cara: ["#eef1f4", "#bcc4cc", "#808a94"],
    campo: ["#e4e8ec", "#a3adb7"],
    relieve: ["#ffffff", "#dfe5ea"],
    sombra: "#323b44",
    brillo: "#ffffff",
  },
} as const;

/** Dodecágono regular (la moneda de 2 Bs tiene 12 lados). */
const dodecagono = (r: number) =>
  Array.from({ length: 12 }, (_, i) => {
    const a = ((i * 30 + 15) * Math.PI) / 180;
    return `${(200 + r * Math.cos(a)).toFixed(2)},${(200 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

/** Rama de laurel: tallo curvo con hojas a ambos lados. */
function crearRama() {
  const P0 = [208, 292];
  const C = [154, 286];
  const P1 = [128, 250];
  // Las coordenadas y los ángulos se fijan como texto con una precisión
  // determinista. Servidor y navegador pueden diferir en el último decimal
  // del cálculo trigonométrico y eso rompe la hidratación del SVG.
  const fijar = (valor: number) => valor.toFixed(2);
  const hojas: { cx: string; cy: string; rot: string }[] = [];

  [0.14, 0.32, 0.5, 0.68, 0.85].forEach((t) => {
    const u = 1 - t;
    const x = u * u * P0[0] + 2 * u * t * C[0] + t * t * P1[0];
    const y = u * u * P0[1] + 2 * u * t * C[1] + t * t * P1[1];
    const dx = 2 * u * (C[0] - P0[0]) + 2 * t * (P1[0] - C[0]);
    const dy = 2 * u * (C[1] - P0[1]) + 2 * t * (P1[1] - C[1]);
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    [-40, 40].forEach((d) => {
      const rot = ang + d;
      const rad = (rot * Math.PI) / 180;
      hojas.push({
        cx: fijar(x + Math.cos(rad) * 8.5),
        cy: fijar(y + Math.sin(rad) * 8.5),
        rot: fijar(rot),
      });
    });
  });

  const angFinal = (Math.atan2(P1[1] - C[1], P1[0] - C[0]) * 180) / Math.PI;
  const radFinal = (angFinal * Math.PI) / 180;
  hojas.push({
    cx: fijar(P1[0] + Math.cos(radFinal) * 9),
    cy: fijar(P1[1] + Math.sin(radFinal) * 9),
    rot: fijar(angFinal),
  });

  return {
    tallo: `M${P0[0]} ${P0[1]}Q${C[0]} ${C[1]} ${P1[0]} ${P1[1]}`,
    hojas,
  };
}

const RAMA = crearRama();

function Rama() {
  return (
    <g>
      <path
        d={RAMA.tallo}
        fill="none"
        stroke="url(#coinRelief)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {RAMA.hojas.map((h, i) => (
        <ellipse
          key={i}
          cx={h.cx}
          cy={h.cy}
          rx="8.5"
          ry="3.1"
          transform={`rotate(${h.rot} ${h.cx} ${h.cy})`}
        />
      ))}
    </g>
  );
}

function Moneda() {
  const t = TONOS[TONO];
  const serif = 'Georgia, "Times New Roman", serif';

  return (
    <div className={styles.coinWrap} aria-hidden="true">
      <svg
        className={styles.coin}
        viewBox="0 0 400 400"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="coinEdge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={t.canto[0]} />
            <stop offset="0.45" stopColor={t.canto[1]} />
            <stop offset="1" stopColor={t.canto[2]} />
          </linearGradient>
          <radialGradient id="coinFace" cx="0.35" cy="0.3" r="0.9">
            <stop offset="0" stopColor={t.cara[0]} />
            <stop offset="0.5" stopColor={t.cara[1]} />
            <stop offset="1" stopColor={t.cara[2]} />
          </radialGradient>
          <radialGradient id="coinField" cx="0.4" cy="0.35" r="0.85">
            <stop offset="0" stopColor={t.campo[0]} />
            <stop offset="1" stopColor={t.campo[1]} />
          </radialGradient>
          <linearGradient id="coinRelief" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={t.relieve[0]} />
            <stop offset="1" stopColor={t.relieve[1]} />
          </linearGradient>
          <linearGradient id="coinShine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.24" stopColor="#fff" stopOpacity="0.42" />
            <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <filter id="coinShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="14"
              stdDeviation="14"
              floodColor="#000"
              floodOpacity="0.45"
            />
          </filter>
          <filter id="coinEmboss" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow
              dx="1.1"
              dy="1.6"
              stdDeviation="0.5"
              floodColor={t.sombra}
              floodOpacity="0.6"
            />
          </filter>
          {/* Leyenda superior: de las 7:30 a las 4:30, pasando por arriba */}
          <path id="coinArcTop" d="M90.2 276.9A134 134 0 1 1 309.8 276.9" />
          {/* Año: curvado en la base, de izquierda a derecha */}
          <path id="coinArcBottom" d="M98.4 321A158 158 0 0 0 301.6 321" />
        </defs>

        {/* Canto dodecagonal */}
        <polygon
          points={dodecagono(188)}
          fill="url(#coinEdge)"
          stroke="url(#coinEdge)"
          strokeWidth="10"
          strokeLinejoin="round"
          filter="url(#coinShadow)"
        />

        {/* Cara */}
        <polygon
          points={dodecagono(178)}
          fill="url(#coinFace)"
          stroke={t.brillo}
          strokeOpacity="0.8"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Cordón de perlas */}
        <circle
          cx="200"
          cy="200"
          r="166"
          fill="none"
          stroke={t.sombra}
          strokeOpacity="0.55"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeDasharray="0.01 6.509"
        />

        {/* Campo central */}
        <circle cx="200" cy="200" r="108" fill="url(#coinField)" />

        {/* Cordón torcido */}
        <circle
          cx="200"
          cy="200"
          r="112"
          fill="none"
          stroke={t.sombra}
          strokeOpacity="0.7"
          strokeWidth="10"
        />
        <circle
          cx="200"
          cy="200"
          r="112"
          fill="none"
          stroke="url(#coinRelief)"
          strokeWidth="9"
          strokeDasharray="2.6 2.4"
        />
        <circle
          cx="200"
          cy="200"
          r="117.5"
          fill="none"
          stroke={t.brillo}
          strokeOpacity="0.7"
          strokeWidth="0.9"
        />
        <circle
          cx="200"
          cy="200"
          r="106.5"
          fill="none"
          stroke={t.sombra}
          strokeOpacity="0.5"
          strokeWidth="0.9"
        />

        {/* Relieve: leyenda, valor, año y laurel */}
        <g
          fill="url(#coinRelief)"
          stroke={t.brillo}
          strokeWidth="0.5"
          strokeOpacity="0.7"
          filter="url(#coinEmboss)"
        >
          <text
            fontFamily={serif}
            fontSize="26"
            fontWeight="700"
            letterSpacing="4"
            textAnchor="middle"
          >
            <textPath href="#coinArcTop" startOffset="50%">
              LA UNIÓN ES LA FUERZA
            </textPath>
          </text>

          <text
            fontFamily={serif}
            fontSize="30"
            fontWeight="700"
            letterSpacing="5"
            textAnchor="middle"
          >
            <textPath href="#coinArcBottom" startOffset="50%">
              {ANIO}
            </textPath>
          </text>

          <circle cx="126" cy="328" r="3.4" stroke="none" />
          <circle cx="274" cy="328" r="3.4" stroke="none" />

          <text
            x="200"
            y="183"
            fontFamily={serif}
            fontSize="112"
            fontWeight="700"
            textAnchor="middle"
          >
            2
          </text>
          <text
            x="200"
            y="215"
            fontFamily={serif}
            fontSize="30"
            fontWeight="700"
            textAnchor="middle"
            textLength="196"
            lengthAdjust="spacingAndGlyphs"
          >
            BOLIVIANOS
          </text>

          <Rama />
          <g transform="translate(400 0) scale(-1 1)">
            <Rama />
          </g>
        </g>

        {/* Brillo */}
        <polygon
          points={dodecagono(178)}
          fill="url(#coinShine)"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function LoginForm({
  destino,
  motivo,
  errorInicial = false,
}: {
  destino?: string;
  motivo?: string;
  errorInicial?: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    errorInicial
      ? "No se pudo iniciar sesión. Verifica tus datos e inténtalo nuevamente."
      : "",
  );
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [soloUsuarioDesarrollo, setSoloUsuarioDesarrollo] = useState(false);

  /** Deja el formulario en blanco, incluso si el navegador lo autocompletó. */
  const limpiarFormulario = useCallback(() => {
    setUsername("");
    setPassword("");
    setError("");
    setErroresCampo({});
    setShowPassword(false);
    setSoloUsuarioDesarrollo(false);
    if (usernameRef.current) usernameRef.current.value = "";
    if (passwordRef.current) passwordRef.current.value = "";
  }, []);

  useEffect(() => {
    // Tras cerrar sesión (o expirar), los gestores de contraseñas rellenan los
    // campos después de montar: se limpia al montar y otra vez poco después.
    let temporizador: number | undefined;
    if (motivo === "salida" || motivo === "sesion") {
      limpiarFormulario();
      temporizador = window.setTimeout(limpiarFormulario, 300);
    }

    // Si el usuario vuelve con "Atrás" (caché del navegador), no debe ver datos viejos.
    const alMostrarPagina = (evento: PageTransitionEvent) => {
      if (evento.persisted) limpiarFormulario();
    };
    window.addEventListener("pageshow", alMostrarPagina);

    return () => {
      if (temporizador) window.clearTimeout(temporizador);
      window.removeEventListener("pageshow", alMostrarPagina);
    };
  }, [motivo, limpiarFormulario]);

  const limpiarError = (campo: string) => {
    setErroresCampo((previos) => {
      if (!previos[campo]) return previos;
      const siguientes = { ...previos };
      delete siguientes[campo];
      return siguientes;
    });
  };

  const aviso =
    motivo === "sesion"
      ? "Tu sesión expiró. Vuelve a iniciar sesión."
      : motivo === "salida"
        ? "Cerraste sesión correctamente."
        : null;

  const handleSubmit = async (evento: React.FormEvent) => {
    evento.preventDefault();
    setError("");

    const validacion = soloUsuarioDesarrollo
      ? validarFormulario(loginSoloUsuarioSchema, { username })
      : validarFormulario(loginSchema, { username, password });
    if (!validacion.ok) {
      setErroresCampo(validacion.errores);
      setError(validacion.mensaje);
      toast.warning("Completa los campos obligatorios");
      return;
    }
    setErroresCampo({});

    setLoading(true);
    try {
      const resultado = await iniciarSesionAction(
        username,
        password,
        destino,
        soloUsuarioDesarrollo,
      );
      if (!resultado.ok) {
        setError(resultado.mensaje);
        setErroresCampo(resultado.errores ?? {});
        toast.error(resultado.mensaje);
        return;
      }
      toast.success("Inicio de sesión exitoso. Redirigiendo...");
      router.replace(resultado.redireccion);
    } catch {
      const mensaje = "No se pudo iniciar sesión. Intenta nuevamente.";
      setError(mensaje);
      toast.error(mensaje);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      {/* ───────── Panel institucional ───────── */}
      <section
        className={styles.brandPanel}
        aria-label="Información institucional"
      >
        <Moneda />

        <header className={styles.brandTop}>
          <div className={styles.logo}>
            <Image
              className={styles.logoImage}
              src="/logo-gadlp.png"
              alt="Gobierno Autónomo Departamental de La Paz"
              width={675}
              height={291}
              priority
            />
          </div>
        </header>

        <div className={styles.brandMain}>
          <div className={styles.brandIdentity}>
            <h1 className={styles.wordmark}>SIGAF</h1>
            <span className={styles.brandSuffix}>GADLP</span>
          </div>
          <span className={styles.rule} aria-hidden="true" />
          <p className={styles.fullName}>
            Sistema Integral de Gestión Administrativa y Financiera del GADLP
          </p>
          <p className={styles.lead}>
            Plataforma institucional para administrar los servicios y recursos
            financieros del Gobierno Autónomo Departamental de La Paz.
          </p>

          <ul className={styles.benefits}>
            <li>
              <span className={styles.benefitIcon}>
                <AccountBalanceRoundedIcon />
              </span>
              <span>Gestión centralizada de recaudaciones</span>
            </li>
            <li>
              <span className={styles.benefitIcon}>
                <ReceiptLongRoundedIcon />
              </span>
              <span>Seguimiento de cobros y pagos</span>
            </li>
            <li>
              <span className={styles.benefitIcon}>
                <GroupsRoundedIcon />
              </span>
              <span>Información organizada según tu perfil</span>
            </li>
          </ul>
        </div>

        <footer className={styles.brandFooter}>
          Gobierno Autónomo Departamental de La Paz
        </footer>
      </section>

      {/* ───────── Formulario ───────── */}
      <section className={styles.formPanel}>
        <div className={styles.formWrap}>
          <div className={styles.formHeader}>
            <span className={styles.formEyebrow}>
              Acceso institucional · SIGAF-GADLP
            </span>
            <h2>Inicia sesión</h2>
            <p>
              Ingresa con tu usuario institucional para continuar al sistema.
            </p>
          </div>

          {aviso ? (
            <p className={styles.sessionNotice} role="status">
              <InfoOutlinedIcon />
              <span>{aviso}</span>
            </p>
          ) : null}

          <form
            action={iniciarSesionFormularioAction}
            onSubmit={handleSubmit}
            className={styles.form}
            noValidate
            autoComplete="off"
          >
            <input type="hidden" name="destino" value={destino ?? ""} />
            <div className={styles.field}>
              <label htmlFor="username">Usuario</label>
              <div
                className={`${styles.inputWrap} ${erroresCampo.username ? styles.inputError : ""}`}
              >
                <PersonOutlineRoundedIcon />
                <input
                  ref={usernameRef}
                  id="username"
                  name="username"
                  type="text"
                  value={username}
                  onChange={(evento) => {
                    setUsername(evento.target.value);
                    limpiarError("username");
                  }}
                  placeholder="Ingresa tu nombre de usuario"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(erroresCampo.username)}
                  aria-describedby={
                    erroresCampo.username ? "username-error" : undefined
                  }
                />
              </div>
              {erroresCampo.username ? (
                <span id="username-error" className={styles.fieldError}>
                  {erroresCampo.username}
                </span>
              ) : null}
            </div>

            {permitirLoginDesarrolloSoloUsuario ? (
              <label className={styles.devFallback}>
                <input
                  type="checkbox"
                  name="soloUsuarioDesarrollo"
                  value="true"
                  checked={soloUsuarioDesarrollo}
                  onChange={(evento) => {
                    setSoloUsuarioDesarrollo(evento.target.checked);
                    setPassword("");
                    limpiarError("password");
                  }}
                />
                <span>
                  <strong>Acceso temporal de desarrollo</strong>
                  <small>
                    Si LDAP no responde, verificar solo que el usuario esté
                    activo en el sistema.
                  </small>
                </span>
              </label>
            ) : null}

            {!soloUsuarioDesarrollo ? (
              <div className={styles.field}>
                <label htmlFor="password">Contraseña</label>
                <div
                  className={`${styles.inputWrap} ${erroresCampo.password ? styles.inputError : ""}`}
                >
                  <LockOutlinedIcon />
                  <input
                    ref={passwordRef}
                    id="password"
                    name="current-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(evento) => {
                      setPassword(evento.target.value);
                      limpiarError("password");
                    }}
                    placeholder="Ingresa tu contraseña"
                    autoComplete="current-password"
                    aria-invalid={Boolean(erroresCampo.password)}
                    aria-describedby={
                      erroresCampo.password ? "password-error" : undefined
                    }
                  />
                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                  >
                    {showPassword ? (
                      <VisibilityOutlinedIcon />
                    ) : (
                      <VisibilityOffOutlinedIcon />
                    )}
                  </button>
                </div>
                {erroresCampo.password ? (
                  <span id="password-error" className={styles.fieldError}>
                    {erroresCampo.password}
                  </span>
                ) : null}
              </div>
            ) : null}

            {error && !erroresCampo.username && !erroresCampo.password ? (
              <p className={styles.formError} role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? (
                <>
                  <CircularProgress size={18} thickness={5} color="inherit" />
                  Ingresando...
                </>
              ) : (
                <>
                  Iniciar sesión
                  <ArrowForwardRoundedIcon />
                </>
              )}
            </button>
          </form>

          <p className={styles.helpText}>
            ¿Necesitas ayuda? Contacta a la Unidad de Desarrollo Organizacional
            y Tecnologías de Información.
          </p>
        </div>
      </section>
    </main>
  );
}
