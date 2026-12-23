const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
require('node:fs').mkdirSync('screenshots',{recursive:true});
(async()=>{let b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:800}});p.on('pageerror',console.error);
console.log(await p.evaluate(()=>['webgl2','2d'].map(k=>!!document.createElement('canvas').getContext(k))));
try{
const assert=require('node:assert/strict')
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(require('node:url').pathToFileURL(process.argv[2]||'index.html').href)
const input=p.locator('#paper')
const location=()=>p.evaluate(()=>[x,y,tx,ty])
const start=await location()
await p.keyboard.type('The page turns slowly.',{delay:85})
await p.waitForTimeout(140)
const end=await location()
assert(end[0]>start[0]+100)
await p.screenshot({path:'screenshots/typing.png'})
await p.keyboard.press('Enter')
await p.waitForFunction(old=>x<old-2,end[0])
const mid=await location()
assert(await p.evaluate(()=>sheet.scrollTop===0&&travel>=235&&audio.state==="running"))
assert(mid[0]>start[0]&&mid[0]<end[0])
await p.screenshot({path:'screenshots/return.png'})
await p.waitForTimeout(500)
const rest=await location()
assert(Math.abs(rest[0]-start[0])<1&&rest[1]<start[1])
await p.keyboard.insertText('Καλημέρα κόσμε!')
await p.keyboard.press('Backspace')
const value='The page turns slowly.\nΚαλημέρα κόσμε'
assert.equal(await input.inputValue(),value)
await p.reload()
assert.equal(await input.inputValue(),value)
await p.screenshot({path:'screenshots/greek.png'})
const pending=p.waitForEvent('download')
await p.click('#download')
await p.click('#plain')
assert.equal(require('node:fs').readFileSync(await (await pending).path(),'utf8'),value)
const manuscript=value+'\n\n  <φως> & light\tκόσμος  '
await input.fill(manuscript)
await p.click('#download')
const word=p.waitForEvent('download')
await p.click('#word')
const file=await word
assert.equal(file.suggestedFilename(),'Pliktro.docx')
require('node:child_process').execFileSync('python3',['tests/word.py',await file.path(),manuscript])
await p.click('#full')
await p.waitForFunction(()=>!!document.fullscreenElement,null,{timeout:2500})
assert.deepEqual(errors,[])
console.log('Passed')
}finally{await b.close()}
})()
