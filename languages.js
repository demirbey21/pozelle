// The URL is the language preference. Nothing is stored on the device.
const PZ=(()=>{
 const names={"tr":"Türkçe","en":"English","es":"Español","fr":"Français","de":"Deutsch","pt-BR":"Português (Brasil)","it":"Italiano","ru":"Русский","ja":"日本語","ko":"한국어","zh-Hans":"简体中文","zh-Hant":"繁體中文","vi":"Tiếng Việt","hi":"हिन्दी","ar":"العربية","id":"Bahasa Indonesia","nl":"Nederlands","pl":"Polski","th":"ไทย","uk":"Українська","sv":"Svenska","ro":"Română","cs":"Čeština","el":"Ελληνικά","da":"Dansk","hu":"Magyar"},root=document.documentElement
 const current=new URL(location.href),file=current.pathname.split('/').pop()||'index.html',home=file==='index.html'
 const requested=current.searchParams.get('lang')
 let code=Object.hasOwn(names,requested)?requested:(!home&&file.startsWith('en-')?'en':'tr')
 const path=(file,lang)=>file==='index.html'?file:(lang==='tr'?'':'en-')+file.replace(/^en-/,'')
 function go(lang){
  const u=new URL(path(file,lang),location.href)
  if(lang!=='tr'&&(home||lang!=='en'))u.searchParams.set('lang',lang)
  u.hash=location.hash
  return u.href
 }
 if(!home&&path(file,code)!==file)location.replace(go(code))
 const extra=()=>code!=='tr'&&code!=='en'
 let data={}
 function t(s){return Object.hasOwn(data,s)?data[s]:s}
 function map(obj){
  if(typeof obj==='string')return t(obj)
  for(const key of Object.keys(obj))obj[key]=map(obj[key])
  return obj
 }
 const loading=new Promise(resolve=>{
  if(!extra())return resolve()
  root.classList.add('translating')
  const script=document.createElement('script')
  let done=false
  function finish(){
   if(done)return
   done=true
   if(window.PozelleDictionary?.code===code)data=window.PozelleDictionary.text
   else code='en'
   resolve()
  }
  script.onload=script.onerror=finish
  script.src='lang-'+code+'.js'
  document.head.append(script)
  setTimeout(finish,12000)
 })
 function translateNodes(host){
  const walk=document.createTreeWalker(host,NodeFilter.SHOW_TEXT)
  for(let node;node=walk.nextNode();){
   if(node.parentElement.closest('script,style,svg,.languagePicker,noscript'))continue
   const original=node.data.trim(),key=original.replace(/\s+/g,' ')
   if(key&&Object.hasOwn(data,key))node.data=node.data.replace(original,()=>t(key))
  }
 }
 function link(a){
  const raw=a.getAttribute('href')
  if(!raw||raw.startsWith('#'))return
  const u=new URL(a.href)
  if(u.protocol==='mailto:'){
   for(const key of ['subject','body']){
    const v=u.searchParams.get(key)
    if(v)u.searchParams.set(key,v.replace(v.trim().replace(/^Pozelle · /,''),s=>t(s)))
   }
   a.href=u.href.replaceAll('+','%20')
  }else if(!/^\w+:/.test(raw)&&u.pathname.endsWith('.html')){
   u.searchParams.set('lang',code)
   a.setAttribute('href',u.pathname.split('/').pop()+u.search+u.hash)
  }
 }
 function init(){
  root.lang=code;root.dir=code==='ar'?'rtl':'ltr'
  const select=document.getElementById('lang')
  const label=code==='tr'?'Dil':t('Language')
  select.setAttribute('aria-label',label)
  select.title=label+' · '+names[code]
  for(const [value,name] of Object.entries(names)){
   const o=new Option(name,value,false,value===code)
   o.lang=value;o.dir='auto';select.add(o)
  }
  select.onchange=()=>{location.assign(go(select.value))}
  window.addEventListener('pageshow',()=>select.value=code)
  document.querySelector('.languagePicker span').textContent=({'pt-BR':'PT','zh-Hans':'简中','zh-Hant':'繁中'})[code]||code.toUpperCase()
  if(!extra())return
  if(home){
   document.querySelectorAll('[data-variant="en"],#links a[href="#journal"]').forEach(translateNodes)
   for(const a of document.querySelectorAll('[data-variant="en"] .storeLink'))a.setAttribute('aria-label',t(a.getAttribute('aria-label')))
  }else{
   translateNodes(document.body)
   document.title=document.querySelector('h1').textContent+' · Pozelle'
   const field=document.querySelector('input[placeholder]')
   if(field)field.placeholder=t(field.placeholder)
  }
  document.querySelectorAll('a[href]').forEach(link)
  const stamp=document.querySelector('.stamp')
  if(stamp&&!/en-(kafe|sokak|aksam|ayna)\.html/.test(file)){
   const note=document.createElement('div'),source=document.createElement('a')
   note.className='translationNotice'
   source.href=file;source.textContent='English';source.lang='en'
   note.append(t('Automatically translated from English.')+' ',source)
   stamp.after(note)
  }
 }
 function finish(){
  root.classList.remove('translating')
  if(extra()){
   document.querySelector('link[rel=canonical]').href='https://demirbey21.github.io/pozelle/'+file+'?lang='+code
   for(const field of ['description','og:description','og:title','og:url','og:locale']){
    const el=document.querySelector('meta[name="'+field+'"],meta[property="'+field+'"]')
    if(el)el.content=field==='og:url'?document.querySelector('link[rel=canonical]').href:field==='og:title'?document.title:field==='og:locale'?code.replace('-','_'):document.querySelector(home?'.lead p':'.pHero p').textContent
   }
  }
  const hash=location.hash.slice(1)
  if(hash)requestAnimationFrame(()=>document.getElementById(hash)?.scrollIntoView({behavior:'instant'}))
 }
 return {get code(){return code},extra,t,map,run(fn){loading.then(()=>{try{init();fn()}finally{finish()}})}}
})()
