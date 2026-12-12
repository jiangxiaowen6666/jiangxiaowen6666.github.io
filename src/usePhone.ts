import { useSyncExternalStore } from 'react'

const phone = matchMedia('(max-width: 700px)')

function subscribe(update: () => void) {
  phone.addEventListener('change', update)
  return () => phone.removeEventListener('change', update)
}

export default function usePhone() {
  return useSyncExternalStore(subscribe, () => phone.matches)
}
