import { postCommentItem } from '../../../../../atlas/server/posts.mjs'

export function onRequest(context) {
  return postCommentItem(context)
}
