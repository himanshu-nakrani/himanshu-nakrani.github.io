import { createContext, useContext } from 'react'

export const DisplayLocationContext = createContext(null)

export function useDisplayRoute() {
  return useContext(DisplayLocationContext)
}
