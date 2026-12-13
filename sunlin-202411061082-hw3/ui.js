const lines=['工程','认知','空间','教育']
const art=[
'<rect x="39" y="25" width="116" height="63" rx="29" fill="#ff9065"/><circle cx="122" cy="56" r="23"/><path d="M115 50v5m13-5v5m-12 6q6 7 12 0M59 57h19M69 47v19"/>',
'<path d="M18 55Q97-25 178 55Q97 133 18 55Z"/><circle fill="#6387e3" cx="98" cy="55" r="32"/><circle fill="#253b31" cx="103" cy="56" r="16"/><circle cx="110" cy="49" r="6"/><path d="M98 13V4M62 20l-7-10m83 10 7-10"/>',
'<circle cx="97" cy="55" r="45" fill="#fff2ce"/><circle cx="97" cy="55" r="37"/><path fill="#fc784e" d="M126 25l-19 41-39 18 18-40Z"/><path d="M86 44l21 22-39 18Z"/><circle cx="97" cy="55" r="5"/>',
'<path fill="#5c9566" d="M29 30h139v66H29z"/><path d="M99 42Q65 18 35 23v60q32-4 64 11 30-16 63-11V23Q130 17 99 42v52"/><path d="M50 44l29 7M50 58l29 7m36-13 30-7m-30 20 30-7"/><path fill="#ff8358" d="M122 27v28l8-8 8 4V23Z"/>'
]
grid.innerHTML=lines.map((n,i)=>`<button class="ticket" style="--c:${['#ffdfaa','#cedeff','#cce8c9','#f9ceda'][i]}" onclick="list('${n}')"><div class="row"><small>STOP　0${i+1}</small>↗</div><svg viewBox="0 0 200 110" fill="#fffaf0" stroke="#26382f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${art[i]}</svg><b>${n}心理学</b><span>${['为什么总按错按钮？','注意力被谁偷走了？','看懂地图就不会迟到吗？','看了三遍，怎么还会忘？'][i]}</span></button>`).join('')
function panel(s,fn,label){
 back.textContent='← '+label;back.onclick=fn;bodytext.innerHTML=s;if(!box.open)box.showModal();box.scrollTop=0
}
function list(n=''){
 panel('<h2>'+(n?n+'心理学':'全部课程')+'</h2><div class="list">'+cards.map((c,i)=>!n||n===c[0]?`<button onclick="quiz(${i},'${n}')"><b>${week(i)}　${c[1]}</b><br>${c[3]}</button>`:'').join('')+'</div>',()=>box.close(),'首页')
}
function quiz(i,n=''){
 const c=cards[i]
 panel(`<small>${week(i)}　/　${c[1]}</small><h2>${c[3]}</h2><p>${c[5]}</p><div id="opts"></div><div id="result" aria-live="polite"></div><button id="reveal">先看知识卡 ↓</button>`,()=>list(n),'课程目录')
 function show(j){
 result.innerHTML=`<div class="note"><b>${j==null?'知识卡':j===(c[9]||0)?'答对了！':'再想一步，选 '+(c[9]?'B':'A')}</b>　${c[8]}</div>${c[4]}<p><small>${source(i)}</small></p>${i===9?'<details><summary>展开 W10 案例分析方法</summary>'+renderReply(SKILL)+'</details>':''}<div class="row"><button class="dark" id="ask">追问小麦 ↗</button><button onclick="quiz(${(i+1)%10})">下一周 →</button></div>`
 reveal.hidden=true;ask.onclick=()=>chat(c[3]+' 请用'+c[1]+'解释，再换一个生活例子。')
 result.scrollIntoView({block:'nearest'})
 }
 reveal.onclick=()=>show(null)
 c.slice(6,8).forEach((s,j)=>{let b=document.createElement('button');b.textContent='AB'[j]+'　'+s;b.onclick=()=>show(j);opts.append(b)})
}
let historyList=[],session=newSession()
function chat(s){if(box.open)box.close();talk.showModal();if(s&&!msg.disabled)msg.value=s;msg.focus()}
function reset(){
 historyList=[];session=newSession();feed.innerHTML='<article>你好，我是小麦。挑一个问题，或者把你卡住的地方告诉我吧。</article>';msg.value=tip.textContent=''
}
reset();clearChat.onclick=reset
;['帮我区分 d′ 和 c','出一道工作记忆题，先别给答案','分析边听课边回消息的冲突'].forEach(s=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>{msg.value=s;msg.focus()};chips.append(b)})
function bubble(s,cls=''){feed.insertAdjacentHTML('beforeend','<article class="'+cls+'">'+renderReply(s)+'</article>');feed.scrollTop=feed.scrollHeight}
send.onclick=async()=>{
 const q=msg.value.trim();if(!q||send.disabled)return
 const next=historyList.concat({role:'user',content:q})
 bubble(q,'me');msg.value='';msg.disabled=send.disabled=clearChat.disabled=chips.inert=true;tip.textContent='小麦正在整理课件…'
 try{
 let r=await askAgent(next,{session});if(!r.reply)throw Error('回答为空')
 historyList=next.concat({role:'assistant',content:r.reply});bubble(r.reply);tip.textContent=''
 }catch(e){feed.lastElementChild.remove();msg.value=q;tip.textContent=e.message+'。问题已保留，可重新发送。'}
 finally{msg.disabled=send.disabled=clearChat.disabled=chips.inert=false;msg.focus()}
}
msg.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send.click()}}
