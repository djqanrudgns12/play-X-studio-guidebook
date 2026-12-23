import { authRegister } from '../../../atlas/server/auth.mjs'

export function onRequest(context) {
  return authRegister(context)
}
