import { mediaItem } from '../../../atlas/server/media.mjs'

export function onRequest(context) {
  return mediaItem(context)
}
