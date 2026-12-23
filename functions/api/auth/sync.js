import { authSync } from '../../../atlas/server/auth.mjs'

export function onRequest(context) {
  return authSync(context)
}
