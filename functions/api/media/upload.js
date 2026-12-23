import { mediaUpload } from '../../../atlas/server/media.mjs'

export function onRequest(context) {
  return mediaUpload(context)
}
