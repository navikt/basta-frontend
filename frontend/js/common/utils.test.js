import { getUrl, isAvailable, postForm } from './utils'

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
