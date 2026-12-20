import http from 'node:http';
let msgs=[],users={},icons={};
const iconUrl=s=>`https://placehold.co/${s}x${s}/075e54/ffffff/png?text=M`;
const page=`<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MyChat</title><link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#075e54">
<style>
body{font-family:sans-serif;margin:0;background:#ece5dd}
header{background:#075e54;color:#fff;padding:14px;font-size:20px;display:flex;justify-content:space-between;align-items:center}
header button{background:transparent;font-size:20px;padding:6px}
#people{background:#fff;padding:8px;display:none;gap:6px;overflow-x:auto;white-space:nowrap}
.person{display:inline-block;background:#e7f6ec;border:1px solid #25d366;border-radius:20px;padding:8px 12px;cursor:pointer;text-align:center}
.person.active{background:#25d366;color:#fff}
.person img{width:24px;height:24px;border-radius:50%;vertical-align:middle}
.person small{font-size:11px;opacity:.8}
.badge{background:#ff3b30;color:#fff;border-radius:50%;padding:2px 7px;font-size:12px;font-weight:bold}
#chat{padding:10px;padding-bottom:140px}
.m{background:#fff;border-radius:8px;padding:8px;margin:6px 0;max-width:80%}
.me{background:#dcf8c6;margin-left:auto}
.m img{width:32px;height:32px;border-radius:50%;vertical-align:middle}
.m audio{width:220px;max-width:100%}
.tick{float:right;color:#999;font-size:13px;margin-left:8px}
.tick.read{color:#34b7f1;font-weight:bold}
.inboxItem{background:#fff;border-radius:10px;padding:12px;margin:8px 0;cursor:pointer;display:flex;align-items:center;gap:10px}
.inboxItem img{width:44px;height:44px;border-radius:50%}
.inboxItem .info{flex:1;min-width:0}
.inboxItem .last{color:#666;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#bar{position:fixed;bottom:0;left:0;right:0;background:#f0f0f0;padding:8px;display:flex;gap:6px}
#txt{flex:1;padding:12px;border-radius:20px;border:1px solid #ccc;min-width:0}
button{background:#25d366;border:0;border-radius:20px;padding:12px 14px;color:#fff}
#emojiBtn,#micBtn{background:#fff;font-size:20px;padding:8px 10px}
#micBtn.rec{background:#ff3b30}
#emojis{display:none;position:fixed;bottom:65px;left:0;right:0;background:#fff;padding:10px;font-size:28px;line-height:1.6;max-height:200px;overflow:auto}
#emojis span{cursor:pointer;padding:4px}
#login{padding:20px;text-align:center}
input{padding:12px;margin:6px;width:80%}
#profilePanel{display:none;position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:10}
#profileCard{background:#fff;margin:60px 20px;border-radius:16px;padding:20px;text-align:center}
#profilePreview{width:110px;height:110px;border-radius:50%;object-fit:cover;background:#ddd}
#cancelProfile{background:#999}
</style></head><body>
<header><span id="title">MyChat - Group</span><span>
<button id="profileBtn">👤</button><button id="bell">🔔</button></span></header>
<div id="login">
<h3>Welcome to MyChat</h3>
<input id="name" placeholder="Your name"><br>
<input id="photo" type="file" accept="image/*"><br>
<button id="join">Join</button>
</div>
<div id="people"></div>
<div id="chat" style="display:none"></div>
<div id="emojis"></div>
<div id="bar" style="display:none">
<button id="emojiBtn">😀</button>
<input id="txt" placeholder="Type a message...">
<button id="micBtn">🎤</button>
<button id="send">Send</button>
</div>
<div id="profilePanel"><div id="profileCard">
<h3>My Profile</h3>
<img id="profilePreview"><br>
<input id="profileName" placeholder="Your name"><br>
<input id="profilePhoto" type="file" accept="image/*"><br>
<button id="saveProfile">Save</button>
<button id="cancelProfile">Cancel</button>
<p style="color:#666;font-size:13px">Other people will see this picture and name</p>
</div></div>
<script>
let me=localStorage.getItem('name')||'',myPhoto=localStorage.getItem('photo')||'',last=0,first=true;
let current='group',recorder=null,chunks=[],recording=false,newPhoto='';
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js');
let list='😀😁😂🤣😊😍😘😎🤩🥳😢😭😡👍👎👏🙏💪🔥❤️💔🎉🎂⚽🏀🚗📱💰✅❌⭐🌹☀️🌙🍕🍔☕';
let box=document.getElementById('emojis');
box.innerHTML=[...list].map(e=>'<span>'+e+'</span>').join('');
box.onclick=e=>{if(e.target.tagName=='SPAN'){let t=document.getElementById('txt');t.value+=e.target.textContent;t.focus();}};
document.getElementById('emojiBtn').onclick=()=>{box.style.display=box.style.display=='block'?'none':'block';};
function processPhoto(file,cb){
  let img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{
    let c=document.createElement('canvas');c.width=200;c.height=200;
    let x=c.getContext('2d'),s=Math.min(img.width,img.height);
    x.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,200,200);
    URL.revokeObjectURL(url);cb(c.toDataURL('image/jpeg',0.8));
  };
  img.src=url;
}
document.getElementById('profileBtn').onclick=()=>{
  if(!me){alert('Join first');return;}
  newPhoto=myPhoto;
  document.getElementById('profileName').value=me;
  document.getElementById('profilePreview').src=myPhoto||'';
  document.getElementById('profilePanel').style.display='block';
};
document.getElementById('profilePhoto').onchange=e=>{
  let f=e.target.files[0];if(!f)return;
  processPhoto(f,p=>{newPhoto=p;document.getElementById('profilePreview').src=p;});
};
document.getElementById('cancelProfile').onclick=()=>{
  document.getElementById('profilePanel').style.display='none';
};
document.getElementById('saveProfile').onclick=()=>{
  let n=document.getElementById('profileName').value.trim();
  if(!n){alert('Please enter your name');return;}
  me=n;myPhoto=newPhoto;
  localStorage.setItem('name',me);localStorage.setItem('photo',myPhoto);
  document.getElementById('profilePanel').style.display='none';
  heartbeat();load();alert('Profile saved ✅');
};
function openChat(name){
  current=name;
  document.getElementById('title').textContent=
    name=='group'?'MyChat - Group':name=='inbox'?'📥 Inbox':'DM: '+name;
  heartbeat();load();
}
document.getElementById('people').onclick=e=>{
  let el=e.target.closest('.person');if(!el)return;
  openChat(el.dataset.name);
};
document.getElementById('chat').onclick=e=>{
  let el=e.target.closest('.inboxItem');if(!el)return;
  openChat(el.dataset.name);
};
document.getElementById('micBtn').onclick=async()=>{
  if(current=='inbox'){alert('Choose a person from Inbox first');return;}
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
  }catch(e){alert('Please allow microphone access first');}
};
document.getElementById('bell').onclick=async()=>{
  if(!('Notification' in window)){alert('This phone does not support notifications');return;}
  let p=await Notification.requestPermission();
  alert(p=='granted'?'Notifications are on ✅':'Notifications were blocked');
  if(p=='granted')notify('MyChat','Notifications are working 🎉');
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
  heartbeat();load();setInterval(load,2000);setInterval(heartbeat,5000);
}
function heartbeat(){
  fetch('/join',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({name:me,photo:myPhoto,reading:current})});
}
document.getElementById('join').onclick=()=>{
  me=document.getElementById('name').value.trim();
  if(!me){alert('Please enter your name');return;}
  let f=document.getElementById('photo').files[0];
  if(f)processPhoto(f,p=>{myPhoto=p;save();});
  else save();
};
function save(){localStorage.setItem('name',me);localStorage.setItem('photo',myPhoto);showApp();}
async function load(){
  if(current!='inbox'){
    await fetch('/read',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({name:me,chat:current})});
  }
  let ur=await fetch('/users');let people=await ur.json();
  let r=await fetch('/msgs');let data=await r.json();
  let unreadTotal=data.filter(m=>m.to==me&&!(m.readBy||[]).includes(me)).length;
  document.getElementById('people').innerHTML=
    '<span class="person '+(current=='inbox'?'active':'')+'" data-name="inbox">📥 Inbox '+
    (unreadTotal?'<span class="badge">'+unreadTotal+'</span>':'')+'<br><small>your DMs</small></span> '+
    '<span class="person '+(current=='group'?'active':'')+'" data-name="group">👥 Group<br><small>everyone</small></span> '+
    people.filter(p=>p.name!=me).map(p=>
    '<span class="person '+(current==p.name?'active':'')+'" data-name="'+p.name+'">'+
    (p.online?'🟢 ':'⚪ ')+(p.photo?'<img src="'+p.photo+'"> ':'')+p.name+
    '<br><small>'+(p.online?'online':'offline')+'</small></span>').join(' ');
  if(!first&&data.length>last){
    data.slice(last).forEach(m=>{
      if(m.name!=me&&(m.to=='group'||m.to==me))
        notify(m.name+(m.to==me?' (DM)':''),m.text);
    });
  }
  first=false;last=data.length;
  if(current=='inbox'){
    let names=[...new Set(data.filter(m=>m.to==me||m.name==me&&m.to&&m.to!='group')
      .map(m=>m.name==me?m.to:m.name))];
    document.getElementById('chat').innerHTML=names.length?names.map(n=>{
      let conv=data.filter(m=>(m.name==me&&m.to==n)||(m.name==n&&m.to==me));
      let lastMsg=conv[conv.length-1];
      let unread=conv.filter(m=>m.to==me&&!(m.readBy||[]).includes(me)).length;
      let person=people.find(p=>p.name==n)||{};
      return '<div class="inboxItem" data-name="'+n+'">'+
      (person.photo?'<img src="'+person.photo+'">':'<span style="font-size:36px">👤</span>')+
      '<div class="info"><b>'+(person.online?'🟢 ':'⚪ ')+n+'</b>'+
      '<div class="last">'+(lastMsg.name==me?'You: ':'')+lastMsg.text+'</div></div>'+
      (unread?'<span class="badge">'+unread+'</span>':'')+'</div>';
    }).join('')
    :'<p style="text-align:center;color:#666">Inbox is empty 📥<br>No DMs yet</p>';
    return;
  }
  let shown=data.filter(m=>current=='group'
    ? (!m.to||m.to=='group')
    : ((m.name==me&&m.to==current)||(m.name==current&&m.to==me)));
  document.getElementById('chat').innerHTML=shown.length?shown.map(m=>{
    let tick='';
    if(m.name==me){
      let read=m.readBy&&m.readBy.length>0;
      tick='<span class="tick '+(read?'read':'')+'">'+(read?'✓✓':'✓')+'</span>';
    }
    return '<div class="m '+(m.name==me?'me':'')+'">'+(m.photo?'<img src="'+m.photo+'"> ':'')+
    '<b>'+m.name+'</b><br>'+(m.audio?'<audio controls src="'+m.audio+'"></audio>':m.text)+tick+'</div>';
  }).join('')
    :'<p style="text-align:center;color:#666">No messages here yet, start typing 👇</p>';
  window.scrollTo(0,document.body.scrollHeight);
}
document.getElementById('send').onclick=sendMsg;
document.getElementById('txt').onkeydown=e=>{if(e.key=='Enter')sendMsg();};
async function sendMsg(){
  if(current=='inbox'){alert('Choose a person from Inbox first');return;}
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
    res.end(JSON.stringify(Object.keys(users).map(n=>({
      name:n,photo:users[n].photo,online:Date.now()-users[n].last<12000
    }))));
  }
  else if(req.url=='/join'&&req.method=='POST')body(req,d=>{
    if(d.name)users[d.name]={photo:d.photo,last:Date.now(),reading:d.reading};
    res.end('ok');
  });
  else if(req.url=='/read'&&req.method=='POST')body(req,d=>{
    msgs.forEach(m=>{
      let mine=d.chat=='group'
        ? (!m.to||m.to=='group')
        : (m.name==d.chat&&m.to==d.name);
      if(mine&&m.name!=d.name){
        m.readBy=m.readBy||[];
        if(!m.readBy.includes(d.name))m.readBy.push(d.name);
      }
    });
    res.end('ok');
  });
  else if(req.url=='/send'&&req.method=='POST')body(req,d=>{d.readBy=[];msgs.push(d);res.end('ok');});
  else{res.writeHead(404);res.end('not found');}
}).listen(process.env.PORT||3000);
