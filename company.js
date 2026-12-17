const one=s=>document.querySelector(s), many=s=>[...document.querySelectorAll(s)]
const words=many('body *').filter(x=>!x.children.length&&x.textContent.includes('|')).map(x=>[x,x.textContent.split('|')])
let en=new URLSearchParams(location.search).get('language')==='en'
function render(){
 document.documentElement.lang=en?'en':'zh-CN'
 document.title=en?'OMEGA Bearings | Taizhou Zhongding Machinery Co., Ltd.':'欧美伽 OMEGA 关节轴承 | 泰州市众鼎机械有限公司'
 words.forEach(([x,w])=>x.textContent=w[+en])
 one('#part').placeholder=en?'Find a part, e.g. MXMR10':'搜索产品型号，例如 MXMR10'
 one('#status').textContent=''
}
one('#lang').onclick=()=>{en=!en;render();syncLang()}
one('#menu').onclick=()=>one('#nav').classList.toggle('open')
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))one('#nav').classList.remove('open')})
const links=many('nav a').filter(a=>a.hash)
function active(){let current=links.filter(a=>one(a.hash).getBoundingClientRect().top<=145).pop();links.forEach(a=>a.classList.toggle('active',a===current))}
window.addEventListener('scroll',active)
const sections=many('details')
sections.forEach((el,i)=>el.addEventListener('toggle',()=>{if(el.open){sections.forEach(x=>{if(x!==el)x.open=false});one('#scene').src='photo'+[49,46,48][i]+'-0.jpg'}}))
one('#copyPhone').onclick=async()=>{try{await navigator.clipboard.writeText(en?'+8618936826510':'18936826510');one('#status').textContent=en?'Number copied':'号码已复制'}catch{one('#status').textContent=en?'Copy manually: +8618936826510':'请手动复制 18936826510'}}
render();active()

function syncLang(){
 for(const a of document.querySelectorAll('a[href^="products.html"],a[href^="index.html"]')){
  const link=new URL(a.href)
  if(en)link.searchParams.set('language','en')
  else link.searchParams.delete('language')
  a.setAttribute('href',link.pathname.split('/').pop()+link.search+link.hash)
 }
 let form=document.querySelector('form.field')
 if(form){
  let input=form.querySelector('input[name="language"]')
  if(!input){input=document.createElement('input');input.name='language';input.type='hidden';form.appendChild(input)}
  input.value=en?'en':'zh'
 }
}
syncLang()
