import connectDB from './db/connection.js'
import config from './config/index.js'
import { createHttpServer } from './app.js'

// Connect to database and start server
const startServer = async () => {
  try {
    const { httpServer } = createHttpServer()
    await connectDB()

    httpServer.listen(config.port, '0.0.0.0', () => {
      console.log(`
        🚀 Server is running!
        📍 Port: ${config.port}
        🌍 Environment: ${config.nodeEnv}
        💾 Database: AWS DynamoDB (${config.awsRegion})
      `)
    })
  } catch (err) {
    console.error('Failed to start server:', err)
    process.exit(1)
  }
}

if (process.env.NODE_ENV !== 'test') {
  startServer()
}

export { startServer }
