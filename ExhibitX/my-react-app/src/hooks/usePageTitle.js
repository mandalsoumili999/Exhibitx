import { useEffect } from 'react'
import { APP_NAME } from '../config'

// Sets the browser tab title for a page, e.g. "Taj Mahal | ExhibitX".
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : APP_NAME
  }, [title])
}
