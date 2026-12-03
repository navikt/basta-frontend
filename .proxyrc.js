const { createProxyMiddleware } = require('http-proxy-middleware')

module.exports = (app) => {
  app.use(
    createProxyMiddleware({
      target: 'http://localhost:8080',
      pathFilter: ['/user/**', '/rest/**', '/oauth2/**'],
    }),
  )
}
