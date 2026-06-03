import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import { ThreeDots } from 'react-loader-spinner'
import type { AxiosResponse } from 'axios'
import type { Text } from '@codemirror/state'
import JsonEditorPane from '../Panes/Json/JsonEditorPane'
import ResponseHeaderPane from '../Panes/ResponseHeader/ResponseHeaderPane'
import HtmlPreviewPane from '../Panes/HtmlPreview/HtmlPreviewPane'

interface ResponseTabGroupProps {
  doc: string | Text
  setDoc: (doc: Text) => void
  response: AxiosResponse | null
  loading: boolean
  editorLang?: 'json' | 'xml'
}

const isHtmlResponse = (response: AxiosResponse | null): boolean => {
  if (!response) return false
  const ct = String(response.headers?.['content-type'] ?? '')
  if (ct.includes('text/html')) return true
  const body = typeof response.data === 'string' ? response.data : ''
  return /^\s*<!doctype\s+html|^\s*<html/i.test(body)
}

export default function ResponseTabGroup({ doc, setDoc, response, loading, editorLang = 'json' }: ResponseTabGroupProps) {
  const showPreview = isHtmlResponse(response)
  const htmlContent = typeof response?.data === 'string' ? response.data : ''

  const tabs = [
    { slug: 'response-body',    title: 'Response Body'    },
    { slug: 'response-headers', title: 'Response Headers' },
    ...(showPreview ? [{ slug: 'preview', title: '🌐 Preview' }] : []),
  ]

  const tabCls     = 'mr-1 py-2 px-4 border-orange-400 focus:outline-none hover:text-orange-500 dark:hover:text-orange-400 cursor-pointer text-sm text-gray-600 dark:text-slate-300'
  const panelCls   = 'px-4 py-4 rounded-b-lg border border-t-0 border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900'

  return (
    <Tabs forceRenderTabPanel selectedTabClassName='border-b-2 text-orange-600 dark:text-orange-400'>
      <TabList className='flex mt-5 border border-gray-300 dark:border-slate-700 rounded-t-lg bg-white dark:bg-slate-900'>
        {tabs.map((tab) => (
          <Tab key={tab.slug} className={tabCls}>{tab.title}</Tab>
        ))}
      </TabList>

      <div className={panelCls}>
        {loading ? (
          <ThreeDots height='30' width='30' color='gray' visible={true} />
        ) : (
          <>
            <TabPanel>
              <JsonEditorPane paneValue={doc} setPaneValue={setDoc} isEditable={false} language={editorLang} />
            </TabPanel>
            <TabPanel>
              <ResponseHeaderPane response={response} />
            </TabPanel>
            {showPreview && (
              <TabPanel>
                <HtmlPreviewPane html={htmlContent} />
              </TabPanel>
            )}
          </>
        )}
      </div>
    </Tabs>
  )
}
