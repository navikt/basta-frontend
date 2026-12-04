import React from 'react'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../common/testUtils'
import { Create } from './Create'

describe('Order filter function', () => {
  const user = {
    userProfile: {
      userName: 'mockusername',
      firstName: 'mock',
      lastName: 'name',
      displayName: 'Mock User',
      roles: ['ROLE1', 'ROLE2'],
    },
  }

  it('should return a list of all elements without exploding', () => {
    const { container } = renderWithProviders(<Create user={user} />)
    expect(container).toBeTruthy()
  })

  it('disables Devillo Tools even for users with elevated permissions', () => {
    renderWithProviders(
      <Create
        user={{
          userProfile: { roles: ['ROLE_SUPERUSER', 'ROLE_PROD_OPERATIONS'] },
        }}
      />,
    )

    expect(screen.getByText('Devillo Tools').closest('.orderCard')).toHaveClass('disabled')
    expect(screen.getByText('Devillo Tools').closest('a')).toBeNull()
  })
})
