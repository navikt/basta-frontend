import { getUrl, isAvailable, postForm, putForm } from './utils'

describe('form response handling', () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
  })

  it.each([
    ['POST', postForm],
    ['PUT', putForm],
  ])('reads an order ID from an empty %s response with Location', async (method, request) => {
    global.fetch = jest.fn().mockResolvedValue({
      status: 201,
      ok: true,
      text: async () => '',
      headers: {
        get: (name) =>
          name === 'location' ? 'https://basta.prod-fss-pub.nais.io/rest/orders/42960' : null,
      },
    })

    await expect(request('/rest/vm/orders/linux', {})).resolves.toEqual({ orderId: '42960' })
  })

  it('supports a root-relative Location header', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      status: 201,
      ok: true,
      text: async () => '',
      headers: { get: (name) => (name === 'location' ? '/rest/orders/42960' : null) },
    })

    await expect(postForm('/rest/vm/orders/linux', {})).resolves.toEqual({ orderId: '42960' })
  })

  it.each([
    ['the response URL', 'https://example.test/rest/orders/adgroups', '/rest/vm/orders/linux'],
    ['the request URL when the response URL is empty', '', '/rest/orders/adgroups'],
  ])(
    'resolves a path-relative Location header against %s',
    async (_base, responseUrl, requestUrl) => {
      global.fetch = jest.fn().mockResolvedValue({
        status: 201,
        ok: true,
        url: responseUrl,
        text: async () => '',
        headers: { get: (name) => (name === 'location' ? '42960' : null) },
      })

      await expect(postForm(requestUrl, {})).resolves.toEqual({ orderId: '42960' })
    },
  )

  it('reads JSON without requiring Content-Length and prefers it over Location', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      status: 201,
      ok: true,
      text: async () => '{"id":6969}',
      headers: { get: (name) => (name === 'location' ? '/rest/orders/42960' : null) },
    })

    await expect(postForm('/rest/vm/orders/linux', {})).resolves.toEqual({ id: 6969 })
  })

  it.each([null, '/rest/system/notifications/123'])(
    'preserves empty non-order responses with Location %p',
    async (location) => {
      global.fetch = jest.fn().mockResolvedValue({
        status: 204,
        ok: true,
        text: async () => '',
        headers: { get: () => location },
      })

      await expect(postForm('/rest/system/notifications/create', {})).resolves.toBe('')
    },
  )
})

describe('isAvailable function', () => {
  const roles = ['ROLE1']
  const noAccess = ['NOMATCH']
  const access = ['ROLE1', 'ROLE2']
  const multipleRoles = ['ROLE1', 'ANOTHER']

  it('should return true if no access is required', () => {
    expect(isAvailable(undefined, roles)).toBeTruthy()
  })

  describe('expired sessions', () => {
    const originalFetch = global.fetch

    afterEach(() => {
      global.fetch = originalFetch
      jest.restoreAllMocks()
    })

    it.each([
      ['GET', () => getUrl('/user/profile')],
      ['POST', () => postForm('/rest/vm/orders/linux', {})],
    ])('notifies the app when a %s request returns 401', async (method, request) => {
      global.fetch = jest.fn().mockResolvedValue({
        status: 401,
        ok: false,
        statusText: 'Unauthorized',
        text: async () => 'Unauthorized',
      })
      const dispatchEvent = jest.spyOn(window, 'dispatchEvent')

      await expect(request()).rejects.toContain('401')
      expect(dispatchEvent).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'basta:session-expired' }),
      )
      expect(global.fetch).toHaveBeenCalledTimes(1)
    })

    it('does not expire the session for a permission failure', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        status: 403,
        ok: false,
        text: async () => 'Forbidden',
      })
      const dispatchEvent = jest.spyOn(window, 'dispatchEvent')

      await expect(getUrl('/rest/orders')).rejects.toContain('403')
      expect(dispatchEvent).not.toHaveBeenCalled()
    })
  })
  it('should return false if no match between roles and access', () => {
    expect(isAvailable(noAccess, roles)).toBeFalsy()
  })
  it('should return true if either access match role', () => {
    expect(isAvailable(access, roles)).toBeTruthy()
  })
  it('should return true if either role match access', () => {
    expect(isAvailable(access, multipleRoles))
  })
})
