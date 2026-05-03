import { generateToken, generateTokens, verifyToken } from '../../src/utils/tokenUtils.js'

describe('tokenUtils', () => {
  test('generateToken creates a valid access token', () => {
    const token = generateToken('user-123')
    const decoded = verifyToken(token)

    expect(typeof token).toBe('string')
    expect(decoded.userId).toBe('user-123')
    expect(decoded.type).toBe('access')
  })

  test('generateTokens creates both access and refresh tokens', () => {
    const tokens = generateTokens('user-456')

    expect(tokens).toEqual({
      accessToken: expect.any(String),
      refreshToken: expect.any(String),
    })

    expect(verifyToken(tokens.accessToken)?.type).toBe('access')
    expect(verifyToken(tokens.refreshToken, 'refresh')?.type).toBe('refresh')
  })

  test('verifyToken returns null for invalid token', () => {
    expect(verifyToken('not-a-real-token')).toBeNull()
  })
})
