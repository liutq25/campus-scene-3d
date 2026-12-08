/* Local-only browser entry. No installation or external network access required. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),port=Number(process.argv[2]||8765);
const entry='校园运动场场景还原.html';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.cjs':'text/plain; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.map':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.glb':'model/gltf-binary','.ico':'image/x-icon'};
http.createServer((req,res)=>{
 const headers={'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'};
 if(req.url==='/__campus_health'){
  res.writeHead(200,{...headers,'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify({service:'campus-scene',root,pid:process.pid}));return;
 }
 let name;try{name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);}catch{res.writeHead(400);res.end('Invalid path');return;}
 if(name==='/')name='/'+entry;
 let file=path.resolve(root,'.'+name);
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end('Forbidden');return;}
 try{
  let stat=fs.statSync(file);if(stat.isDirectory()){file=path.join(file,'index.html');stat=fs.statSync(file);}
  if(!stat.isFile())throw Error();
  res.writeHead(200,{...headers,'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','Content-Length':stat.size});
  if(req.method==='HEAD'){res.end();return;}
  const stream=fs.createReadStream(file);stream.on('error',()=>res.destroy());stream.pipe(res);
 }catch{res.writeHead(404,{...headers,'Content-Type':'text/plain; charset=utf-8'});res.end('File not found');}
}).listen(port,'127.0.0.1',()=>process.stdout.write('Campus ready: http://127.0.0.1:'+port+'/\n'));
