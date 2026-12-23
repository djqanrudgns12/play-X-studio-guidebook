import { postComments } from '../../../../atlas/server/posts.mjs'

export function onRequest(context) {
  return postComments(context)
}
