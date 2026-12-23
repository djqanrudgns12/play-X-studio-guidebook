import { authDeleteAccount } from '../../../atlas/server/auth.mjs'

export function onRequest(context) {
  return authDeleteAccount(context)
}
