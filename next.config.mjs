import { createMDX } from 'fumadocs-mdx/next'
import { readFileSync } from 'node:fs'

const withMDX = createMDX()

export default withMDX({
  output: 'standalone',
  async redirects() {
    return readFileSync('public/_redirects', 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((line) => {
        const [source, destination, status] = line.split(/\s+/)
        return {
          source: source.replace('/*', '/:splat+'),
          destination: destination.replace(':splat', ':splat*/'),
          statusCode: Number(status),
        }
      })
  },
  async headers() {
    return ['/api/search/', '/api/search-index/:lang/'].map((source) => ({
      source,
      headers: [
        { key: 'Content-Type', value: 'application/json; charset=utf-8' },
        { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
      ],
    }))
  },
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  experimental: { agentUpgrade: 'security' },
})
