import { authLogout } from '../../../atlas/server/auth.mjs'

export function onRequest(context) {
  return authLogout(context)
}
