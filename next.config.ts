import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow ngrok tunnels and any external origin to access the dev server.
  // This is safe for local development/demo testing only.
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "*.ngrok.io",
  ],
};

export default nextConfig;
