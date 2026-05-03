import { User } from '../../src/models/User.js'

describe('User model', () => {
  test('constructor applies defaults for optional fields', () => {
    const user = new User({
      userId: 'user-1',
      username: 'tester01',
      email: 'tester@example.com',
      password: 'hashed-password',
      fullName: 'Test User',
    })

    expect(user.avatar).toBeNull()
    expect(user.bio).toBe('')
    expect(user.isOnline).toBe(false)
    expect(user.friends).toEqual([])
    expect(user.blockedUsers).toEqual([])
    expect(typeof user.createdAt).toBe('string')
    expect(typeof user.updatedAt).toBe('string')
  })

  test('validate accepts a valid user payload', () => {
    const result = User.validate({
      username: 'tester01',
      email: 'tester@example.com',
      password: 'secret123',
      fullName: 'Test User',
      bio: 'hello world',
    })

    expect(result).toEqual({
      isValid: true,
      errors: [],
    })
  })

  test('validate returns multiple errors for invalid payload', () => {
    const result = User.validate({
      username: 'ab',
      email: 'invalid-email',
      password: '123',
      fullName: '',
      bio: 'a'.repeat(501),
    })

    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Username must be between 3 and 30 characters')
    expect(result.errors).toContain('Invalid email format')
    expect(result.errors).toContain('Password must be at least 6 characters')
    expect(result.errors).toContain('Full name is required')
    expect(result.errors).toContain('Bio must not exceed 500 characters')
  })

  test('toDynamoDB returns a serializable object and fromDynamoDB recreates the model', () => {
    const user = new User({
      userId: 'user-2',
      username: 'tester02',
      email: 'tester02@example.com',
      password: 'hashed-password',
      fullName: 'Another User',
      avatar: 'https://example.com/avatar.png',
      bio: 'Bio text',
      isOnline: true,
      friends: ['friend-1'],
      blockedUsers: ['blocked-1'],
      isEmailVerified: true,
    })

    const serialized = user.toDynamoDB()
    const hydrated = User.fromDynamoDB(serialized)

    expect(serialized.userId).toBe('user-2')
    expect(serialized.isEmailVerified).toBe(true)
    expect(hydrated).toBeInstanceOf(User)
    expect(hydrated.username).toBe('tester02')
    expect(hydrated.avatar).toBe('https://example.com/avatar.png')
    expect(hydrated.friends).toEqual(['friend-1'])
  })
})
