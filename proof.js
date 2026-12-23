// Local scripts also work when index.html is opened directly via file://.
const lexicons={}, loading={}, personal=new Set()
const personalKey='pliktro.words.1'
try{
 for(const word of JSON.parse(localStorage.getItem(personalKey)||'[]'))personal.add(word)
}catch{}
async function loadWords(lang,packed){
 try{
  const bytes=Uint8Array.from(atob(packed),c=>c.charCodeAt(0))
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  lexicons[lang]=new Set((await new Response(stream).text()).split('\n'))
  loading[lang].resolve()
 }catch(error){loading[lang].reject(error)}
}
function dictionary(lang){
 if(!loading[lang]){
  const state=loading[lang]={}
  state.ready=new Promise((resolve,reject)=>Object.assign(state,{resolve,reject}))
  const script=document.createElement('script')
  script.src='dictionaries/'+lang+'.js'
  script.onerror=state.reject
  document.head.append(script)
 }
 return loading[lang].ready
}
const tokens=/[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu
const greek=/\p{Script=Greek}/u
const lower=word=>word.normalize().toLowerCase().replaceAll('’',"'")
const plain=word=>word.normalize('NFD').replace(/\u0301/g,'').normalize()
function accents(word){
 const found=[]
 for(let i=0;i<word.length;i++){
  if(!'αεηιουωϊϋ'.includes(word[i]))continue
  const candidate=(word.slice(0,i+1)+'\u0301'+word.slice(i+1)).normalize()
  if(lexicons.el.has(candidate))found.push(candidate)
 }
 // Prefer the common greeting while retaining the other dictionary reading.
 if(word==='καλημερα')found.reverse()
 return found
}
function inspect(raw,start){
 const word=lower(raw),lang=greek.test(word)?'el':'en'
 if($('language').value!=='both'&&$('language').value!==lang)return
 if(!lexicons[lang]||personal.has(word)||lexicons[lang].has(word)||word.length>48)return
 const accent=lang==='el'&&plain(word)===word?accents(word):[]
 if(accent.length&&raw===raw.toUpperCase())return
 return {raw,start,word,lang,accent}
}
function matchCase(raw,result){
 if(raw===raw.toUpperCase())return result.toLocaleUpperCase(greek.test(result)?'el':'en')
 return raw[0]===raw[0].toUpperCase()?result[0].toUpperCase()+result.slice(1):result
}
function suggestions({raw,word,lang,accent}){
 const result=new Set(accent)
 const add=w=>{if(lexicons[lang].has(w))result.add(w)}
 if(lang==='el'){
  add(word.replace(/σ$/,'ς'))
  add(plain(word))
  for(const group of [['ε','αι'],['ι','η','υ','ει','οι'],['ο','ω'],['έ','αί'],['ί','ή','ύ','εί','οί'],['ό','ώ']]){
   for(const from of group){
    for(let i=word.indexOf(from);i!==-1;i=word.indexOf(from,i+1)){
     for(const to of group)add(word.slice(0,i)+to+word.slice(i+from.length))
    }
   }
  }
  for(const candidate of accents(plain(word)))add(candidate)
 }else if(lexicons.el&&$('language').value==='both'){
  const mapped=word.replace(/[a-z]/g,c=>'αβψδεφγηιξκλμνοπ;ρστθωςχυζ'[c.charCodeAt(0)-97])
  if(lexicons.el.has(mapped))result.add(mapped)
  for(const candidate of accents(mapped))result.add(candidate)
 }
 const alphabet=lang==='el'?'αβγδεζηθικλμνξοπρσςτυφχψωάέήίόύώϊϋΐΰ':'abcdefghijklmnopqrstuvwxyz'
 for(let i=0;i<=word.length;i++){
  const left=word.slice(0,i),right=word.slice(i)
  if(right.length>1)add(left+right[1]+right[0]+right.slice(2))
  add(left+right.slice(1))
  for(const c of alphabet){
   add(left+c+right)
   if(right)add(left+c+right.slice(1))
  }
 }
 return [...result].slice(0,6).map(w=>matchCase(raw,w))
}
let issues=[],current,reviewing=false,timer,generation=0
function scan(){
 issues=[]
 const marks=$('marks'),fragment=document.createDocumentFragment()
 let offset=0
 for(const match of paper.value.matchAll(tokens)){
  const item=inspect(match[0],match.index)
  if(!item)continue
  issues.push(item)
  if(!$('spell').checked)continue
  const span=document.createElement('span')
  span.textContent=item.raw
  if(item.accent.length)span.className='accent'
  fragment.append(paper.value.slice(offset,item.start),span)
  offset=item.start+item.raw.length
 }
 if($('spell').checked)fragment.append(paper.value.slice(offset))
 marks.replaceChildren(fragment)
}
function closeProof(){
 generation++
 current=null
 reviewing=false
 $('proof').hidden=true
}
async function refreshProof(review=false){
 closeProof()
 clearTimeout(timer)
 $('marks').replaceChildren()
 issues=[]
 const id=generation,language=$('language').value
 const langs=review||$('spell').checked?(language==='both'?['el','en']:[language]):
  $('restore').checked&&language!=='en'?['el']:[]
 if(!langs.length)return
 if(review)showIssue(null,'Loading dictionaries…')
 try{await Promise.all(langs.map(dictionary))}
 catch{
  if(id===generation)showIssue(null,'Offline dictionary unavailable')
  return
 }
 if(id!==generation)return
 if(review||$('spell').checked)scan()
 if(review){reviewing=true;showIssue(issues[0])}
}
function showIssue(item,message='Review complete'){
 current=item
 $('proof').hidden=false
 $('actions').hidden=!item
 $('choices').replaceChildren()
 $('issue').textContent=item?(item.accent.length?'Accent · ':'Spelling · ')+item.raw:message
 if(!item)return
 if(reviewing){
  paper.focus()
  const end=item.start+item.raw.length
  paper.setSelectionRange(end,end)
  sync(true)
 }
 for(const suggestion of suggestions(item)){
  const button=document.createElement('button')
  button.textContent=suggestion
  button.onclick=()=>advance(suggestion)
  $('choices').append(button)
 }
 if(!$('choices').childElementCount)$('choices').textContent='No suggestions'
}
function advance(replacement){
 const item=current,more=reviewing
 if(!item||paper.value.slice(item.start,item.start+item.raw.length)!==item.raw)return
 closeProof()
 paper.focus()
 if(replacement){
  paper.setSelectionRange(item.start,item.start+item.raw.length)
  document.execCommand('insertText',false,replacement)
 }
 clearTimeout(timer)
 scan()
 if(more){
  reviewing=true
  showIssue(issues.find(next=>next.start>item.start))
 }
}
$('review').onclick=()=>refreshProof(true)
$('closeProof').onclick=()=>{closeProof();paper.focus()}
$('skip').onclick=()=>advance()
$('learn').onclick=()=>{
 personal.add(current.word)
 try{localStorage.setItem(personalKey,JSON.stringify([...personal]))}
 catch{$('saved').textContent='Word saved for this session only'}
 advance()
}
paper.addEventListener('input',()=>{
 closeProof()
 issues=[]
 $('marks').replaceChildren()
 clearTimeout(timer)
 if($('spell').checked)timer=setTimeout(()=>refreshProof(),250)
})
paper.addEventListener('click',()=>{
 closeProof()
 const at=paper.selectionStart
 const item=issues.find(i=>i.start<=at&&at<=i.start+i.raw.length)
 if(item)showIssue(item)
})
document.addEventListener('keydown',e=>{
 if($('proof').hidden||e.isComposing)return
 if(e.key==='Escape')$('closeProof').click()
 if(e.target===paper&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))closeProof()
 if(e.key==='Tab'&&!e.shiftKey&&e.target===paper&&$('choices').firstElementChild){
  e.preventDefault()
  $('choices').firstElementChild.click()
 }
})
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#proof,#review'))closeProof()
})
paper.addEventListener('beforeinput',e=>{
 if(!$('restore').checked||e.isComposing||!e.cancelable||e.inputType!=='insertText'||!/^[ \p{P}]$/u.test(e.data)||paper.selectionStart!==paper.selectionEnd)return
 const at=paper.selectionStart
 if(/[\p{L}\p{M}]/u.test(paper.value[at]||''))return
 const raw=paper.value.slice(0,at).match(/[\p{L}\p{M}]+$/u)?.[0]
 if(!raw||!greek.test(raw)||raw.length<2)return
 const item=inspect(raw,at-raw.length)
 if(item?.accent.length!==1)return
 e.preventDefault()
 paper.setSelectionRange(item.start,at)
 document.execCommand('insertText',false,matchCase(raw,item.accent[0])+e.data)
})
refreshProof()
