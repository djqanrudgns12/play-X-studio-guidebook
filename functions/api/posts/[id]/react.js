import { postReact } from '../../../../atlas/server/posts.mjs'

export function onRequest(context) {
  return postReact(context)
}
