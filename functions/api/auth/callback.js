import { authGoogleCallback } from '../../../atlas/server/auth.mjs'

export function onRequest(context) {
  return authGoogleCallback(context)
}
