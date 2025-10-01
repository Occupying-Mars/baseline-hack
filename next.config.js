/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['convex'],
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
}

module.exports = nextConfig
