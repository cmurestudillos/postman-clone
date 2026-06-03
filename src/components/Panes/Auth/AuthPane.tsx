import { useState } from 'react'
import type { AuthConfig, AuthType } from '../../../types/auth'

const AUTH_TYPES: { value: AuthType; label: string }[] = [
  { value: 'none',    label: 'Sin autenticación' },
  { value: 'bearer',  label: 'Bearer Token'       },
  { value: 'basic',   label: 'Basic Auth'         },
  { value: 'apikey',  label: 'API Key'            },
]

const inputCls = 'flex-1 px-3 py-1.5 text-sm border border-gray-300 dark:border-slate-600 rounded-md focus:outline-orange-500 bg-white dark:bg-slate-800 dark:text-slate-100'
const labelCls = 'block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1 uppercase tracking-wide'

interface AuthPaneProps {
  auth: AuthConfig
  setAuth: React.Dispatch<React.SetStateAction<AuthConfig>>
}

export default function AuthPane({ auth, setAuth }: AuthPaneProps) {
  const [showPass, setShowPass] = useState(false)
  const [showToken, setShowToken] = useState(false)

  const update = (patch: Partial<AuthConfig>) =>
    setAuth((prev) => ({ ...prev, ...patch }))

  const eyeBtn = (show: boolean, toggle: () => void) => (
    <button className='px-2 text-gray-400 hover:text-gray-700 dark:hover:text-slate-300' onClick={toggle} title={show ? 'Ocultar' : 'Mostrar'}>
      {show ? '🙈' : '👁'}
    </button>
  )

  return (
    <div className='space-y-4 py-1'>
      <div>
        <label className={labelCls}>Tipo</label>
        <select
          className='w-56 px-3 py-1.5 text-sm border border-gray-300 dark:border-slate-600 rounded-md focus:outline-orange-500 bg-white dark:bg-slate-800 dark:text-slate-100'
          value={auth.type}
          onChange={(e) => update({ type: e.target.value as AuthType })}
        >
          {AUTH_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>

      {auth.type === 'bearer' && (
        <div>
          <label className={labelCls}>Token</label>
          <div className='flex gap-2 items-center'>
            <input
              className={`${inputCls} font-mono`}
              type={showToken ? 'text' : 'password'}
              placeholder='eyJhbGciOiJIUzI1NiIsInR5...'
              value={auth.bearerToken ?? ''}
              onChange={(e) => update({ bearerToken: e.target.value })}
            />
            {eyeBtn(showToken, () => setShowToken(!showToken))}
          </div>
          <p className='text-xs text-gray-400 dark:text-slate-500 mt-2'>
            Se enviará como: <code className='bg-gray-100 dark:bg-slate-700 px-1 rounded'>Authorization: Bearer &lt;token&gt;</code>
          </p>
        </div>
      )}

      {auth.type === 'basic' && (
        <div className='space-y-3'>
          <div>
            <label className={labelCls}>Usuario</label>
            <input className={inputCls} type='text' placeholder='usuario' value={auth.basicUsername ?? ''} onChange={(e) => update({ basicUsername: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Contraseña</label>
            <div className='flex gap-2 items-center'>
              <input className={inputCls} type={showPass ? 'text' : 'password'} placeholder='••••••••' value={auth.basicPassword ?? ''} onChange={(e) => update({ basicPassword: e.target.value })} />
              {eyeBtn(showPass, () => setShowPass(!showPass))}
            </div>
          </div>
          <p className='text-xs text-gray-400 dark:text-slate-500'>
            Se enviará como: <code className='bg-gray-100 dark:bg-slate-700 px-1 rounded'>Authorization: Basic &lt;base64&gt;</code>
          </p>
        </div>
      )}

      {auth.type === 'apikey' && (
        <div className='space-y-3'>
          <div>
            <label className={labelCls}>Nombre del parámetro</label>
            <input className={`${inputCls} font-mono`} type='text' placeholder='X-API-Key' value={auth.apiKeyName ?? ''} onChange={(e) => update({ apiKeyName: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Valor</label>
            <input className={`${inputCls} font-mono`} type='text' placeholder='mi-api-key-secreta' value={auth.apiKeyValue ?? ''} onChange={(e) => update({ apiKeyValue: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Añadir en</label>
            <div className='flex gap-2'>
              {(['header', 'query'] as const).map((loc) => (
                <button
                  key={loc}
                  onClick={() => update({ apiKeyLocation: loc })}
                  className={`px-4 py-1.5 text-sm rounded-md border transition-colors ${
                    (auth.apiKeyLocation ?? 'header') === loc
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'text-gray-600 dark:text-slate-300 border-gray-300 dark:border-slate-600 hover:border-orange-400'
                  }`}
                >
                  {loc === 'header' ? 'Header' : 'Query Param'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
