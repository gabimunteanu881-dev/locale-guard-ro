#!/usr/bin/env node
import {readFileSync} from 'node:fs'
import {parseArgs} from 'node:util'
import {pathToFileURL} from 'node:url'

const kind = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v
const tokens = s => (s.match(/\{\{\s*[\w.-]+\s*\}\}|\{[\w.-]+\}|%(?:\d+\$)?[sdif]|%%/g) || [])
  .map(t => t.replace(/\s/g,'')).sort().join(' ')

export function check(source, target, ro = false) {
  const issues = []
  const report = (path, rule) => issues.push({path,rule})
  function visit(a,b,path) {
    const type = kind(a)
    if (type !== kind(b)) return report(path,'type')
    if (type === 'string') {
      if (a.trim() && !b.trim()) report(path,'empty')
      if (tokens(a) !== tokens(b)) report(path,'placeholders')
      if (ro && /[şŞţŢ]/u.test(b.normalize('NFC'))) report(path,'romanian-cedilla')
    } else if (type === 'object' || type === 'array') {
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const pointer = path + '/' + key.replaceAll('~','~0').replaceAll('/','~1')
        if (!Object.hasOwn(a,key)) report(pointer,'extra')
        else if (!Object.hasOwn(b,key)) report(pointer,'missing')
        else visit(a[key],b[key],pointer)
      }
    }
  }
  visit(source,target,'')
  return issues
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const {values,positionals} = parseArgs({allowPositionals:true,options:{
      ro:{type:'boolean'},json:{type:'boolean'},help:{type:'boolean'}
    }})
    if (values.help || positionals.length !== 2) {
      console.log('Usage: node check.js source.json target.json [--ro] [--json]')
      if (!values.help) process.exitCode = 2
    } else {
      const [source,target] = positionals.map(file => JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,'')))
      const issues = check(source,target,values.ro)
      if (values.json) console.log(JSON.stringify(issues))
      else {
        for (const {path,rule} of issues) console.log(rule,JSON.stringify(path))
        console.log(issues.length + ' issue(s)')
      }
      process.exitCode = issues.length ? 1 : 0
    }
  } catch (error) {
    console.error(error instanceof SyntaxError ? 'Invalid JSON input' : error.message)
    process.exitCode = 2
  }
}
