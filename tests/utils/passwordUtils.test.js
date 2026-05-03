import { comparePassword, hashPassword } from '../../src/utils/passwordUtils.js'

describe('passwordUtils', () => {
  test('hashPassword returns a bcrypt hash and comparePassword validates it', async () => {
    const password = 'super-secret-password'
    const hash = await hashPassword(password)

    expect(hash).not.toBe(password)
    expect(hash.startsWith('$2')).toBe(true)
    await expect(comparePassword(password, hash)).resolves.toBe(true)
  })

  test('comparePassword returns false for a different password', async () => {
    const hash = await hashPassword('correct-password')

    await expect(comparePassword('wrong-password', hash)).resolves.toBe(false)
  })
})
