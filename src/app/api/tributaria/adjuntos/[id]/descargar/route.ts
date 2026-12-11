import { NextResponse } from "next/server";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { sesionParaAccion } from "@/features/seguridad/auth/services/guardias";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    // Usamos el permiso de tributaria correspondiente
    const { token } = await sesionParaAccion(PERMISOS.tributariaVer); 
    
    const base = (
      process.env.SECURITY_API_URL ??
      process.env.NEXT_PUBLIC_RECAUDACIONES_API_URL
    )?.replace(/\/+$/, "");

    if (!base) {
      return NextResponse.json(
        { message: "No se configuró la URL del backend." },
        { status: 503 },
      );
    }

    const respuesta = await fetch(
      `${base}/tributaria/tributario-adjunto/${encodeURIComponent(id)}/descargar`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );

    if (!respuesta.ok || !respuesta.body) {
      return NextResponse.json(
        { message: "No se pudo descargar el adjunto." },
        { status: respuesta.status || 404 },
      );
    }

    const headers = new Headers();
    
    // Copiamos el tipo de archivo (PDF, imagen, etc.)
    const contentType = respuesta.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    
    // Copiamos el tamaño
    const contentLength = respuesta.headers.get("content-length");
    if (contentLength) headers.set("content-length", contentLength);
    
    // FORZAMOS A QUE SE VEA EN EL NAVEGADOR EN LUGAR DE DESCARGARSE
    headers.set("content-disposition", "inline");

    return new NextResponse(respuesta.body, { status: 200, headers });
  } catch {
    return NextResponse.json(
      { message: "No se pudo descargar el adjunto." },
      { status: 401 },
    );
  }
}