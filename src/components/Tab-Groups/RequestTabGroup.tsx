import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import type { Text } from '@codemirror/state'
import type { KeyValuePair } from '../../utils/helpers'
import type { AuthConfig } from '../../types/auth'
import type { BodyType } from '../../types/body'
import KeyValuePane from '../Panes/KeyValue/KeyValuePane'
import AuthPane from '../Panes/Auth/AuthPane'
import BodyPane from '../Panes/Body/BodyPane'
import './Tab-Groups.css'

interface RequestTabGroupProps {
  queryParams: KeyValuePair[]
  setQueryParams: React.Dispatch<React.SetStateAction<KeyValuePair[]>>
  headers: KeyValuePair[]
  setHeaders: React.Dispatch<React.SetStateAction<KeyValuePair[]>>
  body: string
  setBody: (doc: Text) => void
  bodyType: BodyType
  setBodyType: (t: BodyType) => void
  formData: KeyValuePair[]
  setFormData: React.Dispatch<React.SetStateAction<KeyValuePair[]>>
  auth: AuthConfig
  setAuth: React.Dispatch<React.SetStateAction<AuthConfig>>
}

export default function RequestTabGroup({
  queryParams, setQueryParams,
  headers, setHeaders,
  body, setBody,
  bodyType, setBodyType,
  formData, setFormData,
  auth, setAuth,
}: RequestTabGroupProps) {
  const hasAuth = auth.type !== 'none'
  const hasBody = bodyType !== 'raw' ? formData.some((p) => p.keyItem) : false

  const tabCls = 'flex items-center gap-1 mr-1 py-2 px-4 border-orange-400 focus:outline-none hover:text-orange-500 dark:hover:text-orange-400 cursor-pointer text-sm text-gray-600 dark:text-slate-300'
  const panelCls = 'react-tabs__tab-panel px-4 py-4 rounded-b-lg border border-t-0 border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900'

  return (
    <Tabs forceRenderTabPanel selectedTabClassName='border-b-2 text-orange-600 dark:text-orange-400'>
      <TabList className='flex mt-5 border border-gray-300 dark:border-slate-700 rounded-t-lg bg-white dark:bg-slate-900'>
        {(['Query Params', 'Auth', 'Headers', 'Body'] as const).map((title) => (
          <Tab key={title} className={tabCls}>
            {title}
            {title === 'Auth' && hasAuth && <span className='w-1.5 h-1.5 rounded-full bg-orange-500 inline-block' />}
            {title === 'Body' && hasBody && <span className='w-1.5 h-1.5 rounded-full bg-orange-500 inline-block' />}
          </Tab>
        ))}
      </TabList>

      <TabPanel className={panelCls}>
        <KeyValuePane paneValue={queryParams} setPaneValue={setQueryParams} />
      </TabPanel>
      <TabPanel className={panelCls}>
        <AuthPane auth={auth} setAuth={setAuth} />
      </TabPanel>
      <TabPanel className={panelCls}>
        <KeyValuePane paneValue={headers} setPaneValue={setHeaders} />
      </TabPanel>
      <TabPanel className={panelCls}>
        <BodyPane bodyType={bodyType} setBodyType={setBodyType} rawBody={body} setRawBody={setBody} formData={formData} setFormData={setFormData} />
      </TabPanel>
    </Tabs>
  )
}
