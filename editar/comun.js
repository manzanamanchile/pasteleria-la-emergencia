// Herramientas compartidas del editor de pastelerialaemergencia.cl
// La llave de GitHub nunca está escrita aquí: va cifrada con la contraseña del dueño en editar/acceso.json
(()=>{
if(window.LE)return;
const C={
 REPO:"manzanamanchile/pasteleria-la-emergencia",
 RAMA:"claude/project-thread-30xx8c",      // rama que publica GitHub Pages
 CARPETA:"",                                // carpeta de la web dentro del repositorio ("" = raíz)
 ORIGEN:"https://pastelerialaemergencia.cl/",
 ACCESO:"editar/acceso.json",
 PRODFILE:"productos.js",
 PAGINAS:[["index.html","Inicio"],["pedir.html","Pide aquí"],["nosotros.html","Quiénes somos"],["cafeterias.html","Cafeterías (por mayor)"],["contacto.html","Contacto"],["terminos.html","Términos y condiciones"],["devoluciones.html","Cambios y devoluciones"],["privacidad.html","Privacidad"],["cookies.html","Cookies"]],
 ITER:600000,
 MINCLAVE:12
};
C.SITIO=C.ORIGEN+C.CARPETA;
C.API="https://api.github.com/repos/"+C.REPO;
C.CREAR="https://github.com/settings/personal-access-tokens/new?name="+encodeURIComponent("Editor web La Emergencia")+"&description="+encodeURIComponent("Guardar cambios desde el modo edición de pastelerialaemergencia.cl")+"&expires_in=366&contents=write";

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clp=n=>"$"+Math.round(+n||0).toLocaleString("es-CL");
const slug=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"foto";
const ss={get:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}},del:k=>{try{sessionStorage.removeItem(k)}catch(e){}}};

// ===== GitHub =====
let TOKEN=ss.get("le-token")||"";
async function gh(path,opt={},tok=TOKEN){
 const r=await fetch(C.API+path,{...opt,headers:{Authorization:"Bearer "+tok,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(opt.body?{"Content-Type":"application/json"}:{})},cache:"no-store"});
 if(r.status===401){const e=new Error("La llave de GitHub venció o fue borrada. Entra a pastelerialaemergencia.cl/editar/ y pon una nueva.");e.auth=1;throw e}
 if(r.status===403||(r.status===404&&opt.method)){const e=new Error("La llave de GitHub no tiene permiso para guardar. Debe tener el repositorio pasteleria-la-emergencia y Contents en \"Read and write\".");e.perm=1;throw e}
 if(!r.ok){let t="";try{t=(await r.json()).message}catch(e){}const e=new Error("GitHub respondió "+r.status+(t?": "+t:""));e.status=r.status;throw e}
 return r.json();
}
const dec=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g,"")),c=>c.charCodeAt(0)));
async function leerRepo(p){const j=await gh("/contents/"+p+"?ref="+encodeURIComponent(C.RAMA));return {text:dec(j.content),sha:j.sha}}
const leer=f=>leerRepo(C.CARPETA+f);

// Guarda varios archivos en un solo cambio (commit). files: [{path,text,sha}] ; fotos: {ruta: base64}
async function commit({files=[],fotos={},mensaje}){
 for(const x of files)if(x.sha!==undefined){
  let cur=null;try{cur=(await gh("/contents/"+x.path+"?ref="+encodeURIComponent(C.RAMA))).sha}catch(e){if(e.status!==404)throw e}
  if(cur!==x.sha)throw new Error("La página se cambió desde otro lado mientras editabas. Recarga la página y vuelve a hacer el cambio.");
 }
 const ref=await gh("/git/ref/heads/"+C.RAMA),base=ref.object.sha,bc=await gh("/git/commits/"+base),tree=[],nuevos={};
 for(const p in fotos){const b=await gh("/git/blobs",{method:"POST",body:JSON.stringify({content:fotos[p],encoding:"base64"})});tree.push({path:p,mode:"100644",type:"blob",sha:b.sha})}
 for(const x of files){const b=await gh("/git/blobs",{method:"POST",body:JSON.stringify({content:x.text,encoding:"utf-8"})});nuevos[x.path]=b.sha;tree.push({path:x.path,mode:"100644",type:"blob",sha:b.sha})}
 const t=await gh("/git/trees",{method:"POST",body:JSON.stringify({base_tree:bc.tree.sha,tree})});
 const c=await gh("/git/commits",{method:"POST",body:JSON.stringify({message:mensaje,tree:t.sha,parents:[base]})});
 await gh("/git/refs/heads/"+C.RAMA,{method:"PATCH",body:JSON.stringify({sha:c.sha})});
 return nuevos;
}

