import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describe, expect, it } from 'vitest'
import { createS3Storage } from '@/infrastructure/storage/s3-storage'

const config = {
  endpoint: 'https://acc.r2.cloudflarestorage.com/',
  bucket: 'media',
  region: 'auto',
  accessKeyId: 'AKID',
  secretAccessKey: 'secret',
}

describe('S3 storage', () => {
  it('signs path-style PUT/GET requests and maps 404 to a miss', async () => {
    const seen: Request[] = []
    const objects = new Map<string, Uint8Array>()
    const fetcher = (async (input: string, init?: RequestInit) => {
      const req = new Request(input, init)
      seen.push(req)
      const key = new URL(req.url).pathname
      if (req.method === 'PUT')
        return (objects.set(key, new Uint8Array(await req.arrayBuffer())), new Response(null))
      const body = objects.get(key)
      return body ? new Response(Buffer.from(body)) : new Response(null, { status: 404 })
    }) as typeof fetch
    const s = createS3Storage(config, fetcher)
    await s.put('store 1/m/320.webp', new Uint8Array([1, 2, 3]))
    expect(seen[0]!.url).toBe('https://acc.r2.cloudflarestorage.com/media/store%201/m/320.webp')
    expect(seen[0]!.headers.get('authorization')).toMatch(
      /^AWS4-HMAC-SHA256 Credential=AKID\/\d{8}\/auto\/s3\/aws4_request/,
    )
    expect(await s.get('store 1/m/320.webp')).toEqual(new Uint8Array([1, 2, 3]))
    expect(await s.get('nope')).toBeNull()
  })

  it('sends a photo-sized upload with a Content-Length, as R2 requires', async () => {
    // A real HTTP hop: a streamed (chunked) body is what R2 answers 411 to. Next's server fetch
    // re-sends a Request's body as a stream, so the fetcher here does the same.
    const streaming = ((input: RequestInfo | URL, init?: RequestInit) =>
      input instanceof Request
        ? fetch(input.url, {
            method: input.method,
            headers: input.headers,
            body: input.body,
            duplex: 'half',
          } as RequestInit)
        : fetch(input, init)) as typeof fetch
    const lengths: (string | undefined)[] = []
    const server = createServer((req, res) => {
      lengths.push(req.headers['content-length'])
      req.resume().on('end', () => res.writeHead(req.headers['content-length'] ? 200 : 411).end())
    })
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
    const { port } = server.address() as AddressInfo
    const s = createS3Storage({ ...config, endpoint: `http://127.0.0.1:${port}` }, streaming)
    try {
      await s.put('s/m/1024.webp', new Uint8Array(200_000))
    } finally {
      server.close()
    }
    expect(lengths).toEqual(['200000'])
  })

  it('throws on other failures so uploads report them', async () => {
    const s = createS3Storage(
      config,
      (async () => new Response(null, { status: 403 })) as typeof fetch,
    )
    await expect(s.put('k', new Uint8Array(1))).rejects.toThrow('S3 PUT k failed: 403')
    await expect(s.get('k')).rejects.toThrow('S3 GET k failed: 403')
    expect(createS3Storage(config)).toHaveProperty('get')
  })
})
