import { authProfile } from '../../../atlas/server/auth.mjs'

export function onRequest(context) {
  return authProfile(context)
}