// ===== Acceso con correo y contraseña =====
const te=new TextEncoder();
const b64=buf=>{let s="";new Uint8Array(buf).forEach(x=>s+=String.fromCharCode(x));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const normEmail=e=>String(e).trim().toLowerCase();
async function sha(s){return [...new Uint8Array(await crypto.subtle.digest("SHA-256",te.encode(s)))].map(x=>x.toString(16).padStart(2,"0")).join("")}
async function clave(email,pass,salt,iter){
 const k=await crypto.subtle.importKey("raw",te.encode(pass+"\u0000"+normEmail(email)),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations:iter},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
const pista=e=>{const [u,d]=normEmail(e).split("@");return u.slice(0,2)+"•••@"+(d||"").slice(0,1)+"•••"};
async function nuevaCuenta(email,pass,token){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},await clave(email,pass,salt,C.ITER),te.encode(token));
 return {id:await sha("le|"+normEmail(email)),pista:pista(email),iter:C.ITER,salt:b64(salt),iv:b64(iv),ct:b64(ct)};
}
async function leerAcceso(){
 // es público (va cifrado), así que se puede leer sin llave
 const r=await fetch(C.API+"/contents/"+C.ACCESO+"?ref="+encodeURIComponent(C.RAMA),{headers:{Accept:"application/vnd.github.raw+json"},cache:"no-store"}).catch(()=>null);
 if(r&&r.ok)return JSON.parse(await r.text());
 if(r&&r.status===404)return null;
 try{const q=await fetch(C.ORIGEN+C.ACCESO+"?n="+Date.now(),{cache:"no-store"});if(q.ok)return await q.json();if(q.status===404)return null}catch(e){}
 throw new Error("No se pudo revisar el acceso. Revisa tu conexión a internet.");
}
async function login(email,pass){
 const acc=await leerAcceso();
 if(!acc||!acc.cuentas||!acc.cuentas.length){const e=new Error("Todavía no hay un acceso creado. Créalo en pastelerialaemergencia.cl/editar/");e.sinAcceso=1;throw e}
 const id=await sha("le|"+normEmail(email)),c=acc.cuentas.find(x=>x.id===id);
 const malo=()=>new Error("Correo o contraseña incorrectos.");
 if(!c){await clave(email,pass,new Uint8Array(16),C.ITER);throw malo()} // misma demora aunque el correo no exista
 let tok;
 try{tok=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(c.iv)},await clave(email,pass,unb64(c.salt),c.iter||C.ITER),unb64(c.ct)))}catch(e){throw malo()}
 await gh("/git/ref/heads/"+C.RAMA,{},tok); // revisa que la llave de GitHub siga sirviendo
 TOKEN=tok;ss.set("le-token",tok);ss.set("le-correo",normEmail(email));return acc;
}
async function guardarAcceso(acc,mensaje,tok=TOKEN){
 const old=TOKEN;TOKEN=tok;
 try{let sh;try{sh=(await gh("/contents/"+C.ACCESO+"?ref="+encodeURIComponent(C.RAMA))).sha}catch(e){if(e.status!==404)throw e;sh=null}
  await commit({files:[{path:C.ACCESO,text:JSON.stringify(acc,null,1)+"\n",sha:sh}],mensaje});}
 finally{TOKEN=old}
}
function cerrar(){TOKEN="";ss.del("le-token");ss.del("le-correo")}

