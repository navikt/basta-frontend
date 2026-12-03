/** @jest-environment node */
const http = require('node:http')
const express = require('express')

jest.mock('./startApp', () => ({ startApp: jest.fn() }))
let mockProxyTarget
jest.mock('http-proxy-middleware', () => {
  const { createProxyMiddleware } = jest.requireActual('http-proxy-middleware')
  return {
    createProxyMiddleware: (options) =>
      createProxyMiddleware({
        ...options,
        ...(mockProxyTarget ? { target: mockProxyTarget } : {}),
      }),
  }
})

process.env.BASTA_BACKEND = 'http://localhost:6996'
const app = require('./server')
const configureProxy = require('../../.proxyrc')

let server
let proxy
let origin

beforeAll(async () => {
  server = http.createServer(app)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  mockProxyTarget = `http://127.0.0.1:${server.address().port}`
  const frontend = express()
  configureProxy(frontend)
  frontend.use((req, res) => res.type('html').send('<html>Frontend</html>'))
  proxy = http.createServer(frontend)
  await new Promise((resolve) => proxy.listen(0, '127.0.0.1', resolve))
  origin = `http://127.0.0.1:${proxy.address().port}`
})

afterAll(async () => {
  await new Promise((resolve) => proxy.close(resolve))
  await new Promise((resolve) => server.close(resolve))
})

it('keeps frontend navigation outside the API proxy', async () => {
  const response = await fetch(`${origin}/create/redhat`)
  expect(response.headers.get('content-type')).toContain('text/html')
  expect(await response.text()).toContain('Frontend')
})

it('serves a mock user profile as JSON without Azure authentication', async () => {
  const response = await fetch(`${origin}/user/profile`)
  expect(response.status).toBe(200)
  expect(response.headers.get('content-type')).toContain('application/json')
  expect(await response.json()).toMatchObject({
    userName: 'mockuser@mockdomain.com',
    roles: expect.arrayContaining(['ROLE_PROD_OPERATIONS', 'ROLE_SUPERUSER']),
  })
})

it.each([
  ['/oauth2/login?redirect=%2Foauth2%2Flogin', '/'],
  ['/oauth2/logout?redirect=%2Flogged-out', '/logged-out'],
])('handles local %s without falling back to the frontend', async (path, redirect) => {
  const response = await fetch(`${origin}${path}`, { redirect: 'manual' })
  expect(response.status).toBe(302)
  expect(response.headers.get('location')).toBe(redirect)
})
