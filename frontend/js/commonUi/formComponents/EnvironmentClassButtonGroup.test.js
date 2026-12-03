import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { EnvironmentClassButtonGroup } from './EnvironmentClassButtonGroup'

it('disables Development and Test for create while retaining production permissions', () => {
  const onChange = jest.fn()
  render(
    <EnvironmentClassButtonGroup
      user={{ userProfile: { roles: [] } }}
      value="q"
      disabledValues={['u', 't']}
      onChange={onChange}
    />,
  )

  for (const name of ['Development', 'Test']) {
    expect(screen.getByRole('button', { name })).toBeDisabled()
  }
  expect(screen.getByRole('button', { name: 'PreProd' })).toHaveClass('active')
  fireEvent.click(screen.getByRole('button', { name: 'Production' }))
  expect(onChange).not.toHaveBeenCalled()
})

it('keeps all environment classes selectable for authorized Operations users', () => {
  const onChange = jest.fn()
  render(
    <EnvironmentClassButtonGroup
      user={{ userProfile: { roles: ['ROLE_PROD_OPERATIONS'] } }}
      value="u"
      onChange={onChange}
    />,
  )

  for (const [name, value] of [
    ['Development', 'u'],
    ['Test', 't'],
    ['PreProd', 'q'],
    ['Production', 'p'],
  ]) {
    fireEvent.click(screen.getByRole('button', { name }))
    expect(onChange).toHaveBeenLastCalledWith(value)
  }
})
