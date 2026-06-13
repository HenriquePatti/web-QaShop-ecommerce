import type { NextConfig } from "next";
import os from "node:os";

/**
 * Next.js 16 bloqueia recursos internos de dev (`/_next/*`) quando a página
 * é aberta por origem diferente de localhost (ex.: http://192.168.x.x:3001).
 * Sem isso, o JS não hidrata e o catálogo fica em skeleton para sempre.
 */
function allowedDevOrigins(): string[] {
  const fromEnv = process.env.ALLOWED_DEV_ORIGINS?.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (fromEnv?.length) return fromEnv;

  const origins = new Set<string>(["127.0.0.1", "localhost"]);
  try {
    for (const nets of Object.values(os.networkInterfaces())) {
      for (const net of nets ?? []) {
        const family = String(net.family);
        if (family !== "IPv4" || net.internal) continue;
        origins.add(net.address);
      }
    }
  } catch {
    // Ambientes restritos (CI/sandbox) podem bloquear networkInterfaces.
  }
  return [...origins];
}

const nextConfig: NextConfig = {
  allowedDevOrigins: allowedDevOrigins(),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "fastly.picsum.photos",
      },
    ],
  },
};

export default nextConfig;
