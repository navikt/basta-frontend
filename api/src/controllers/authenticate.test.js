const { ensureAuthenticated } = require('./authenticate')

const request = (headers) => ({
  headers,
  originalUrl: '/orders/123',
  get: (name) => headers[name.toLowerCase()],
})

const response = () => {
  const res = {
    redirect: jest.fn(),
    send: jest.fn(),
  }
  res.status = jest.fn().mockReturnValue(res)
  return res
}

it('allows requests authenticated by the sidecar', () => {
  const next = jest.fn()
  const res = response()
  ensureAuthenticated()(request({ authorization: 'Bearer token' }), res, next)
  expect(next).toHaveBeenCalledTimes(1)
  expect(res.redirect).not.toHaveBeenCalled()
  expect(res.status).not.toHaveBeenCalled()
})

it.each([{ accept: 'text/html' }, { 'sec-fetch-dest': 'document', 'sec-fetch-mode': 'navigate' }])(
  'redirects unauthenticated page navigation to sidecar login',
  (headers) => {
    const res = response()
    ensureAuthenticated()(request(headers), res, jest.fn())
    expect(res.redirect).toHaveBeenCalledWith('/oauth2/login?redirect=%2Forders%2F123')
  },
)

it.each([{}, { accept: '*/*' }, { accept: 'application/json', 'sec-fetch-mode': 'cors' }])(
  'returns 401 for unauthenticated API requests instead of redirecting fetch to login',
  (headers) => {
    const res = response()
    ensureAuthenticated()(request(headers), res, jest.fn())
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.send).toHaveBeenCalledWith('Unauthorized')
    expect(res.redirect).not.toHaveBeenCalled()
  },
)
