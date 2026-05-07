/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ['*.janeway.replit.dev', '*.replit.dev', '*.repl.co'],
}

export default nextConfig
