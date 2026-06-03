import type { AxiosResponse } from 'axios'

interface ResponseHeaderPaneProps {
  response: AxiosResponse | null
}

export default function ResponseHeaderPane({ response }: ResponseHeaderPaneProps) {
  const responseHeaders: { key: string; value: string }[] = []

  if (response !== null && 'headers' in response) {
    Object.entries(response.headers).forEach(([key, value]) => {
      responseHeaders.push({ key, value: String(value) })
    })
  }

  return (
    <table className='text-left w-full text-sm'>
      <thead>
        <tr className='text-gray-500 dark:text-slate-400'>
          <th className='w-48 pb-2 font-medium'>Key</th>
          <th className='pb-2 font-medium'>Value</th>
        </tr>
      </thead>
      <tbody>
        {responseHeaders.map(({ key, value }, index) => (
          <tr key={index} className='border-t border-gray-100 dark:border-slate-700'>
            <td className='py-1 text-gray-700 dark:text-slate-300 font-mono text-xs'>{key}</td>
            <td className='py-1 text-gray-600 dark:text-slate-400 text-xs break-all'>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
