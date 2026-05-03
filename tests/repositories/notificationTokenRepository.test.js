import { jest } from '@jest/globals'
import { DeleteCommand, PutCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'

const sendMock = jest.fn()

jest.unstable_mockModule('../../src/db/dynamodb.js', () => ({
  docClient: {
    send: sendMock,
  },
}))

const { default: notificationTokenRepository } = await import('../../src/repositories/NotificationTokenRepository.js')

describe('NotificationTokenRepository', () => {
  beforeEach(() => {
    sendMock.mockReset()
  })

  test('upsert writes a token item with defaults', async () => {
    sendMock.mockResolvedValueOnce({})

    const item = await notificationTokenRepository.upsert({
      userId: 'user-1',
      token: 'ExponentPushToken[abc]',
    })

    expect(item.userId).toBe('user-1')
    expect(item.token).toBe('ExponentPushToken[abc]')
    expect(item.platform).toBe('expo')
    expect(item.enabled).toBe(true)
    expect(item.createdAt).toEqual(expect.any(Number))
    expect(sendMock).toHaveBeenCalledTimes(1)

    const command = sendMock.mock.calls[0][0]
    expect(command).toBeInstanceOf(PutCommand)
    expect(command.input.TableName).toBe('tixchat-notification-tokens')
    expect(command.input.Item.userId).toBe('user-1')
  })

  test('delete removes token with userId condition', async () => {
    sendMock.mockResolvedValueOnce({})

    const result = await notificationTokenRepository.delete('ExponentPushToken[abc]', 'user-1')

    expect(result).toBe(true)
    const command = sendMock.mock.calls[0][0]
    expect(command).toBeInstanceOf(DeleteCommand)
    expect(command.input.Key).toEqual({ token: 'ExponentPushToken[abc]' })
    expect(command.input.ExpressionAttributeValues).toEqual({ ':userId': 'user-1' })
  })

  test('disable updates enabled flag to false', async () => {
    sendMock.mockResolvedValueOnce({})

    const result = await notificationTokenRepository.disable('ExponentPushToken[abc]')

    expect(result).toBe(true)
    const command = sendMock.mock.calls[0][0]
    expect(command).toBeInstanceOf(UpdateCommand)
    expect(command.input.Key).toEqual({ token: 'ExponentPushToken[abc]' })
    expect(command.input.ExpressionAttributeValues[':enabled']).toBe(false)
  })

  test('findEnabledByUserIds returns empty list for empty input', async () => {
    const result = await notificationTokenRepository.findEnabledByUserIds([])

    expect(result).toEqual([])
    expect(sendMock).not.toHaveBeenCalled()
  })

  test('findEnabledByUserIds filters paginated scan results by requested user ids', async () => {
    sendMock
      .mockResolvedValueOnce({
        Items: [
          { token: 't-1', userId: 'user-1', enabled: true },
          { token: 't-2', userId: 'user-3', enabled: true },
        ],
        LastEvaluatedKey: { token: 't-2' },
      })
      .mockResolvedValueOnce({
        Items: [
          { token: 't-3', userId: 'user-2', enabled: true },
          { token: 't-4', userId: 'user-4', enabled: true },
        ],
      })

    const result = await notificationTokenRepository.findEnabledByUserIds(['user-1', 'user-2'])

    expect(result).toEqual([
      { token: 't-1', userId: 'user-1', enabled: true },
      { token: 't-3', userId: 'user-2', enabled: true },
    ])
    expect(sendMock).toHaveBeenCalledTimes(2)
    expect(sendMock.mock.calls[0][0]).toBeInstanceOf(ScanCommand)
    expect(sendMock.mock.calls[1][0].input.ExclusiveStartKey).toEqual({ token: 't-2' })
  })
})
