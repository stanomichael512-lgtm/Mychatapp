import http from 'http';
let msgs=[],users={};
let icon='https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/WhatsApp.svg/512px-WhatsApp.svg.png';
let page=`<!doctype html><html><head><meta name=viewport content="width=device-width,initial-scale=1"><link rel=manifest href=/manifest.json><title>Mychatapp</title><style>body{font-family:sans-serif;margin:0;background:#ece5dd}#top{background:#075e54;color:#fff;padding:12px;font-weight:bold}#users{padding:8px;background:#fff;overflow-x:auto;white-space:nowrap}button{border:0;border-radius:15px;padding:7px 12px;margin-right:6px;background:#ddd}button.on{background:#25d366}#msgs{padding:10px;height:65vh;overflow:auto}.m{background:#fff;border-radius:8px;padding:8px;margin:6px 0;max-width:80%}.me{background:#dcf8c6;margin-left:auto}.n{font-size:12px;color:#075e54;font-weight:bold}#bar{display:flex;padding:8px;background:#f0f0f0}#txt{flex:1;padding:12px;border-radius:20px;border:1px solid #ccc}#send{background:#25d366;color:#fff}</style></head><body>
<div id=top>Mychatapp - <span id=who>Group</span></div>
<div id=users></div><div id=msgs></div>
<div id=bar><input id=txt placeholder="Andika message"><button id=send>Tuma</button></div>
<script>
let name=localStorage.name||prompt('Jina lako?')||'Mgeni';localStorage.name=name;
let to='';
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function pick(t){to=t;document.getElementById('who').textContent=t?('DM: '+t):'Group';load()}
async function load(){
 let d=await(await fetch('/data?name='+encodeURIComponent(name))).json();
 let u='<button class="'+(to==''?'on':'')+'" onclick="pick(\\'\\')">Group</button>';
 d.users.forEach(x=>{if(x!=name)u+='<button class="'+(to==x?'on':'')+'" onclick="pick(this.textContent)">'+esc(x)+'</button>'});
 document.getElementById('users').innerHTML=u;
 let h='';
 d.msgs.filter(m=>to==''?!m.to:(m.to==to&&m.name==name)||(m.to==name&&m.name==to)).forEach(m=>{h+='<div class="m '+(m.name==name?'me':'')+'"><div class=n>'+esc(m.name)+'</div>'+esc(m.text)+'</div>'});
 let box=document.getElementById('msgs');box.innerHTML=h;box.scrollTop=box.scrollHeight;
}
async function send(){
 let t=document.getElementById('txt');if(!t.value.trim())return;
 await fetch('/send',{method:'POST',body:JSON.stringify({name:name,to:to,text:t.value})});
 t.value='';load();
}
document.getElementById('send').onclick=send;
document.getElementById('txt').onkeydown=e=>{if(e.key=='Enter')send()};
load();setInterval(load,1000);
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js');
</script></body></html>`;
http.createServer((req,res)=>{
 let u=new URL(req.url,'http://x');
 if(u.pathname=='/manifest.json'){res.setHeader('content-type','application/json');return res.end(JSON.stringify({name:'Mychatapp',short_name:'Mychatapp',start_url:'/',display:'standalone',background_color:'#ffffff',theme_color:'#075e54',icons:[{src:icon,sizes:'512x512',type:'image/png',purpose:'any'}]}))}
 if(u.pathname=='/sw.js'){res.setHeader('content-type','text/javascript');return res.end("self.addEventListener('fetch',e=>{})")}
 if(u.pathname=='/data'){
   let n=u.searchParams.get('name');if(n)users[n]=Date.now();
   let online=Object.keys(users).filter(x=>Date.now()-users[x]<10000);
   res.setHeader('content-type','application/json');
   return res.end(JSON.stringify({msgs:msgs.filter(m=>!m.to||m.to==n||m.name==n),users:online}));
 }
 if(u.pathname=='/send'){let b='';req.on('data',c=>b+=c);req.on('end',()=>{try{let m=JSON.parse(b);if(m.name&&m.text)msgs.push({name:String(m.name).slice(0,30),to:String(m.to||'').slice(0,30),text:String(m.text).slice(0,500)});if(msgs.length>500)msgs.shift()}catch(e){}res.end('ok')});return}
 res.setHeader('content-type','text/html');res.end(page);
}).listen(process.env.PORT||3000);
