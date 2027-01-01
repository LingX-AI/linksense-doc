// Only preloaded by verify:server. The Docker build must work without GitHub.
const transport = globalThis.fetch
globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input)
  if (url !== 'https://api.github.com/repos/LingX-AI/linksense/releases/latest')
    return transport(input, init)
  return Response.json({
    tag_name: 'v0.4.0',
    name: 'LinkSense v0.4.0',
    body: null,
    draft: false,
    prerelease: false,
    published_at: '2026-02-01T11:00:00.000Z',
    html_url: 'https://github.com/LingX-AI/linksense/releases/tag/v0.4.0',
  })
}
