import { jest } from '@jest/globals'
import { errorHandler, notFoundHandler } from '../../src/middleware/errorHandler.js'
import { createMockResponse } from '../helpers/mockResponse.js'

describe('errorHandler middleware', () => {
  test.each([
    [
      'handles validation errors',
      {
        name: 'ValidationError',
        details: [{ message: 'Invalid payload' }],
      },
      400,
      {
        error: 'Validation error',
        details: [{ message: 'Invalid payload' }],
      },
    ],
    [
      'handles duplicate field errors',
      { code: 11000 },
      409,
      {
        error: 'Duplicate field value entered',
      },
    ],
    [
      'handles invalid jwt errors',
      { name: 'JsonWebTokenError' },
      403,
      {
        error: 'Invalid token',
      },
    ],
    [
      'handles expired jwt errors',
      { name: 'TokenExpiredError' },
      403,
      {
        error: 'Token expired',
      },
    ],
    [
      'handles generic errors with custom status',
      { status: 418, message: 'Custom failure' },
      418,
      {
        error: 'Custom failure',
      },
    ],
  ])('%s', (_, error, expectedStatus, expectedBody) => {
    const response = createMockResponse()

    errorHandler(error, {}, response, jest.fn())

    expect(response.statusCode).toBe(expectedStatus)
    expect(response.body).toEqual(expectedBody)
  })

  test('notFoundHandler returns 404 payload', () => {
    const response = createMockResponse()

    notFoundHandler({}, response)

    expect(response.statusCode).toBe(404)
    expect(response.body).toEqual({
      error: 'Route not found',
    })
  })
})
