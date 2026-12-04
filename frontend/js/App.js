import React, { Component } from 'react'
import { Routes } from './routes'
import { connect } from 'react-redux'
import PropTypes from 'prop-types'
import NavMenuSmall from './commonUi/menus/NavMenuSmall'
import history from './common/history'
import { withRouter } from './common/withRouter'
import { initializeApplication, userLogout } from './common/actionCreators'
import { closeNavMenu, toggleNavMenu } from './commonUi/menus/actionCreators'
import { getOrderHistory } from './history/actionCreators'
import NavMenu from './commonUi/menus/NavMenu'
import NavUserMenu from './commonUi/menus/NavUserMenu'
import Services from './common/components/Services'
import ActiveNotificationsList from './notifications/ActiveNotificationsList'
import moment from 'moment'
import { USER_SESSION_EXPIRED } from './actionTypes'

export class App extends Component {
  navigate(location) {
    if (location === 'History') location = '/'
    history.push(location.toLowerCase())
  }

  componentDidMount() {
    const { dispatch } = this.props
    this.handleSessionExpired = () => dispatch({ type: USER_SESSION_EXPIRED })
    window.addEventListener('basta:session-expired', this.handleSessionExpired)
    moment.locale('no-nb')
    if (this.props.location.pathname !== '/logged-out') {
      dispatch(initializeApplication())
    }
  }

  componentWillUnmount() {
    window.removeEventListener('basta:session-expired', this.handleSessionExpired)
  }

  componentDidUpdate(prevProps, prevState) {
    const { dispatch, user } = this.props
    if (prevProps.user.isUserAuthenticated !== user.isUserAuthenticated && user.isUserAuthenticated)
      dispatch(getOrderHistory())
  }

  render() {
    const { appReady, user, dispatch, location } = this.props

    if (location.pathname === '/logged-out') {
      return (
        <main>
          <h1>Signed out of Basta</h1>
          <a href="/oauth2/login">Sign in again</a>
        </main>
      )
    }

    if (!appReady || !user.isUserAuthenticated) {
      return user.requestFailed ? (
        <main role="alert">
          Unable to load your user profile. Check that the API is available, then refresh the page.
        </main>
      ) : null
    }

    return (
      <div className="wrapper" onClick={() => this.setState({ time: 0 })}>
        <header>
          <div className="navBasta">
            <div className="navBrand" onClick={() => history.push('/')}>
              <span className="fa-stack fa-2x navLogo">
                <i className="fa fa-circle fa-stack-2x" />
                <i className="fa fa-cubes fa-stack-1x fa-inverse" />
              </span>
            </div>
          </div>

          <NavMenu />
          <div className="navMenuRight">
            <NavUserMenu user={user} userLogout={userLogout} dispatch={dispatch} />
          </div>
        </header>

        <nav>
          <div className="mobileMenu">
            <NavUserMenu user={user} userLogout={userLogout} dispatch={dispatch} />
            <div className="navButton" onClick={() => this.props.dispatch(toggleNavMenu())}>
              <i className="fa fa-bars fa-2x navSmallButton" />
            </div>
          </div>
        </nav>
        <div className="navRight" />
        <main onClick={() => this.props.dispatch(closeNavMenu())}>
          <Services />
          <NavMenuSmall />
          <ActiveNotificationsList />
          <Routes />
        </main>
      </div>
    )
  }
}

App.propTypes = {
  dispatch: PropTypes.func,
  user: PropTypes.object,
  appReady: PropTypes.bool.isRequired,
}

const mapStateToProps = (state) => {
  return {
    user: state.user,
    appReady: state.initialize.appReady,
  }
}

export default withRouter(connect(mapStateToProps)(App))
