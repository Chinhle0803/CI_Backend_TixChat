import {
  changePasswordValidation,
  createConversationValidation,
  loginValidation,
  registerValidation,
  resetPasswordValidation,
  sendMessageValidation,
  updateProfileValidation,
} from '../../src/utils/validation.js'

describe('validation utils', () => {
  test('registerValidation accepts a valid registration payload', () => {
    const result = registerValidation({
      username: 'user123',
      email: 'user@example.com',
      password: 'secret123',
      confirmPassword: 'secret123',
      fullName: 'Test User',
    })

    expect(result.error).toBeUndefined()
  })

  test('registerValidation rejects mismatched passwords', () => {
    const result = registerValidation({
      username: 'user123',
      email: 'user@example.com',
      password: 'secret123',
      confirmPassword: 'different123',
      fullName: 'Test User',
    })

    expect(result.error).toBeDefined()
    expect(result.error.details[0].message).toBe('Passwords do not match')
  })

  test('loginValidation rejects malformed email', () => {
    const result = loginValidation({
      email: 'not-an-email',
      password: 'secret123',
    })

    expect(result.error).toBeDefined()
  })

  test('updateProfileValidation requires at least one field', () => {
    const result = updateProfileValidation({})

    expect(result.error).toBeDefined()
  })

  test('createConversationValidation requires group name for group conversations', () => {
    const result = createConversationValidation({
      type: 'group',
      participantIds: ['user-1', 'user-2'],
    })

    expect(result.error).toBeDefined()
  })

  test('sendMessageValidation rejects oversized content', () => {
    const result = sendMessageValidation({
      conversationId: 'conversation-1',
      content: 'a'.repeat(5001),
    })

    expect(result.error).toBeDefined()
    expect(result.error.details[0].message).toBe('Message must not exceed 5000 characters')
  })

  test('resetPasswordValidation rejects mismatched new password confirmation', () => {
    const result = resetPasswordValidation({
      email: 'user@example.com',
      token: 'reset-token',
      newPassword: 'new-secret',
      confirmPassword: 'different-secret',
    })

    expect(result.error).toBeDefined()
    expect(result.error.details[0].message).toBe('Passwords do not match')
  })

  test('changePasswordValidation accepts a valid payload', () => {
    const result = changePasswordValidation({
      currentPassword: 'old-secret',
      newPassword: 'new-secret',
      confirmPassword: 'new-secret',
    })

    expect(result.error).toBeUndefined()
  })
})
