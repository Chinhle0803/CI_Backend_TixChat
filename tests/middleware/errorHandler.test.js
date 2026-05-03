import { jest } from '@jest/globals'
import { errorHandler, notFoundHandler } from '../../src/middleware/errorHandler.js'
import { createMockResponse } from '../helpers/mockResponse.js'

describe('errorHandler middleware', () => {
  test('handles validation errors', () => {
    const response = createMockResponse()
    const error = {
      name: 'ValidationError',
      details: [{ message: 'Invalid payload' }],
    }

    errorHandler(error, {}, response, jest.fn())

    expect(response.statusCode).toBe(400)
    expect(response.body).toEqual({
      error: 'Validation error',
      details: [{ message: 'Invalid payload' }],
    })
  })

  test('handles duplicate field errors', () => {
    const response = createMockResponse()

    errorHandler({ code: 11000 }, {}, response, jest.fn())

    expect(response.statusCode).toBe(409)
    expect(response.body).toEqual({
      error: 'Duplicate field value entered',
    })
  })

  test('handles invalid jwt errors', () => {
    const response = createMockResponse()

    errorHandler({ name: 'JsonWebTokenError' }, {}, response, jest.fn())

    expect(response.statusCode).toBe(403)
    expect(response.body).toEqual({
      error: 'Invalid token',
    })
  })

  test('handles expired jwt errors', () => {
    const response = createMockResponse()

    errorHandler({ name: 'TokenExpiredError' }, {}, response, jest.fn())

    expect(response.statusCode).toBe(403)
    expect(response.body).toEqual({
      error: 'Token expired',
    })
  })

  test('handles generic errors with custom status', () => {
    const response = createMockResponse()

    errorHandler({ status: 418, message: 'Custom failure' }, {}, response, jest.fn())

    expect(response.statusCode).toBe(418)
    expect(response.body).toEqual({
      error: 'Custom failure',
    })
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
