import { AdGroupOrderForm } from './AdGroupOrderForm'
import { CustomAdGroupOrderForm } from './CustomAdGroupOrderForm'
import { CredentialOrderForm } from './CredentialOrderForm'
import { CustomCredentialOrderForm } from './CustomCredentialOrderForm'
import { CertificateOrderForm } from './CertificateOrderForm'
import { BigIPOrderForm } from './BigIPOrderForm'
import { OracleDbOrderForm } from './OracleDbOrderForm'
import { MqChannelOrderForm } from './MqChannelOrderForm'
import { MqQueueOrderForm } from './MqQueueOrderForm'
import { ServerOrderForm } from './ServerOrderForm'

const forms = [
  ['AD groups', AdGroupOrderForm],
  ['Custom AD groups', CustomAdGroupOrderForm],
  ['Credentials', CredentialOrderForm],
  ['Custom credentials', CustomCredentialOrderForm],
  ['Certificate', CertificateOrderForm],
  ['BIG-IP', BigIPOrderForm],
  ['Oracle', OracleDbOrderForm],
  ['MQ channel', MqChannelOrderForm],
  ['MQ queue', MqQueueOrderForm],
  ...['redhat', 'windows', 'flatcarlinux', 'wildflynode', 'wasnode', 'wasdmgr'].map((orderType) => [
    orderType,
    ServerOrderForm,
    { match: { params: { orderType } } },
  ]),
]

it.each(forms)(
  '%s defaults to PreProd and rejects Development/Test even with complete fields',
  (name, Form, props = {}) => {
    const form = new Form(props)
    form.state = {
      ...form.state,
      application: 'myapp',
      username: 'srvmyapp',
      environmentName: 'q1',
      applicationName: 'myapp',
      applicationMappingName: 'myapp',
      databaseName: 'MYAPP_Q1',
      fasitAlias: 'myapp_alias',
      dbTemplate: { uri: 'template/1' },
      queueManager: 'manager',
      mqChannelName: 'Q1_MYAPP',
      mqQueueName: 'Q1_MYAPP.QUEUE',
      virtualserver: 'virtualserver',
      contextroots: '/myapp',
      hostname: 'myapp.example.org',
      description: 'My application',
    }
    expect(form.validOrder()).toBe(true)
    expect(form.state.environmentClass).toBe('q')

    for (const environmentClass of ['u', 't']) {
      form.state.environmentClass = environmentClass
      expect(form.validOrder()).toBe(false)
    }

    form.state.environmentClass = 'p'
    expect(form.validOrder()).toBe(true)
  },
)

it('blocks Devillo Tools submission even when accessed directly with complete fields', () => {
  const form = new ServerOrderForm({ match: { params: { orderType: 'developertools' } } })
  form.state.description = 'My application'
  expect(form.validOrder()).toBe(false)
})
