import React from 'react'
import PropTypes from 'prop-types'
import { isAvailable } from '../../common/utils'

export const OrderButtonGroup = (props) => {
  const { label, value, description, alternatives, roles, onChange, disabledValues = [] } = props
  return (
    <div className="formComponentGrid">
      <div className="formComponentField">
        <label htmlFor="">
          <React.Fragment>
            {label}
            {description && description.length > 0 ? (
              <p className="formComponentButtonGroupDescription">{description}</p>
            ) : null}
          </React.Fragment>
        </label>
        <div className="formComponentButtonGroup">
          {alternatives.map((alt, idx) => {
            return isAvailable(alt.access, roles) ? (
              <button
                className={
                  disabledValues.includes(alt.value)
                    ? 'disabled'
                    : alt.value === value
                      ? 'active'
                      : null
                }
                disabled={disabledValues.includes(alt.value)}
                key={idx}
                onClick={() => onChange(alt.value)}
              >
                {alt.label}
              </button>
            ) : (
              <button
                data-tip={'Requires permission: ' + alt.access}
                className={'disabled'}
                key={idx}
              >
                {alt.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
OrderButtonGroup.propTypes = {
  label: PropTypes.string,
  description: PropTypes.string,
  value: PropTypes.string,
  alternatives: PropTypes.array,
  disabledValues: PropTypes.arrayOf(PropTypes.string),
  access: PropTypes.array,
  roles: PropTypes.array,
  onChange: PropTypes.func,
}

export default OrderButtonGroup
