import { authLogin } from '../../../atlas/server/auth.mjs'

export function onRequest(context) {
  return authLogin(context)
}
