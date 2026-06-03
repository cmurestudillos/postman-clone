import 'axios'

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    customData?: {
      startTime: number
    }
  }

  interface AxiosResponse {
    customData?: {
      time: number
    }
  }
}
