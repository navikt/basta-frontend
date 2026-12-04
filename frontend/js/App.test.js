import React from 'react'
import { screen } from '@testing-library/react'
import { App } from './App'
import { renderWithProviders } from './common/testUtils'

jest.mock('./commonUi/menus/NavUserMenu', () => () => null)

it('shows the public logged-out page without fetching protected initialization data', () => {
  const dispatch = jest.fn()
  renderWithProviders(
    <App
      dispatch={dispatch}
      appReady={false}
      user={{ isUserAuthenticated: false }}
      location={{ pathname: '/logged-out' }}
    />,
  )
  expect(screen.getByRole('heading', { name: 'Signed out of Basta' })).toBeInTheDocument()
  expect(dispatch).not.toHaveBeenCalled()
  expect(screen.getByRole('link', { name: 'Sign in again' })).toHaveAttribute(
    'href',
    '/oauth2/login',
  )
})

it('expires the local user session on a 401 notification and removes the listener on unmount', () => {
  const dispatch = jest.fn()
  const { container, unmount } = renderWithProviders(
    <App
      dispatch={dispatch}
      appReady={true}
      user={{ isUserAuthenticated: false }}
      location={{ pathname: '/orders/123' }}
    />,
  )
  dispatch.mockClear()
  window.dispatchEvent(new Event('basta:session-expired'))
  expect(dispatch).toHaveBeenCalledWith({ type: 'USER_SESSION_EXPIRED' })
  expect(container).toBeEmptyDOMElement()

  unmount()
  dispatch.mockClear()
  window.dispatchEvent(new Event('basta:session-expired'))
  expect(dispatch).not.toHaveBeenCalled()
})

it('shows profile-loading failures without displaying a login screen', () => {
  renderWithProviders(
    <App
      dispatch={jest.fn()}
      appReady={true}
      user={{ isUserAuthenticated: false, requestFailed: true }}
      location={{ pathname: '/' }}
    />,
  )

  expect(screen.getByRole('alert')).toHaveTextContent('Unable to load your user profile')
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
})