// ===== Bloques editables de una página =====
const INLINE=new Set(["I","B","EM","STRONG","BR","SMALL","SPAN","U","A","S","SUP","SUB","MARK"]);
const BLOCK=new Set(["H1","H2","H3","H4","H5","H6","P","BLOCKQUOTE","LI","FIGCAPTION","LABEL","DT","DD","TD","TH","SUMMARY","FIGURE"]);
const SKIP=new Set(["SCRIPT","STYLE","NOSCRIPT","TEMPLATE","SVG","BUTTON","SELECT","TEXTAREA","INPUT","IFRAME","OUTPUT","HEADER","NAV"]);
const leafy=el=>[...el.querySelectorAll("*")].every(x=>INLINE.has(x.tagName));
const region=el=>{const r=el.closest("footer");return r?"FOOTER":""};
function bloques(root){
 const out=[];
 (function visit(el){
  for(const ch of el.children){
   const t=ch.tagName;
   if(SKIP.has(t)||ch.classList.contains("le-ui")||ch.getAttribute("aria-hidden")==="true"||ch.hasAttribute("hidden"))continue;
   if(t==="IMG"){out.push({type:"img",el:ch});continue}
   if(t==="FIGURE"&&!ch.querySelector("img")&&ch.textContent.trim()){out.push({type:"slot",el:ch});continue}
   const isBlock=BLOCK.has(t)||(INLINE.has(t)&&t!=="BR"&&!BLOCK.has(el.tagName));
   if(isBlock&&leafy(ch)&&ch.textContent.trim()){out.push({type:"text",el:ch});continue}
   visit(ch);
  }
 })(root);
 return out;
}
const linksExt=el=>[...(el.tagName==="A"?[el]:[]),...el.querySelectorAll("a")].filter(a=>/^(https?:|mailto:|tel:)/.test(a.getAttribute("href")||""));
function limpiar(box){
 box.querySelectorAll("div,p").forEach(d=>{const f=document.createDocumentFragment();if(d.previousSibling)f.append(document.createElement("br"));f.append(...d.childNodes);d.replaceWith(f)});
 box.querySelectorAll("*").forEach(x=>{if(!INLINE.has(x.tagName))x.replaceWith(...x.childNodes)});
 box.querySelectorAll("[contenteditable],[class^=le-]").forEach(x=>x.removeAttribute("contenteditable"));
 return box.innerHTML.replace(/&nbsp;/g," ").replace(/(<br>)+$/,"");
}
// cambios del pie de página: se repiten en todas las páginas
function aplicarOps(doc,ops){
 let ch=false;const bl=bloques(doc.body).filter(b=>b.type==="text"&&region(b.el));
 for(const op of ops){
  if(op.html!=null)bl.forEach(b=>{if(b.el.tagName===op.tag&&b.el.innerHTML===op.orig){b.el.innerHTML=op.html;ch=true}});
  if(op.hrefNew!=null)doc.querySelectorAll("footer a").forEach(a=>{if(a.getAttribute("href")===op.hrefOld){a.setAttribute("href",op.hrefNew);ch=true}});
 }
 return ch;
}
function htmlDe(doc,orig){
 const d=doc.cloneNode(true);
 d.querySelectorAll("[contenteditable]").forEach(x=>x.removeAttribute("contenteditable"));
 const m=String(orig||"").match(/^\s*<!doctype[^>]*>\s*/i);
 return (m?m[0]:"<!doctype html>\n")+d.documentElement.outerHTML+"\n";
}

// ===== Productos =====
function parseProductos(text){
 const w={};new Function("window",text)(w);
 const i=text.indexOf("window.CATEGORIAS");
 return {head:i>0?text.slice(0,i):"",cats:[...(w.CATEGORIAS||[])],prods:JSON.parse(JSON.stringify(w.PRODUCTOS||[]))};
}
function productosJS(P){
 const clean=p=>{const o={id:p.id,cat:p.cat,nombre:p.nombre,desc:p.desc||"",foto:p.foto||""};if(p.foto2)o.foto2=p.foto2;if(p.destacado)o.destacado=true;o.tamanos=p.tamanos.map(t=>t[2]?[t[0],+t[1],+t[2]]:[t[0],+t[1]]);if(p.nota)o.nota=p.nota;
  for(const k in p)if(!(k in o)&&!k.startsWith("_")&&!["foto2","destacado","nota"].includes(k))o[k]=p[k]; // conserva campos que agregue la web
  return o};
 return P.head+"window.CATEGORIAS = "+JSON.stringify(P.cats)+";\nwindow.PRODUCTOS = [\n "+P.prods.map(p=>JSON.stringify(clean(p))).join(",\n ")+"\n];\n";
}

// ===== Fotos: se achican a 1600 px y se guardan como JPG =====
async function prepararFoto(file,nombre){
 const url=URL.createObjectURL(file);const im=new Image();im.src=url;await im.decode();
 const s=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));
 const c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);
 const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
 const data=c.toDataURL("image/jpeg",.85);
 return {path:"fotos/"+slug(nombre)+"-"+Date.now().toString(36)+".jpg",b64:data.split(",")[1],url:data};
}
function elegirArchivo(){return new Promise(res=>{const i=document.createElement("input");i.type="file";i.accept="image/*";i.style.display="none";i.onchange=()=>{res(i.files[0]||null);i.remove()};document.body.append(i);i.click()})}

// avisa cuando el cambio ya se ve en la página publicada
function esperar(url,text,cb){
 const t0=Date.now();let n=0,stop=false;
 const paso=async()=>{if(stop)return;
  cb("pub",Math.round((Date.now()-t0)/1000));
  try{const r=await fetch(url+"?nocache="+Date.now(),{cache:"no-store"});if(r.ok&&(await r.text())===text){cb("ok");return}}catch(e){}
  if(Date.now()-t0>6*60000){cb("tarde");return}
  setTimeout(paso,n++<3?8000:15000);
 };paso();return ()=>{stop=true};
}

