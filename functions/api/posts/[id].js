import { postItem } from '../../../atlas/server/posts.mjs'

export function onRequest(context) {
  return postItem(context)
}
