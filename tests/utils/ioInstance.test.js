import { getIO, setIO } from '../../src/utils/ioInstance.js'

describe('ioInstance utils', () => {
  test('getIO returns null before initialization', () => {
    setIO(null)

    expect(getIO()).toBeNull()
  })

  test('setIO stores and returns the provided instance', () => {
    const fakeIo = { emit: () => {} }

    setIO(fakeIo)

    expect(getIO()).toBe(fakeIo)
  })
})
