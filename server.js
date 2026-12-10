const http=require('http'),os=require('os'),fs=require('fs'),path=require('path');
const store=new Map(),subs=new Set(),PORT=process.env.PORT||3000;
const send=(r,v)=>r.write('data: '+JSON.stringify(v)+'\n\n');
const val=s=>{if(s.k==='doc')return store.get(s.p)||null;const pre=s.p+'/';
return [...store].filter(([k])=>k.startsWith(pre)&&!k.slice(pre.length).includes('/')).map(([k,d])=>[k.slice(pre.length),d])};
http.createServer((req,res)=>{
const u=new URL(req.url,'http://x');
if(u.pathname==='/sub'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});
const s={k:u.searchParams.get('k'),p:u.searchParams.get('p'),res};subs.add(s);send(res,val(s));req.on('close',()=>subs.delete(s))}
else if(u.pathname==='/set'&&req.method==='POST'){let b='';req.on('data',c=>b+=c);req.on('end',()=>{
const{p,d}=JSON.parse(b);store.set(p,d);
subs.forEach(s=>{if(s.k==='doc'?p===s.p:p.startsWith(s.p+'/'))send(s.res,val(s))});res.end('ok')})}
else{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(fs.readFileSync(path.join(__dirname,'index.html')))}
}).listen(PORT,'0.0.0.0',()=>{
console.log('\nИГРА ЗАПУЩЕНА!\n\nНа этом компьютере открой: http://localhost:'+PORT);
for(const l of Object.values(os.networkInterfaces()))for(const i of l)if(i.family==='IPv4'&&!i.internal)console.log('Друзья с телефонов (та же Wi-Fi сеть): http://'+i.address+':'+PORT);
console.log('\nЧтобы остановить: закрой это окно или нажми Ctrl+C')});
setInterval(()=>subs.forEach(s=>s.res.write(': ping\n\n')),20000);