let tt;function toast(m){let t=document.getElementById("le-toast");if(!t){t=document.createElement("div");t.id="le-toast";t.className="le-ui le-toast";document.body.append(t)}t.textContent=m;t.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("show"),2800)}

// ===== Estilos de las ventanas del editor (todo con prefijo le-) =====
const css=`
.le-ui,.le-ui *{box-sizing:border-box;font-family:"Nunito",system-ui,sans-serif;letter-spacing:normal;text-transform:none}
.le-dlg{border:0;padding:0;width:min(560px,100vw);max-width:100vw;max-height:100dvh;background:#fffdfb;color:#3d2f31;box-shadow:0 10px 40px #3d2f3140}
.le-dlg.full{height:100dvh;margin:0 auto}
.le-dlg::backdrop{background:#3d2f3166}
.le-dh{position:sticky;top:0;background:#fffdfb;display:flex;gap:10px;align-items:center;padding:12px 16px;border-bottom:1px solid #eddcd7;z-index:2}
.le-dh h2{flex:1;margin:0;font:500 22px/1.15 "Bodoni Moda",Georgia,serif}
.le-db{padding:6px 16px 40px}
.le-ui label.le-l{display:block;font-weight:800;font-size:13px;margin:14px 0 6px;color:#3d2f31}
.le-ui .le-in{width:100%;border:1px solid #eddcd7;background:#fff;padding:11px 12px;border-radius:0;font-size:16px;color:#3d2f31;margin:0}
.le-ui textarea.le-in{min-height:90px;resize:vertical}
.le-ui .le-in:focus{outline:2px solid #b5646a;outline-offset:1px}
.le-b{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid #3d2f31;background:#fff;color:#3d2f31;padding:10px 16px;font-weight:800;font-size:14px;cursor:pointer;min-height:44px;margin:0;text-decoration:none;border-radius:0;line-height:1.2}
.le-b.f{background:#3d2f31;color:#fff}.le-b.r{background:#b5646a;border-color:#b5646a;color:#fff}.le-b.d{color:#b3261e;border-color:#e2b8b4}
.le-b.sm{padding:6px 12px;min-height:38px;font-size:13px}.le-b.w{width:100%}.le-b:disabled{opacity:.45;cursor:default}
.le-hint{font-size:13px;color:#6e5d5f;margin:6px 0 0;line-height:1.45}
.le-msg{padding:10px 12px;margin:12px 0 0;font-size:14px;background:#fbe9e7;color:#b3261e}
.le-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.le-row .le-b{flex:1}
.le-th{width:110px;height:110px;flex:0 0 110px;background:#f8ecea;display:grid;place-items:center;font:italic 13px Georgia,serif;color:#c9a19c;overflow:hidden}
.le-th img{width:100%;height:100%;object-fit:cover;display:block}
.le-foto{display:flex;gap:14px;align-items:center}
.le-sz{display:grid;grid-template-columns:1fr 104px 44px;gap:6px;margin-bottom:8px}
.le-sz .le-min{grid-column:1/3}
.le-x{border:1px solid #eddcd7;background:#fff;height:44px;font-size:20px;cursor:pointer;color:#b3261e}
.le-chk{display:flex;gap:10px;align-items:center;margin-top:16px;font-weight:700;font-size:15px}
.le-chk input{width:22px;height:22px;accent-color:#b5646a;margin:0}
.le-cat{display:flex;gap:6px;margin-bottom:8px}.le-cat .le-in{flex:1}.le-cat button{width:44px;border:1px solid #eddcd7;background:#fff;cursor:pointer;font-size:16px}
.le-toast{position:fixed;left:50%;top:14px;transform:translate(-50%,-150%);transition:transform .25s;background:#3d2f31;color:#fff;padding:10px 16px;font-weight:700;font-size:14px;z-index:2147483647;max-width:92vw;text-align:center}
.le-toast.show{transform:translate(-50%,0)}
.le-spin{display:inline-block;width:14px;height:14px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:le-s 1s linear infinite;vertical-align:-2px}
@keyframes le-s{to{transform:rotate(1turn)}}
`;
function estilos(){if(document.getElementById("le-css"))return;const s=document.createElement("style");s.id="le-css";s.textContent=css;document.head.append(s)}

window.LE={C,esc,clp,slug,gh,leer,leerRepo,commit,login,cerrar,leerAcceso,guardarAcceso,nuevaCuenta,sha,normEmail,
 token:()=>TOKEN,correo:()=>ss.get("le-correo")||"",setToken:t=>{TOKEN=t},
 bloques,region,limpiar,linksExt,aplicarOps,htmlDe,parseProductos,productosJS,prepararFoto,elegirArchivo,esperar,toast,estilos,INLINE};
})();
