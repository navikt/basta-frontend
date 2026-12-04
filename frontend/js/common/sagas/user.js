import { takeEvery, takeLeading, put, call } from 'redux-saga/effects'
import { getUrl } from '../utils'
import {
  USER_PROFILE_REQUEST,
  USER_PROFILE_FETCHING,
  USER_PROFILE_RECEIVED,
  USER_PROFILE_REQUEST_FAILED,
  USER_LOGOUT,
  USER_SESSION_EXPIRED,
} from '../../actionTypes'

export function* fetchUserProfile() {
  let value = ''
  yield put({ type: USER_PROFILE_FETCHING })
  try {
    value = yield call(getUrl, '/user/profile')
    yield put({ type: USER_PROFILE_RECEIVED, value })
  } catch (err) {
    yield put({ type: USER_PROFILE_REQUEST_FAILED, err })
  }
}

export function* logoutUser() {
  try {
    yield call([window.location, 'assign'], '/oauth2/logout?redirect=%2Flogged-out')
  } catch (err) {
    yield put({ type: USER_PROFILE_REQUEST_FAILED, err })
  }
}

export function* loginUser() {
  const { pathname, search, hash } = window.location

  if (/^\/oauth2(?:\/|$)/.test(pathname)) {
    yield put({
      type: USER_PROFILE_REQUEST_FAILED,
      err: 'Authentication is unavailable. For local development, run the offline API.',
    })
    return
  }

  const redirect =
    pathname === '/logged-out' || /^\/login(?:\/|$)/.test(pathname)
      ? '/'
      : `${pathname}${search}${hash}`
  yield call([window.location, 'replace'], `/oauth2/login?redirect=${encodeURIComponent(redirect)}`)
}

export function* watchUser() {
  yield takeEvery(USER_PROFILE_REQUEST, fetchUserProfile)
  yield takeEvery(USER_LOGOUT, logoutUser)
  yield takeLeading(USER_SESSION_EXPIRED, loginUser)
}
