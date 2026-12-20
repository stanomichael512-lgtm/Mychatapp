import http from 'http';
let msgs=[],users={},icons={};
const iconUrl=s=>`https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/WhatsApp.svg/${s}px-WhatsApp.svg.png`;
const page=`<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Mychatapp</title><link rel=manifest href=/manifest.json><link rel=icon href=/icon-192.png><style>
body{margin:0;font-family:sans-serif;background:#ece5dd}header{background:#075e54;color:#fff;padding:10px;display:flex;align-items:center;gap:10px}
header img{width:42px;height:42px;border-radius:50%;object-fit:cover;background:#fff;cursor:pointer}#users{display:flex;gap:8px;overflow:auto;padding:8px;background:#fff}
.user{text-align:center;font-size:12px;cursor:pointer;min-width:56px}.user img{width:48px;height:48px;border-radius:50%;object-fit:cover;background:#ddd}
#chat{padding:12px 12px 80px}.m{background:#fff;border-radius:10px;padding:8px;margin:8px 0;max-width:80%;display:flex;gap:8px}.m.me{background:#dcf8c6;margin-left:auto}
.m img{width:36px;height:36px;border-radius:50%;object-fit:cover;background:#ddd}.name{font-weight:bold;color:#075e54;font-size:13px}
#bar{position:fixed;bottom:0;left:0;right:0;display:flex;gap:8px;padding:10px;background:#f0f0f0}input{flex:1;padding:12px;border-radius:24px;border:1px solid #ccc}
button{background:#25d366;border:0;border-radius:24px;padding:0 18px;font-weight:bold}</style></head><body>
<header><img id=mypic title="Badilisha profile pic"><div><b>Mychatapp</b><div id=where>Group</div></div></header>
<input type=file id=file accept=image/* hidden><div id=users></div><div id=chat></div>
<div id=bar><input id=text placeholder="Type a message"><button id=send>Send</button></div><script>
let name=localStorage.name||prompt('Jina lako?')||'Guest';localStorage.name=name;
let pic=localStorage.pic||'/icon-192.png',target='Group';
mypic.src=pic;mypic.onclick=()=>file.click();
file.onchange=()=>{let img=new Image();img.onload=()=>{let c=document.createElement('canvas');c.width=c.height=128;c.getContext('2d').drawImage(img,0,0,128,128);pic=c.toDataURL('image/jpeg',.8);localStorage.pic=pic;mypic.src=pic;load()};img.src=URL.createObjectURL(file.files[0])};
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
async function load(){let r=await fetch('/data',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,pic})});let d=await r.json();
users.innerHTML='<div class=user onclick="setTarget(\\'Group\\')"><img src=/icon-192.png><div>Group</div></div>'+d.users.filter(u=>u.name!=name).map(u=>'<div class=user onclick="setTarget(this.dataset.n)" data-n="'+esc(u.name)+'"><img src="'+u.pic+'"><div>'+esc(u.name)+'</div></div>').join('');
chat.innerHTML=d.msgs.filter(m=>target=='Group'?m.to=='Group':(m.from==name&&m.to==target)||(m.from==target&&m.to==name)).map(m=>'<div class="m '+(m.from==name?'me':'')+'"><img src="'+m.pic+'"><div><div class=name>'+esc(m.from)+'</div>'+esc(m.text)+'</div></div>').join('');window.scrollTo(0,document.body.scrollHeight)}
function setTarget(t){target=t;where.textContent=t;load()}
send.onclick=async()=>{if(!text.value.trim())return;await fetch('/send',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({from:name,to:target,text:text.value,pic})});text.value='';load()};
text.onkeydown=e=>{if(e.key=='Enter')send.onclick()};
load();setInterval(load,2000);
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js');
</script></body></html>`;
function body(req){return new Promise(r=>{let b='';req.on('data',c=>b+=c);req.on('end',()=>r(JSON.parse(b||'{}')))})}
http.createServer(async(req,res)=>{
 let u=new URL(req.url,'http://x');
 if(u.pathname=='/manifest.json'){res.setHeader('content-type','application/manifest+json');return res.end(JSON.stringify({name:'Mychatapp',short_name:'Mychatapp',start_url:'/',scope:'/',display:'standalone',background_color:'#075e54',theme_color:'#075e54',icons:[192,512].map(s=>({src:'/icon-'+s+'.png',sizes:s+'x'+s,type:'image/png',purpose:'any'}))}))}
 if(u.pathname=='/sw.js'){res.setHeader('content-type','text/javascript');return res.end("self.addEventListener('fetch',e=>{})")}
 let im=u.pathname.match(/^\/icon-(192|512)\.png$/);
 if(im){let s=im[1];if(!icons[s])icons[s]=Buffer.from(await(await fetch(iconUrl(s),{headers:{'user-agent':'Mozilla/5.0 Mychatapp/1.0'}})).arrayBuffer());res.setHeader('content-type','image/png');return res.end(icons[s])}
 if(u.pathname=='/data'){let d=await body(req);users[d.name]={name:d.name,pic:d.pic||'/icon-192.png',t:Date.now()};res.setHeader('content-type','application/json');return res.end(JSON.stringify({msgs,users:Object.values(users).filter(x=>Date.now()-x.t<10000)}))}
 if(u.pathname=='/send'){let d=await body(req);if(d.text)msgs.push(d);msgs=msgs.slice(-200);return res.end('ok')}
 res.setHeader('content-type','text/html');res.end(page);
}).listen(process.env.PORT||3000);
