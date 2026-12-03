jest.mock('./config/', () => ({ host: 'localhost', port: 8080 }))

const { startApp } = require('./startApp')

it('reports occupied ports instead of logging successful startup', () => {
  const originalExitCode = process.exitCode
  const log = jest.spyOn(console, 'log').mockImplementation(() => {})
  const error = jest.spyOn(console, 'error').mockImplementation(() => {})

  try {
    const app = {
      listen: jest.fn((port, callback) =>
        callback(new Error('EADDRINUSE: address already in use')),
      ),
    }
    startApp(app)

    expect(error).toHaveBeenCalledWith(
      'Unable to start the offline API on port 8080: EADDRINUSE: address already in use',
    )
    expect(process.exitCode).toBe(1)
    expect(log).not.toHaveBeenCalledWith('PORT:                    8080')
  } finally {
    process.exitCode = originalExitCode
    log.mockRestore()
    error.mockRestore()
  }
})
