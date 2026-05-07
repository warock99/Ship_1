/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: [
    '*.janeway.replit.dev',
    '*.replit.dev',
    '*.repl.co',
    '*.kirk.replit.dev',
    '*.hacker.replit.dev',
    '*.picard.replit.dev',
  ],
}

export default nextConfig
