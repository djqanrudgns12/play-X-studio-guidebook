import { find } from '../../atlas/server/find.mjs'

export function onRequest(context) {
  return find(context)
}
