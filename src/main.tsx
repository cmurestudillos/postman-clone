import React from 'react'
import ReactDOM from 'react-dom/client'
import './assets/css/App.css'
import App from './App'
import axios from 'axios'
import type { AxiosResponse } from 'axios'

const addResponseTime = (response: AxiosResponse): AxiosResponse => {
  if (!response.customData) {
    response.customData = { time: 0 }
  }
  response.customData.time = new Date().getTime() - (response.config.customData?.startTime ?? 0)
  return response
}

axios.interceptors.request.use((request) => {
  if (!request.customData) {
    request.customData = { startTime: 0 }
  }
  request.customData.startTime = new Date().getTime()
  return request
})

// En axios v1, e.response puede ser undefined en errores de red — null check necesario
axios.interceptors.response.use(addResponseTime, (e: { response?: AxiosResponse }) => {
  return Promise.reject(e.response ? addResponseTime(e.response) : e)
})

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
