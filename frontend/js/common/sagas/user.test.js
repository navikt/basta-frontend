import { call } from 'redux-saga/effects'
import { expectSaga } from 'redux-saga-test-plan'
import { fetchUserProfile, loginUser, logoutUser, watchUser } from './user'
import userReducer from '../reducers/user'
import * as matchers from 'redux-saga-test-plan/matchers'
import { throwError } from 'redux-saga-test-plan/providers'
import { getUrl } from '../../common/utils'

it('(Saga - fetchUserProfile) GETs user object and stores it in store ', () => {
  const action = {}
  const value = {
    id: 6969,
  }
  return expectSaga(fetchUserProfile, action)
    .withReducer(userReducer)
    .provide([[matchers.call.fn(getUrl), value]])
    .put({
      type: 'USER_PROFILE_FETCHING',
    })
    .put({
      type: 'USER_PROFILE_RECEIVED',
      value: value,
    })
    .hasFinalState({
      userProfile: { id: 6969 },
      isUserAuthenticated: true,
      isFetching: false,
      requestFailed: false,
      requestStatus: 'User profile lookup successful',
    })
    .run()
})

it('(Sagas - fetchUserProfile) handles errors', () => {
  const action = {}
  const err = Error('error')
  return expectSaga(fetchUserProfile, action)
    .withReducer(userReducer)
    .provide([[matchers.call.fn(getUrl), throwError(err)]])
    .put({
      type: 'USER_PROFILE_FETCHING',
    })
    .put({
      type: 'USER_PROFILE_REQUEST_FAILED',
      err: err,
    })
    .hasFinalState({
      userProfile: {},
      isUserAuthenticated: false,
      isFetching: false,
      requestFailed: true,
      requestStatus: err,
    })
    .run()
})

it('(Saga - logoutUser) navigates to sidecar logout with a public logged-out return page', () => {
  const action = {}
  return expectSaga(logoutUser, action)
    .provide([[matchers.call.fn(window.location.assign), undefined]])
    .call([window.location, 'assign'], '/oauth2/logout?redirect=%2Flogged-out')
    .not.call.fn(getUrl)
    .run()
})

it('(Sagas - logoutUser) handles errors', () => {
  const action = {}
  const err = Error('error')
  return expectSaga(logoutUser, action)
    .withReducer(userReducer)
    .provide([[matchers.call.fn(window.location.assign), throwError(err)]])
    .put({
      type: 'USER_PROFILE_REQUEST_FAILED',
      err: err,
    })
    .hasFinalState({
      userProfile: {},
      isUserAuthenticated: false,
      isFetching: false,
      requestFailed: true,
      requestStatus: err,
    })
    .run()
})

describe('sidecar login', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('navigates directly to the sidecar and preserves the current location', () => {
    window.history.replaceState(null, '', '/orders/123?tab=details#status')
    return expectSaga(loginUser)
      .provide([[matchers.call.fn(window.location.replace), undefined]])
      .call(
        [window.location, 'replace'],
        '/oauth2/login?redirect=%2Forders%2F123%3Ftab%3Ddetails%23status',
      )
      .run()
  })

  it('starts sidecar login when the session expires', () => {
    return expectSaga(watchUser)
      .provide([[matchers.call.fn(window.location.replace), undefined]])
      .dispatch({ type: 'USER_SESSION_EXPIRED' })
      .call([window.location, 'replace'], '/oauth2/login?redirect=%2F')
      .silentRun()
  })

  it.each(['/login', '/login/login/login', '/logged-out'])(
    'returns to the app root rather than %s after reauthentication',
    (pathname) => {
      window.history.replaceState(null, '', pathname)
      return expectSaga(loginUser)
        .provide([[matchers.call.fn(window.location.replace), undefined]])
        .call([window.location, 'replace'], '/oauth2/login?redirect=%2F')
        .run()
    },
  )

  it('does not recursively redirect when the local environment has no sidecar', () => {
    window.history.replaceState(null, '', '/oauth2/login?redirect=%2Foauth2%2Flogin')
    return expectSaga(loginUser)
      .put({
        type: 'USER_PROFILE_REQUEST_FAILED',
        err: 'Authentication is unavailable. For local development, run the offline API.',
      })
      .not.call.fn(window.location.replace)
      .run()
  })
})

////////////////////////////////MOCKS//////////////////////////////////////////////
