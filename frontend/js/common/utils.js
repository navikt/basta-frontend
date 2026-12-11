const NO_CONTENT = 204

export const resolveOrigin = () => {
  const url = new URL(window.location.href)
  return url.origin
}

export const getUrl = (url) => {
  // Small fix so js can fetch data regardless of current browser url
  const origin = resolveOrigin()
  const init = {
    credentials: 'include',
    method: 'GET',
  }
  return fetch(`${origin}${url}`, init).then(async (res) => {
    if (res.status === 401) {
      window.dispatchEvent(new Event('basta:session-expired'))
    }

    if (res.status === NO_CONTENT) {
      return []
    }

    if (res.ok) {
      const json = res.json().then((json) => {
        return json
      })
      return json
    } else {
      const errorMessage = await res.text()
      throw `${errorMessage} ( ${res.status} )`
    }
  })
}

export const postForm = (url, form) => {
  return submitForm(url, 'POST', form)
}

export const putForm = (url, form) => {
  return submitForm(url, 'PUT', form)
}

const submitForm = (url, method, form) => {
  let headers = { 'Content-Type': 'application/json' }

  return fetch(url, {
    headers,
    credentials: 'include',
    method: `${method}`,
    mode: 'cors',
    body: JSON.stringify(form),
  }).then(async (res) => {
    if (res.status === 401) {
      window.dispatchEvent(new Event('basta:session-expired'))
    }

    if (res.ok) {
      const body = await res.text()

      if (body.trim()) {
        return JSON.parse(body)
      }

      const location = res.headers.get('location')
      if (location) {
        const pathname = new URL(location, res.url || new URL(url, window.location.href)).pathname
        const match = pathname.match(/^\/rest\/orders\/([^/]+)\/?$/)
        if (match) {
          return { orderId: match[1] }
        }
      }
      return ''
    } else {
      const errorMessage = await res.text()
      throw `Error posting form ${errorMessage} ( ${res.status} ${res.statusText} )`
    }
  })
}

export const isAvailable = (access, roles) => {
  if (!access) return true
  let validAccess = false
  roles.forEach((role) => {
    if (access.includes(role)) {
      validAccess = true
    }
  })
  return validAccess
}
