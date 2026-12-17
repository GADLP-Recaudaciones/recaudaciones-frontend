import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Permite que los equipos de la LAN usen el servidor de desarrollo y su HMR.
  allowedDevOrigins: ["192.168.189.232"],
  experimental: {
    agentFeedback: true,
    serverActions: { bodySizeLimit: '12mb' },
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  /**
   * Las rutas públicas usan los nombres del diagrama (`/catalogos` y
   * `/aranceles`). Las carpetas físicas siguen en singular para no romper
   * enlaces existentes; el rewrite mantiene ambas URLs funcionando.
   */
  async rewrites() {
    return [
      { source: "/catalogos", destination: "/catalogo" },
      { source: "/catalogos/:path*", destination: "/catalogo/:path*" },
      { source: "/aranceles", destination: "/arancel" },
      { source: "/aranceles/:path*", destination: "/arancel/:path*" },
    ];
  },
};

export default nextConfig;
