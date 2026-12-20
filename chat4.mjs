import http from 'node:http';
let msgs=[],users={},icons={};
const iconUrl=s=>`https://placehold.co/${s}x${s}/075e54/ffffff/png?text=M`;
const page=`<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MyChat</title><link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#075e54">
<style>
body{font-family:sans-serif;margin:0;background:#ece5dd}
header{background:#075e54;color:#fff;padding:14px;font-size:20px;display:flex;justify-content:space-between}
#people{background:#fff;padding:8px;display:none;gap:6px;overflow-x:auto;white-space:nowrap}
.person{display:inline-block;background:#e7f6ec;border:1px solid #25d366;border-radius:20px;padding:8px 12px;cursor:pointer}
.person.active{background:#25d366;color:#fff}
.person img{width:24px;height:24px;border-radius:50%;vertical-align:middle}
#chat{padding:10px;padding-bottom:140px}
.m{background:#fff;border-radius:8px;padding:8px;margin:6px 0;max-width:80%}
.me{background:#dcf8c6;margin-left:auto}
.m img{width:32px;height:32px;border-radius:50%;vertical-align:middle}
.m audio{width:220px;max-width:100%}
#bar{position:fixed;bottom:0;left:0;right:0;background:#f0f0f0;padding:8px;display:flex;gap:6px}
#txt{flex:1;padding:12px;border-radius:20px;border:1px solid #ccc;min-width:0}
button{background:#25d366;border:0;border-radius:20px;padding:12px 14px;color:#fff}
#emojiBtn,#micBtn{background:#fff;font-size:20px;padding:8px 10px}
#micBtn.rec{background:#ff3b30}
#emojis{display:none;position:fixed;bottom:65px;left:0;right:0;background:#fff;padding:10px;font-size:28px;line-height:1.6;max-height:200px;overflow:auto}
#emojis span{cursor:pointer;padding:4px}
#login{padding:20px;text-align:center}
input{padding:12px;margin:6px;width:80%}
</style></head><body>
<header><span id="title">MyChat - Group</span><button id="bell">🔔</button></header>
<div id="login">
<h3>Karibu MyChat</h3>
<input id="name" placeholder="Jina lako"><br>
<input id="photo" type="file" accept="image/*"><br>
<button id="join">Ingia</button>
</div>
<div id="people"></div>
<div id="chat" style="display:none"></div>
<div id="emojis"></div>
<div id="bar" style="display:none">
<button id="emojiBtn">😀</button>
<input id="txt" placeholder="Andika ujumbe...">
<button id="micBtn">🎤</button>
<button id="send">Tuma</button>
</div>
<script>
let me=localStorage.getItem('name')||'',myPhoto=localStorage.getItem('photo')||'',last=0,first=true;
let current='group',recorder=null,chunks=[],recording=false;
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js');
let list='😀😁😂🤣😊😍😘😎🤩🥳😢😭😡👍👎👏🙏💪🔥❤️💔🎉🎂⚽🏀🚗📱💰✅❌⭐🌹☀️🌙🍕🍔☕';
let box=document.getElementById('emojis');
box.innerHTML=[...list].map(e=>'<span>'+e+'</span>').join('');
box.onclick=e=>{if(e.target.tagName=='SPAN'){let t=document.getElementById('txt');t.value+=e.target.textContent;t.focus();}};
document.getElementById('emojiBtn').onclick=()=>{box.style.display=box.style.display=='block'?'none':'block';};
document.getElementById('people').onclick=e=>{
  let el=e.target.closest('.person');if(!el)return;
  current=el.dataset.name;
  document.getElementById('title').textContent=current=='group'?'MyChat - Group':'DM: '+current;
  load();
};
document.getElementById('micBtn').onclick=async()=>{
  let btn=document.getElementById('micBtn');
  if(recording){recorder.stop();return;}
  try{
    let stream=await navigator.mediaDevices.getUserMedia({audio:true});
    recorder=new MediaRecorder(stream);chunks=[];
    recorder.ondataavailable=e=>chunks.push(e.data);
    recorder.onstop=()=>{
      recording=false;btn.textContent='🎤';btn.classList.remove('rec');
      stream.getTracks().forEach(t=>t.stop());
      let blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});
      let r=new FileReader();
      r.onload=async()=>{
        await fetch('/send',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({name:me,photo:myPhoto,to:current,text:'🎤 Voice note',audio:r.result})});
        load();
      };
      r.readAsDataURL(blob);
    };
    recorder.start();recording=true;btn.textContent='⏹️';btn.classList.add('rec');
  }catch(e){alert('Ruhusu microphone kwanza');}
};
document.getElementById('bell').onclick=async()=>{
  if(!('Notification' in window)){alert('Simu hii haisupport notifications');return;}
  let p=await Notification.requestPermission();
  alert(p=='granted'?'Notifications zimewashwa ✅':'Notifications zimekataliwa');
  if(p=='granted')notify('MyChat','Notifications zinafanya kazi 🎉');
};
function notify(title,body){
  if(!('Notification' in window)||Notification.permission!='granted')return;
  if(navigator.serviceWorker&&navigator.serviceWorker.controller){
    navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body:body,icon:'/icon-192.png',badge:'/icon-192.png'}));
  }else new Notification(title,{body:body,icon:'/icon-192.png'});
}
function showApp(){
  document.getElementById('login').style.display='none';
  document.getElementById('chat').style.display='block';
  document.getElementById('people').style.display='block';
  document.getElementById('bar').style.display='flex';
  heartbeat();load();setInterval(load,2000);setInterval(heartbeat,10000);
}
function heartbeat(){
  fetch('/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:me,photo:myPhoto})});
}
document.getElementById('join').onclick=()=>{
  me=document.getElementById('name').value.trim();
  if(!me){alert('Weka jina');return;}
  let f=document.getElementById('photo').files[0];
  if(f){let r=new FileReader();r.onload=()=>{myPhoto=r.result;save();};r.readAsDataURL(f);}
  else save();
};
function save(){localStorage.setItem('name',me);localStorage.setItem('photo',myPhoto);showApp();}
async function load(){
  let ur=await fetch('/users');let people=await ur.json();
  document.getElementById('people').innerHTML=
    '<span class="person '+(current=='group'?'active':'')+'" data-name="group">👥 Group</span> '+
    people.filter(p=>p.name!=me).map(p=>
    '<span class="person '+(current==p.name?'active':'')+'" data-name="'+p.name+'">'+
    (p.photo?'<img src="'+p.photo+'"> ':'')+p.name+'</span>').join(' ');
  let r=await fetch('/msgs');let data=await r.json();
  if(!first&&data.length>last){
    data.slice(last).forEach(m=>{
      if(m.name!=me&&(m.to=='group'||m.to==me))
        notify(m.name+(m.to==me?' (DM)':''),m.text);
    });
  }
  first=false;last=data.length;
  let shown=data.filter(m=>current=='group'
    ? (!m.to||m.to=='group')
    : ((m.name==me&&m.to==current)||(m.name==current&&m.to==me)));
  document.getElementById('chat').innerHTML=shown.length?shown.map(m=>
    '<div class="m '+(m.name==me?'me':'')+'">'+(m.photo?'<img src="'+m.photo+'"> ':'')+
    '<b>'+m.name+'</b><br>'+(m.audio?'<audio controls src="'+m.audio+'"></audio>':m.text)+'</div>').join('')
    :'<p style="text-align:center;color:#666">Hakuna messages hapa bado, anza kuandika 👇</p>';
  window.scrollTo(0,document.body.scrollHeight);
}
document.getElementById('send').onclick=sendMsg;
document.getElementById('txt').onkeydown=e=>{if(e.key=='Enter')sendMsg();};
async function sendMsg(){
  let t=document.getElementById('txt').value.trim();if(!t)return;
  document.getElementById('txt').value='';box.style.display='none';
  await fetch('/send',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({name:me,photo:myPhoto,to:current,text:t})});
  load();
}
if(me)showApp();
</script></body></html>`;
const manifest=JSON.stringify({name:'MyChat',short_name:'MyChat',start_url:'/',display:'standalone',background_color:'#075e54',theme_color:'#075e54',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/icon-512.png',sizes:'512x512',type:'image/png'}]});
const sw=`self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('/'));});`;
function body(req,cb){let d='';req.on('data',c=>d+=c);req.on('end',()=>cb(d?JSON.parse(d):{}));}
http.createServer(async(req,res)=>{
  if(req.url=='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end(page);}
  else if(req.url=='/manifest.json'){res.writeHead(200,{'Content-Type':'application/json'});res.end(manifest);}
  else if(req.url=='/sw.js'){res.writeHead(200,{'Content-Type':'text/javascript'});res.end(sw);}
  else if(req.url.startsWith('/icon-')){
    let s=req.url.includes('512')?512:192;
    if(!icons[s]){let r=await fetch(iconUrl(s));icons[s]=Buffer.from(await r.arrayBuffer());}
    res.writeHead(200,{'Content-Type':'image/png'});res.end(icons[s]);
  }
  else if(req.url=='/msgs'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(msgs));}
  else if(req.url=='/users'){
    res.writeHead(200,{'Content-Type':'application/json'});
    res.end(JSON.stringify(Object.keys(users).map(n=>({name:n,photo:users[n]}))));
  }
  else if(req.url=='/join'&&req.method=='POST')body(req,d=>{if(d.name)users[d.name]=d.photo;res.end('ok');});
  else if(req.url=='/send'&&req.method=='POST')body(req,d=>{msgs.push(d);res.end('ok');});
  else{res.writeHead(404);res.end('not found');}
}).listen(process.env.PORT||3000);
