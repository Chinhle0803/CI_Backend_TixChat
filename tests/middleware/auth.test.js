import { jest } from '@jest/globals'
import { authenticateToken, refreshTokenMiddleware } from '../../src/middleware/auth.js'
import { generateToken } from '../../src/utils/tokenUtils.js'
import { createMockResponse } from '../helpers/mockResponse.js'

describe('auth middleware', () => {
  test.each([
    [
      'authenticateToken returns 401 when authorization header is missing',
      { headers: {} },
      401,
      { error: 'Access token is required' },
    ],
    [
      'authenticateToken returns 403 when token is invalid',
      { headers: { authorization: 'Bearer invalid-token' } },
      403,
      { error: 'Invalid or expired token' },
    ],
  ])('%s', (_, request, expectedStatus, expectedBody) => {
    const response = createMockResponse()
    const next = jest.fn()

    authenticateToken(request, response, next)

    expect(response.statusCode).toBe(expectedStatus)
    expect(response.body).toEqual(expectedBody)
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

  test.each([
    [
      'refreshTokenMiddleware returns 401 when refresh token is missing',
      { body: {} },
      401,
      { error: 'Refresh token is required' },
    ],
    [
      'refreshTokenMiddleware returns 403 when refresh token is invalid',
      { body: { refreshToken: 'invalid-refresh-token' } },
      403,
      { error: 'Invalid or expired refresh token' },
    ],
  ])('%s', (_, request, expectedStatus, expectedBody) => {
    const response = createMockResponse()
    const next = jest.fn()

    refreshTokenMiddleware(request, response, next)

    expect(response.statusCode).toBe(expectedStatus)
    expect(response.body).toEqual(expectedBody)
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
