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
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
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
 * Administrativa y Financiera del GADLP). Delega la autenticación a la Server
 * Action `iniciarSesionAction`, que guarda la sesión en cookies httpOnly.
 * Ningún token llega al navegador.
 *
 * Imágenes esperadas en /public:
 *  - logo-gadlp.png → logo de La Paz (idealmente versión BLANCA)
 *  - login-bg.jpg   → imagen de fondo (~1920×1080)
 */

const BENEFICIOS = [
  {
    icono: <AccountBalanceRoundedIcon />,
    titulo: "Gestión centralizada",
    detalle: "de recaudaciones",
  },
  {
    icono: <ReceiptLongRoundedIcon />,
    titulo: "Seguimiento de cobros",
    detalle: "y pagos",
  },
  {
    icono: <GroupsRoundedIcon />,
    titulo: "Información organizada",
    detalle: "según tu perfil",
  },
];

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
      {/* ───────── Fondo ───────── */}
      <div className={styles.bgImage} aria-hidden="true" />
      <div className={styles.bgOverlay} aria-hidden="true" />
      <div className={styles.bgShapeLeft} aria-hidden="true" />
      <div className={styles.bgShapeRight} aria-hidden="true" />
      <div className={styles.goldDiagonal} aria-hidden="true" />

      {/* ───────── Cabecera ───────── */}
      <header className={styles.topBar}>
        <Image
          className={styles.logoImage}
          src="/logo-gadlp.png"
          alt="Gobierno Autónomo Departamental de La Paz"
          width={675}
          height={291}
          priority
        />
        <p className={styles.slogan}>
          La Paz, nuestro compromiso
          <span aria-hidden="true" />
        </p>
      </header>

      {/* ───────── Panel institucional ───────── */}
      <section
        className={styles.brandPanel}
        aria-label="Información institucional"
      >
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
          {BENEFICIOS.map((b) => (
            <li key={b.titulo}>
              <span className={styles.benefitIcon}>{b.icono}</span>
              <span className={styles.benefitText}>
                <strong>{b.titulo}</strong>
                <small>{b.detalle}</small>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ───────── Tarjeta de acceso ───────── */}
      <section className={styles.formPanel}>
        <div className={styles.card}>
          <div className={styles.formHeader}>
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
            <HelpOutlineRoundedIcon />
            <span>
              ¿Necesitas ayuda? Contacta a la Unidad de Desarrollo
              Organizacional y Tecnologías de Información.
            </span>
          </p>
        </div>
      </section>

      <footer className={styles.pageFooter}>
        <span aria-hidden="true" />
        <div className={styles.footerText}>
          <span className={styles.footerMain}>
            Gobierno Autónomo Departamental de La Paz
          </span>
          <span className={styles.footerSub}>
            DDOT — Dirección de Desarrollo Organizacional y Tecnologías
          </span>
        </div>
      </footer>
    </main>
  );
}
