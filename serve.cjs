const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {sync} = require('./sync-character.cjs');
const root = path.join(__dirname, 'dist');
const PORT = 8031;
function readSnapshot(){
  try {const text=fs.readFileSync(path.join(root,'character-data.js'),'utf8');const prefix='window.hordeCharacterSnapshot = ';if(!text.startsWith(prefix))return null;return JSON.parse(text.slice(prefix.length).trim().replace(/;$/,''));}catch{return null;}
}
function createGuideServer({refresh=sync}={}){
  let pending;
  function refreshOnce(){if(!pending)pending=Promise.resolve().then(refresh).finally(()=>{pending=null;});return pending;}
  const server=http.createServer(async(req,res)=>{
    const host=req.headers.host||'';
    if(!/^127\.0\.0\.1:\d+$/.test(host)){res.writeHead(403).end('Local access only');return;}
    const origin='http://'+host;
    if(req.headers.origin && req.headers.origin!==origin){res.writeHead(403).end('Open the guide at '+origin);return;}
    const url=new URL(req.url,origin);
    const json=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
    if(url.pathname==='/api/character'){
      if(req.method==='POST'){
        try{const snapshot=await refreshOnce();json(200,{snapshot});}
        catch{json(502,{error:'Could not refresh from Blizzard. Your last saved snapshot is retained; try again shortly.'});}
      }else if(req.method==='GET'){json(200,{snapshot:readSnapshot()});}
      else{res.setHeader('Allow','GET, POST');json(405,{error:'Method not allowed'});}
      return;
    }
    if(url.pathname==='/api/health'){json(200,{service:'horde-field-guide',refreshMinutes:30});return;}
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return;}
    let name;try{name=decodeURIComponent(url.pathname==='/'?'index.html':url.pathname.slice(1));}catch{res.writeHead(400).end();return;}
    const file=path.resolve(root,name);
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    fs.readFile(file,(err,data)=>{
      if(err){res.writeHead(404).end('Not found');return;}
      res.writeHead(200,{'Cache-Control':'no-store','Content-Type':({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream'});
      res.end(req.method==='HEAD'?undefined:data);
    });
  });
  return {server,refreshOnce};
}
if(require.main===module){
  const {server,refreshOnce}=createGuideServer();
  server.on('error',e=>{console.error(e.message);process.exitCode=1;});
  server.listen(PORT,'127.0.0.1',()=>{
    console.log(`Horde Field Guide: http://127.0.0.1:${PORT}`);
    refreshOnce().catch(e=>console.error(e.message));
    const timer=setInterval(()=>refreshOnce().catch(e=>console.error(e.message)),30*60*1000);server.on('close',()=>clearInterval(timer));
  });
}
module.exports={createGuideServer,PORT};

