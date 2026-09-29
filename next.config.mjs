import { withWorkflow } from "workflow/next"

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

// Workflow endpoints require a configured Workflow service credential. The app's
// cron handlers already fall back to inline jobs, so keep the main app deployable
// until Workflows is explicitly enabled for this project.
export default process.env.ENABLE_VERCEL_WORKFLOWS === "true" ? withWorkflow(nextConfig) : nextConfig
