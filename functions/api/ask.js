import { ask } from '../../atlas/server/ask.mjs'

export function onRequest(context) {
  return ask(context)
}
