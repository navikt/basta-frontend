const { host, port } = require('./config/')

const startServer = (app) => {
  console.log(
    `Starting Basta backend in offline mode NODE_ENV is set to: ${process.env['NODE_ENV']}`,
  )
  app.listen(port, (error) => {
    if (error) {
      console.error(`Unable to start the offline API on port ${port}: ${error.message}`)
      process.exitCode = 1
      return
    }

    console.log(`SERVER HOSTNAME:         ${host}`)
    console.log(`PORT:                    ${port}`)
    console.log(`BASTA_BACKEND:           ${process.env.BASTA_BACKEND}`)
  })
}

exports.startApp = (app) => {
  try {
    startServer(app)
  } catch (err) {
    throw new Error('Error starting express server:', err)
  }
}
