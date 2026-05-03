import { jest } from '@jest/globals'
import { authenticateToken, refreshTokenMiddleware } from '../../src/middleware/auth.js'
import { generateToken } from '../../src/utils/tokenUtils.js'
import { createMockResponse } from '../helpers/mockResponse.js'

describe('auth middleware', () => {
  test('authenticateToken returns 401 when authorization header is missing', () => {
    const request = { headers: {} }
    const response = createMockResponse()
    const next = jest.fn()

    authenticateToken(request, response, next)

    expect(response.statusCode).toBe(401)
    expect(response.body).toEqual({ error: 'Access token is required' })
    expect(next).not.toHaveBeenCalled()
  })

  test('authenticateToken returns 403 when token is invalid', () => {
    const request = { headers: { authorization: 'Bearer invalid-token' } }
    const response = createMockResponse()
    const next = jest.fn()

    authenticateToken(request, response, next)

    expect(response.statusCode).toBe(403)
    expect(response.body).toEqual({ error: 'Invalid or expired token' })
    expect(next).not.toHaveBeenCalled()
  })

  test('authenticateToken stores userId and calls next for valid token', () => {
    const token = generateToken('user-123', 'access')
    const request = { headers: { authorization: `Bearer ${token}` } }
    const response = createMockResponse()
    const next = jest.fn()

    authenticateToken(request, response, next)

    expect(request.userId).toBe('user-123')
    expect(next).toHaveBeenCalledTimes(1)
    expect(response.statusCode).toBeNull()
  })

  test('refreshTokenMiddleware returns 401 when refresh token is missing', () => {
    const request = { body: {} }
    const response = createMockResponse()
    const next = jest.fn()

    refreshTokenMiddleware(request, response, next)

    expect(response.statusCode).toBe(401)
    expect(response.body).toEqual({ error: 'Refresh token is required' })
    expect(next).not.toHaveBeenCalled()
  })

  test('refreshTokenMiddleware returns 403 when refresh token is invalid', () => {
    const request = { body: { refreshToken: 'invalid-refresh-token' } }
    const response = createMockResponse()
    const next = jest.fn()

    refreshTokenMiddleware(request, response, next)

    expect(response.statusCode).toBe(403)
    expect(response.body).toEqual({ error: 'Invalid or expired refresh token' })
    expect(next).not.toHaveBeenCalled()
  })

  test('refreshTokenMiddleware stores userId and calls next for valid refresh token', () => {
    const refreshToken = generateToken('user-456', 'refresh')
    const request = { body: { refreshToken } }
    const response = createMockResponse()
    const next = jest.fn()

    refreshTokenMiddleware(request, response, next)

    expect(request.userId).toBe('user-456')
    expect(next).toHaveBeenCalledTimes(1)
    expect(response.statusCode).toBeNull()
  })
})
