import { authGoogleStart } from '../../../atlas/server/auth.mjs'

export function onRequest(context) {
  return authGoogleStart(context)
}
