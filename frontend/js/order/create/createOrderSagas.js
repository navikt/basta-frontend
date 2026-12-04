import history from '../../common/history'
import { takeEvery, put, call } from 'redux-saga/effects'
import { getUrl, postForm } from '../../common/utils'
import {
  SUBMIT_FORM,
  FORM_SUBMITTING,
  FORM_SUBMIT_SUCCESSFUL,
  FORM_SUBMIT_FAILED,
  STATUSLOG_REQUEST,
  STATUSLOG_FETCHING,
  STATUSLOG_RECEIVED,
  STATUSLOG_REQUEST_FAILED,
  ORDER_REQUEST,
  ORDER_FETCHING,
  ORDER_RECEIVED,
  ORDER_REQUEST_FAILED,
  HISTORY_REQUEST,
} from '../../actionTypes'

export function* submitServerOrderForm(action) {}

export function* submitForm(action) {
  let value = ''
  yield put({ type: FORM_SUBMITTING })

  const apiPath = action.apiPath

  try {
    if (['u', 't'].includes(action.orders.environmentClass)) {
      throw 'Creating orders in Development and Test is disabled.'
    }

    value = yield call(postForm, apiPath, action.orders)

    const orderId = value?.id ?? value?.orderId ?? value
    if (!['string', 'number'].includes(typeof orderId) || String(orderId).trim() === '') {
      throw 'The order was submitted, but no order ID was returned. Check order history before submitting again.'
    }

    yield put({ type: FORM_SUBMIT_SUCCESSFUL, value })
    yield history.push(`/orders/${orderId}`)
    yield put({ type: HISTORY_REQUEST })
  } catch (error) {
    yield put({ type: FORM_SUBMIT_FAILED, error })
  }
}

export function* getStatusLog(action) {
  try {
    yield put({ type: STATUSLOG_FETCHING })
    const value = yield call(getUrl, `/rest/orders/${action.orderId}/statuslog`)
    yield put({ type: STATUSLOG_RECEIVED, value })
  } catch (error) {
    yield put({ type: STATUSLOG_REQUEST_FAILED, error })
  }
}

export function* getOrderDetails(action) {
  try {
    yield put({ type: ORDER_FETCHING })
    const value = yield call(getUrl, `/rest/orders/${action.orderId}`)
    yield put({ type: ORDER_RECEIVED, value })
  } catch (error) {
    yield put({ type: ORDER_REQUEST_FAILED, error })
  }
}

export function* watchOrder() {
  yield takeEvery(SUBMIT_FORM, submitForm)
  yield takeEvery(ORDER_REQUEST, getOrderDetails)
  yield takeEvery(STATUSLOG_REQUEST, getStatusLog)
}
