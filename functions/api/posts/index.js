import { postsCollection } from '../../../atlas/server/posts.mjs'

export function onRequest(context) {
  return postsCollection(context)
}
