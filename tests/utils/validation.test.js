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

  test.each([
    [
      'loginValidation rejects malformed email',
      () =>
        loginValidation({
          email: 'not-an-email',
          password: 'secret123',
        }),
      undefined,
    ],
    [
      'updateProfileValidation requires at least one field',
      () => updateProfileValidation({}),
      undefined,
    ],
    [
      'createConversationValidation requires group name for group conversations',
      () =>
        createConversationValidation({
          type: 'group',
          participantIds: ['user-1', 'user-2'],
        }),
      undefined,
    ],
    [
      'sendMessageValidation rejects oversized content',
      () =>
        sendMessageValidation({
          conversationId: 'conversation-1',
          content: 'a'.repeat(5001),
        }),
      'Message must not exceed 5000 characters',
    ],
    [
      'resetPasswordValidation rejects mismatched new password confirmation',
      () =>
        resetPasswordValidation({
          email: 'user@example.com',
          token: 'reset-token',
          newPassword: 'new-secret',
          confirmPassword: 'different-secret',
        }),
      'Passwords do not match',
    ],
  ])('%s', (_, runValidation, expectedMessage) => {
    const result = runValidation()

    expect(result.error).toBeDefined()
    if (expectedMessage) {
      expect(result.error.details[0].message).toBe(expectedMessage)
    }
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
