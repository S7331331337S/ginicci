/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["border-beam"],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
