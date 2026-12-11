import { call } from 'redux-saga/effects'
import { expectSaga } from 'redux-saga-test-plan'
import { submitForm, getStatusLog, getOrderDetails } from './create/createOrderSagas'
import orderReducer from '../containers/order/reducers'
import * as matchers from 'redux-saga-test-plan/matchers'
import { throwError } from 'redux-saga-test-plan/providers'
import { getUrl, postForm } from '../common/utils'
import history from '../common/history'

describe('submission redirects', () => {
  let push
  const originalFetch = global.fetch

  beforeEach(() => {
    push = jest.spyOn(history, 'push').mockImplementation(() => {})
  })

  afterEach(() => {
    global.fetch = originalFetch
    jest.restoreAllMocks()
  })

  it('opens the order from a 201 Location response and stores its ID', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      status: 201,
      ok: true,
      text: async () => '',
      headers: {
        get: (name) =>
          name === 'location' ? 'https://basta.prod-fss-pub.nais.io/rest/orders/42960' : null,
      },
    })

    const result = await expectSaga(submitForm, {
      orders: { environmentClass: 'q' },
      apiPath: '/rest/vm/orders/linux',
    })
      .withReducer(orderReducer)
      .put({ type: 'FORM_SUBMITTING' })
      .put({ type: 'FORM_SUBMIT_SUCCESSFUL', value: { orderId: '42960' } })
      .put({ type: 'HISTORY_REQUEST' })
      .run()

    expect(push).toHaveBeenCalledWith('/orders/42960')
    expect(result.storeState.form).toEqual({ submitting: false, id: '42960', error: null })
  })

  it.each([{ id: 6969 }, { orderId: 6969 }, 6969, '6969'])(
    'preserves redirects for JSON responses: %p',
    async (value) => {
      await expectSaga(submitForm, { orders: {}, apiPath: '/rest/orders' })
        .provide([[matchers.call.fn(postForm), value]])
        .put({ type: 'FORM_SUBMIT_SUCCESSFUL', value })
        .run()

      expect(push).toHaveBeenCalledWith('/orders/6969')
    },
  )

  it.each(['', null, {}, { id: '' }])(
    'shows a warning without redirecting when no order ID is returned: %p',
    async (value) => {
      await expectSaga(submitForm, { orders: {}, apiPath: '/rest/orders' })
        .provide([[matchers.call.fn(postForm), value]])
        .put({
          type: 'FORM_SUBMIT_FAILED',
          error:
            'The order was submitted, but no order ID was returned. Check order history before submitting again.',
        })
        .not.put.actionType('FORM_SUBMIT_SUCCESSFUL')
        .run()

      expect(push).not.toHaveBeenCalled()
    },
  )
})

it.each(['u', 't'])('rejects create orders in %s without posting them', (environmentClass) => {
  return expectSaga(submitForm, { orders: { environmentClass }, apiPath: '/rest/vm/orders/linux' })
    .put({
      type: 'FORM_SUBMIT_FAILED',
      error: 'Creating orders in Development and Test is disabled.',
    })
    .not.call.fn(postForm)
    .run()
})

it.each(['q', 'p'])('allows create orders in %s', (environmentClass) => {
  const orders = { environmentClass }
  const apiPath = '/rest/vm/orders/linux'
  return expectSaga(submitForm, { orders, apiPath })
    .provide([[matchers.call.fn(postForm), { id: 6969 }]])
    .call(postForm, apiPath, orders)
    .put({ type: 'FORM_SUBMIT_SUCCESSFUL', value: { id: 6969 } })
    .run()
})

it('(Order view sagas - submitForm) POSTs form and stores response in store', () => {
  const action = {
    key: 'wasnode',
    orders: [],
  }
  const value = {
    id: 6969,
  }
  return expectSaga(submitForm, action)
    .withReducer(orderReducer)
    .provide([[matchers.call.fn(postForm), value]])
    .put({
      type: 'FORM_SUBMITTING',
    })
    .put({
      type: 'FORM_SUBMIT_SUCCESSFUL',
      value: value,
    })
    .hasFinalState({
      form: { submitting: false, id: 6969, error: null },
      details: { fetching: false, data: null, error: null },
      statuslog: { fetching: false, data: null, error: null },
    })
    .run()
})

it('(Order view sagas - submitForm) handles errors', () => {
  const action = {
    key: 'wasnode',
    orders: [],
  }
  const err = Error('error')
  return expectSaga(submitForm, action)
    .withReducer(orderReducer)
    .provide([[matchers.call.fn(postForm), throwError(err)]])
    .put({
      type: 'FORM_SUBMITTING',
    })
    .put({
      type: 'FORM_SUBMIT_FAILED',
      error: err,
    })
    .hasFinalState({
      form: { submitting: false, id: null, error: err },
      details: { fetching: false, data: null, error: null },
      statuslog: { fetching: false, data: null, error: null },
    })
    .run()
})

it('(Order view sagas - getStatusLog) GETs statuslog and stores it in store ', () => {
  const action = {}
  const value = {
    id: 6969,
  }
  return expectSaga(getStatusLog, action)
    .withReducer(orderReducer)
    .provide([[matchers.call.fn(getUrl), value]])
    .put({
      type: 'STATUSLOG_FETCHING',
    })
    .put({
      type: 'STATUSLOG_RECEIVED',
      value: value,
    })
    .hasFinalState({
      form: { submitting: false, id: null, error: null },
      details: { fetching: false, data: null, error: null },
      statuslog: { fetching: false, data: { id: 6969 }, error: null },
    })
    .run()
})

it('(Order view sagas - getStatusLog) handles errors', () => {
  const action = {}
  const err = Error('error')
  return expectSaga(getStatusLog, action)
    .withReducer(orderReducer)
    .provide([[matchers.call.fn(getUrl), throwError(err)]])
    .put({
      type: 'STATUSLOG_FETCHING',
    })
    .put({
      type: 'STATUSLOG_REQUEST_FAILED',
      error: err,
    })
    .hasFinalState({
      form: { submitting: false, id: null, error: null },
      details: { fetching: false, data: null, error: null },
      statuslog: { fetching: false, data: null, error: err },
    })
    .run()
})

it('(Order view sagas - getOrderDetails) GETs order details and stores it in store ', () => {
  const action = {}
  const value = {
    id: 6969,
  }
  return expectSaga(getOrderDetails, action)
    .withReducer(orderReducer)
    .provide([[matchers.call.fn(getUrl), value]])
    .put({
      type: 'ORDER_FETCHING',
    })
    .put({
      type: 'ORDER_RECEIVED',
      value: value,
    })
    .hasFinalState({
      form: { submitting: false, id: null, error: null },
      details: { fetching: false, data: { id: 6969 }, error: null },
      statuslog: { fetching: false, data: null, error: null },
    })
    .run()
})

it('(Order view sagas - getOrderDetails) handles errors', () => {
  const action = {}
  const err = Error('error')
  return expectSaga(getOrderDetails, action)
    .withReducer(orderReducer)
    .provide([[matchers.call.fn(getUrl), throwError(err)]])
    .put({
      type: 'ORDER_FETCHING',
    })
    .put({
      type: 'ORDER_REQUEST_FAILED',
      error: err,
    })
    .hasFinalState({
      form: { submitting: false, id: null, error: null },
      details: { fetching: false, data: null, error: err },
      statuslog: { fetching: false, data: null, error: null },
    })
    .run()
})

////////////////////////////////MOCKS//////////////////////////////////////////////
