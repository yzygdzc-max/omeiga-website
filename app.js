const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
let en=new URLSearchParams(location.search).get('language')==='en',cat=0,limit=6,current=''
const tr=s=>s.split('|')[+en], texts=$$('body *').filter(x=>x.innerHTML.includes('|')&&(!x.children.length||x.tagName==='H1')).map(x=>[x,x.innerHTML])
const groups=['全部|All','杆端关节轴承|Rod ends','向心关节轴承|Spherical bearings','连接件|Linkage components','车辆配件|ATV & UTV']
const icons=[
'<g transform="rotate(-40 32 32)"><path d="M26 60V39L19 31A17 17 0 1 1 45 31L38 39V60Z"/><circle cx="32" cy="20" r="12"/><circle cx="32" cy="20" r="7"/><path d="M25 42h14m-14 5 14-3m-14 7 14-3m-14 7 14-3m-14 7 14-3"/></g>',
'<g transform="rotate(22 32 32)"><ellipse cx="28" cy="32" rx="21" ry="26"/><ellipse cx="28" cy="32" rx="15" ry="20"/><ellipse cx="26" cy="32" rx="10" ry="15"/><path d="M28 6h8a21 26 0 0 1 0 52h-8M29 18q-12 14 0 28"/></g>',
'<g transform="rotate(40 32 32)"><path d="M21 4h7v21h8V4h7v29l-5 5v21H26V38l-5-5ZM21 29h22M26 38h12m-13 5 14-3m-14 7 14-3m-14 7 14-3m-14 7 14-3"/><path d="M17 12h30v6H17Z"/></g>',
'<g transform="rotate(35 32 32)"><path d="M21 17V8h22v9M20 18h24v28H20ZM21 47v9h22v-9M28 8V2h8v6m-8 48v6h8v-6M15 17h34m-34 30h34"/><path d="M15 21h34l-34 6h34l-34 6h34l-34 6h34l-34 6"/></g>']
function render(){
 document.documentElement.lang=en?'en':'zh-CN'
 document.title=tr('欧美伽 OMEGA |OMEGA Rod Ends & Spherical Bearings')+(en?' · Taizhou Zhongding Machinery':' · 关节轴承与连接件')
 texts.forEach(([el,s])=>el.innerHTML=tr(s))
 $('#categories').innerHTML=icons.map((i,j)=>'<button data-group="'+(j+1)+'"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linejoin="round">'+i+'</svg><div><b>'+tr(groups[j+1])+'</b><em>'+groups[j+1].split('|')[+!en]+'</em></div></button>').join('')
 $('#q').placeholder=tr('搜索型号或系列，例如 MXMR10|Part number or series, e.g. MXMR10')
 list()
}
function norm(s){return s.toUpperCase().replace(/×/g,'X').replace(/[ .()\-/]/g,'')}
function list(){
 $('#tabs').innerHTML=groups.map((g,i)=>'<button data-group="'+i+'" class="'+(cat===i?'sel':'')+'">'+tr(g)+'</button>').join('')
 let q=norm($('#q').value.trim()),hits=[]
 for(const [n,c,z,e,ids] of catalog){
 const group=n<24||n===47?1:n<=30?2:n<50?3:4
 if(cat&&group!==cat)continue
 const match=q?ids.filter(id=>norm(id).includes(q)).sort((a,b)=>a.length-b.length):[]
 if(q&&!match.length&&!norm(c+' '+z+' '+e).includes(q))continue
 hits.push({n,c,name:en?e:z,match,rank:match.some(id=>norm(id)===q)?0:match.length?1:2})
 }
 hits.sort((a,b)=>a.rank-b.rank)
 $('#results').innerHTML=hits.slice(0,limit).map(({n,c,name,match})=>'<button data-page="'+n+'" data-id="'+(match.find(id=>norm(id)===q)||'')+'"><b>'+c+(match.length?'<em>'+match.slice(0,3).join(' · ')+(match.length>3?' …':'')+'</em>':'')+'</b><span>'+name+'</span><i>'+tr('查看样本|View sheet')+' · '+n+'</i></button>').join('')||'<p>'+tr('没有匹配项，请尝试系列名称或缩短型号。|No matches. Try a series name or a shorter code.')+'</p>'
 $('#count').textContent=Math.min(limit,hits.length)+' / '+hits.length+tr(' 个系列及资料页| catalogue pages')
 $('#more').hidden=limit>=hits.length
}
function filter(i){cat=i;limit=6;$('#q').value='';list()}
$('#q').oninput=()=>{limit=6;list()}
$('#more').onclick=()=>{limit+=10;list()}
$('#lang').onclick=()=>{en=!en;render();syncLang()}
$('#search').onclick=()=>{filter(0);location.hash='products';$('#q').focus({preventScroll:true})}
$('#menu').onclick=()=>$('#nav').classList.toggle('open')
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a')
 if(!e.target.closest('#menu'))$('#nav').classList.remove('open')
 if(!b)return
 if(b.classList.contains('close'))b.closest('dialog').close()
 if(b.dataset.group){filter(+b.dataset.group);if(b.closest('#categories'))location.hash='products'}
 if(b.dataset.page){
 let n=+b.dataset.page,r=catalog[n-5]
 current=b.dataset.id||r[1]
 $('#part').textContent=current+' · '+tr('第 '+n+' 页|Page '+n)
 $('#sheet').innerHTML='<img src="p'+n+'.jpg" alt="'+r[en?3:2]+'" tabindex="0">'
 let img=$('#sheet img')
 img.onclick=()=>img.classList.toggle('zoom');img.onkeydown=e=>{if(e.key==='Enter')img.click()}
 $('#detail').showModal();$('#sheet').scrollTo(0,0)
 }
 if(b.hasAttribute('data-ask')){
 if(b.closest('#detail'))$('#model').value=current
 $('#msg').textContent='';$('#ask').showModal()
 }
})
$$('dialog').forEach(d=>d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left||e.target===d&&e.clientX>d.getBoundingClientRect().right)d.close()})
$('#copy').onclick=async()=>{
 let m=$('#model').value.trim(),num=$('#qty')
 if(!m){$('#model').focus();$('#msg').textContent=tr('请填写型号或系列|Enter a part number or series');return}
 if(!num.value||!num.reportValidity()){num.focus();return}
 let s=tr('您好，请提供以下产品的报价和交期。|Please quote price and lead time for the following.')+'\nOMEGA '+m+' × '+num.value+'\n'+$('#note').value
 try{await navigator.clipboard.writeText(s);$('#msg').textContent=tr('已复制，请粘贴至淘宝客服对话框。|Copied. Paste into the Taobao seller chat.')}catch{$('#msg').textContent=tr('请手动复制以下内容：|Copy this text manually:')+'\n'+s}
}
const links=$$('nav a').filter(l=>l.hash)
function mark(){let a=links.filter(l=>$(l.hash).getBoundingClientRect().top<140).pop()||links[0];if(innerHeight+scrollY>=document.body.offsetHeight-5)a=links.at(-1);links.forEach(l=>l.classList.toggle('active',a===l))}
window.addEventListener('scroll',mark);render();let params=new URLSearchParams(location.search);if(params.has('group'))filter(+params.get('group'));if(params.has('part')){$('#q').value=params.get('part');list()}mark()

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
