import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {gzipSync} from 'node:zlib'
import {runInNewContext} from 'node:vm'
import {assemble} from '../content/library.mjs'
import {chatSources} from '../content/chat-sources.mjs'
import {shardOf} from '../../server/shard.mjs'

const read = path => readFileSync(new URL(path,import.meta.url),'utf8')
const json = path => JSON.parse(read('../content/'+path+'.json'))

export function localSources() {
  let questions = {}
  try { questions = json('chat-questions') }
  catch (e) { if (e.code !== 'ENOENT') throw e }
  return {assembled:assemble(),terms:json('v2/terms'),practice:json('v2/practice'),fieldnotes:json('fieldnotes'),questions}
}

export function searchEngine() {
  return runInNewContext(read('../ui/v2/chat-search.js')+'\nPXChatSearch')
}

export async function buildChat({assembled,terms,practice,fieldnotes,questions={}}) {
  const docs = chatSources({assembled,terms,practice,fieldnotes})
  const groups = Array.from({length:64},()=>Object.create(null))
  const stats = {count:docs.length,kinds:{},stale:0,questions:0}
  const accepted = new Map()
  for (const doc of docs) {
    groups[Number(shardOf(doc.id))][doc.id] = doc
    stats.kinds[doc.kind] = (stats.kinds[doc.kind]||0)+1
    const entry = questions[doc.id]
    if (entry && entry.hash === doc.hash) {
      accepted.set(doc.id,entry.q)
      stats.questions += entry.q.length
    }
  }
  stats.stale = Object.keys(questions).length - accepted.size
  const engine = searchEngine()
  let indexJs
  for (const scale of [1,.75,.5,.25,.125]) {
    const index = engine.compile(docs,accepted,scale)
    indexJs = ';var PX_CHAT_INDEX='+JSON.stringify(index)+';\nPX_CHAT_INDEX.shardOf='+shardOf.toString()+';\n'
    stats.gzip = gzipSync(indexJs).length
    if (stats.gzip <= 350000) break
  }
  if (stats.gzip > 350000) throw Error('검색 색인 압축 크기 초과 '+stats.gzip)
  const shards = new Map(groups.map((group,i)=>[String(i).padStart(2,'0')+'.json',JSON.stringify(group)]))
  return {indexJs,shards,stats}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log((await buildChat(localSources())).stats)
}
