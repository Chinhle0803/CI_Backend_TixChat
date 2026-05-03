import { createApp } from '../src/app.js'

describe('backend smoke tests', () => {
  let server
  let baseUrl

  beforeAll(async () => {
    const app = createApp()
    server = app.listen(0)

    await new Promise((resolve) => {
      server.once('listening', resolve)
    })

    const address = server.address()
    baseUrl = `http://127.0.0.1:${address.port}`
  })

  afterAll(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error)
          return
        }

        resolve()
      })
    })
  })

  test('GET /health returns OK', async () => {
    const response = await fetch(`${baseUrl}/health`)
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toEqual({ status: 'OK' })
  })

  test('unknown routes return 404', async () => {
    const response = await fetch(`${baseUrl}/api/does-not-exist`)
    const body = await response.json()

    expect(response.status).toBe(404)
    expect(body).toEqual({ error: 'Route not found' })
  })

  test('protected user route requires an access token', async () => {
    const response = await fetch(`${baseUrl}/api/users/profile/current`)
    const body = await response.json()

    expect(response.status).toBe(401)
    expect(body).toEqual({ error: 'Access token is required' })
  })

  test('refresh token route rejects requests without a refresh token', async () => {
    const response = await fetch(`${baseUrl}/api/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    })
    const body = await response.json()

    expect(response.status).toBe(401)
    expect(body).toEqual({ error: 'Refresh token is required' })
  })
})
