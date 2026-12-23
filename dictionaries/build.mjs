// Run in this folder with dictionary-el@4 dictionary-en@4 nspell@2 installed.
import el from 'dictionary-el'
import en from 'dictionary-en'
import spell from 'nspell'
import {gzipSync} from 'node:zlib'
import {writeFileSync} from 'node:fs'

for(const [lang,entries] of [
 ['el',el.dic.toString().trim().split(/\r?\n/).slice(1)],
 ['en',Object.keys(spell(en).data)]
]){
 const words=[...new Set(entries.map(w=>w.toLowerCase().normalize()))].sort()
 const packed=gzipSync(words.join('\n'),{level:9}).toString('base64')
 writeFileSync(lang+'.js',`// Derived from dictionary-${lang}@4.0.0. See ${lang}-LICENSE and build.mjs.\nloadWords('${lang}','${packed}')\n`)
}
