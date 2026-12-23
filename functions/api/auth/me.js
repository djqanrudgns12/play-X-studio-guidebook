import { authMe } from '../../../atlas/server/auth.mjs'

export function onRequest(context) {
  return authMe(context)
}
