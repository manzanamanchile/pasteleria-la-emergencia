// Modo edición de pastelerialaemergencia.cl: se abre con la ruedita ⚙ del menú
(async()=>{
if(window.LEmodo)return;
const cargarJS=src=>new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=()=>rej(new Error("No se pudo cargar el editor"));document.head.append(s)});
const pendiente=[];window.LEmodo={abrir:()=>pendiente.push(1)};
if(!window.LE)await cargarJS("/editar/comun.js?v=4");
const LE=window.LE,C=LE.C,esc=LE.esc,clp=LE.clp;
LE.estilos();
const css=document.createElement("style");css.textContent=`
body.le-on{padding-bottom:150px!important}
.le-on .le-ed{outline:1.5px dashed #b5646aaa;outline-offset:3px;cursor:text;-webkit-user-modify:read-write}
.le-on .le-ed:focus{outline:2px solid #b5646a;background:#ffffffb0}
.le-on .le-im{outline:3px dashed #b5646a;outline-offset:-3px;cursor:pointer}
.le-on #lista [data-id],.le-on #slider a{outline:2px dashed #b5646aaa;outline-offset:-2px}
.le-on #floatcart{display:none!important}
.le-may{grid-column:1/-1;display:grid;grid-template-columns:auto 1fr 1fr;gap:6px;align-items:center;font-size:12px;font-weight:700;color:#b78a6b}.le-may .le-in{padding:8px 10px;font-size:15px}
.le-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483600;background:#fff;border-top:2px solid #b5646a;box-shadow:0 -6px 24px #3d2f3126;padding:10px 12px calc(10px + env(safe-area-inset-bottom));color:#3d2f31}
.le-bar .le-in2{max-width:900px;margin:0 auto;display:flex;flex-direction:column;gap:8px}
.le-st{font-size:13px;line-height:1.35;color:#6e5d5f}.le-st b{color:#b5646a;font-size:14px;margin-right:6px}
.le-btns{display:flex;gap:6px;flex-wrap:wrap}.le-btns .le-b{flex:1 1 auto}
.le-lk{display:flex;gap:6px;align-items:center;font-size:13px}.le-lk .le-in{padding:8px 10px;font-size:15px}
.le-rueda.on{color:#b5646a}
`;document.head.append(css);

// página actual
const archivo=(()=>{let p=location.pathname.replace(/^\//,"");if(!p.startsWith(C.CARPETA))return null;p=p.slice(C.CARPETA.length)||"index.html";return C.PAGINAS.some(x=>x[0]===p)?p:null})();

// ===== Ingreso =====
let dl;
function ingreso(){
 if(!dl){dl=document.createElement("dialog");dl.className="le-ui le-dlg";dl.innerHTML=`<form class="le-db" method="dialog" novalidate style="position:relative;padding-top:18px"><button type="button" data-x aria-label="Cerrar" style="position:absolute;top:6px;right:8px;border:0;background:none;font-size:26px;line-height:1;cursor:pointer;color:#6e5d5f;padding:6px">×</button>
 <label class="le-l" for="le-mail">Correo</label><input class="le-in" type="email" id="le-mail" autocomplete="username" inputmode="email" autocapitalize="off">
 <label class="le-l" for="le-pass">Contraseña</label><input class="le-in" type="password" id="le-pass" autocomplete="current-password">
 <div id="le-lmsg"></div><button class="le-b f w" id="le-entrar" style="margin-top:16px" value="x">Entrar</button></form>`;
  document.body.append(dl);
  dl.querySelector("[data-x]").onclick=()=>dl.close();
  dl.querySelector("form").addEventListener("submit",async e=>{e.preventDefault();
   const b=dl.querySelector("#le-entrar"),m=dl.querySelector("#le-lmsg");m.innerHTML="";
   const mail=dl.querySelector("#le-mail").value,pass=dl.querySelector("#le-pass").value;
   if(!mail||!pass){m.innerHTML='<div class="le-msg">Escribe tu correo y contraseña.</div>';return}
   b.disabled=true;b.innerHTML='<span class="le-spin"></span> Entrando…';
   try{await LE.login(mail,pass);dl.querySelector("#le-pass").value="";dl.close();activar()}
   catch(err){m.innerHTML=`<div class="le-msg">${esc(err.message)}${err.sinAcceso?' <a href="/editar/" style="color:inherit">Ir</a>':""}</div>`}
   b.disabled=false;b.textContent="Entrar";
  });
 }
 dl.showModal();setTimeout(()=>dl.querySelector("#le-mail").focus(),50);
}

// ===== Estado de edición =====
let activo=false,src=null,srcDoc=null,pageDirty=false,P=null,prodSha=null,prodDirty=false;
const pares=new Map();      // elemento en pantalla -> {src, orig0, tipo}
const ops=new Map();        // cambios del pie de página
const nuevas={};            // fotos nuevas: ruta -> {b64,url}
let bar,parar=null;

async function activar(){
 if(activo)return;
 if(!archivo){LE.toast("Esta página no se puede editar desde aquí.");return}
 LE.toast("Abriendo modo edición…");
 try{
  src=await LE.leer(archivo);srcDoc=new DOMParser().parseFromString(src.text,"text/html");
  if(Array.isArray(window.PRODUCTOS)){
   const pr=await LE.leer(C.PRODFILE);prodSha=pr.sha;const x=LE.parseProductos(pr.text);
   window.PRODUCTOS.splice(0,window.PRODUCTOS.length,...x.prods);if(Array.isArray(window.CATEGORIAS))window.CATEGORIAS.splice(0,window.CATEGORIAS.length,...x.cats);
   P={head:x.head,prods:window.PRODUCTOS,cats:window.CATEGORIAS||x.cats};refrescar();
  }
 }catch(e){if(e.auth)LE.cerrar();alert("No se pudo abrir el modo edición.\n\n"+e.message);return}
 activo=true;document.body.classList.add("le-on");
 document.querySelectorAll(".le-rueda").forEach(r=>r.classList.add("on"));
 emparejar();barra();
 LE.toast("Toca un texto para escribir o una foto para cambiarla");
}
// une cada texto/foto de la pantalla con su lugar en el archivo de la página
function emparejar(){
 pares.forEach((v,el)=>{el.removeAttribute("contenteditable");el.classList.remove("le-ed","le-im")});pares.clear();
 const sb=LE.bloques(srcDoc.body),lb=LE.bloques(document.body);
 const same=(a,b)=>a.type===b.type&&a.el.tagName===b.el.tagName&&(a.type==="img"?a.el.getAttribute("src")===b.el.getAttribute("src"):a.el.innerHTML===b.el.innerHTML);
 let j=0;
 for(const s of sb){for(let k=j;k<lb.length;k++){if(same(s,lb[k])){const el=lb[k].el;pares.set(el,{src:s.el,orig0:s.el.innerHTML,tipo:s.type,hrefs0:LE.linksExt(s.el).map(a=>a.getAttribute("href"))});
   if(s.type==="text"){el.setAttribute("contenteditable","true");el.classList.add("le-ed")}else el.classList.add("le-im");j=k+1;break}}}
}

// ===== Barra inferior =====
function barra(){
 if(!bar){bar=document.createElement("div");bar.className="le-ui le-bar";document.body.append(bar)}
 const conProd=!!P&&(archivo==="pedir.html"||archivo==="mayoristas.html");
 bar.innerHTML=`<div class="le-in2"><div class="le-st" id="le-st"></div><div id="le-lks"></div><div class="le-btns">
 ${conProd?'<button class="le-b sm r" data-a="nuevo">+ Producto</button><button class="le-b sm" data-a="cats">Categorías</button>':""}
 <button class="le-b sm" data-a="salir">Salir</button><button class="le-b sm f" data-a="guardar" id="le-g">Guardar</button></div></div>`;
 estado();
}
function hay(){return pageDirty||prodDirty||ops.size>0}
function estado(msg){
 if(!bar)return;
 bar.querySelector("#le-st").innerHTML=msg||(hay()?"<b>✎ Cambios sin guardar</b>Aprieta Guardar para publicarlos.":`<b>✎ Modo edición</b>${P&&(archivo==="pedir.html"||archivo==="mayoristas.html")?"Toca un producto, un texto o una foto.":P?"Toca un texto o una foto. Los productos se editan en Pide aquí.":"Toca un texto o una foto para cambiarla."}`);
 bar.querySelector("#le-g").disabled=!hay();
}
function linkBox(el){
 const box=bar&&bar.querySelector("#le-lks");if(!box)return;
 const pr=el&&pares.get(el);const ls=pr?LE.linksExt(el):[];
 box.innerHTML=ls.map((a,i)=>`<label class="le-lk"><span>🔗</span><input class="le-in" type="url" data-k="${i}" value="${esc(a.getAttribute("href"))}" aria-label="Enlace"></label>`).join("");
 box.dataset.el="";box._el=el;
}
document.addEventListener("click",e=>{
 const a=e.target.closest(".le-bar [data-a]");if(!a)return;
 ({nuevo:nuevoProd,cats:categorias,salir,guardar})[a.dataset.a]();
});
document.addEventListener("input",e=>{
 if(!activo)return;
 const k=e.target.closest(".le-bar [data-k]");
 if(k){const el=bar.querySelector("#le-lks")._el,pr=pares.get(el);if(!pr)return;
  const i=+k.dataset.k,v=k.value.trim(),la=LE.linksExt(el)[i],sa=LE.linksExt(pr.src)[i];if(!la||!sa)return;
  la.setAttribute("href",v);sa.setAttribute("href",v);pageDirty=true;
  if(LE.region(el))ops.set("h"+pr.hrefs0[i],{hrefOld:pr.hrefs0[i],hrefNew:v});
  estado();return}
 const el=e.target.closest&&e.target.closest(".le-ed");if(!el)return;
 const pr=pares.get(el);if(!pr)return;
 const nh=LE.limpiar(el.cloneNode(true));if(nh===pr.src.innerHTML)return;
 pr.src.innerHTML=nh;pageDirty=true;
 if(LE.region(el))ops.set(pr,{tag:pr.src.tagName,orig:pr.orig0,html:nh});
 estado();
});
document.addEventListener("focusin",e=>{if(activo){const el=e.target.closest&&e.target.closest(".le-ed");if(el)linkBox(el)}});
document.addEventListener("beforeinput",e=>{
 const el=activo&&e.target.closest&&e.target.closest(".le-ed");if(!el)return;
 if(e.inputType==="insertParagraph"||e.inputType==="insertLineBreak"){e.preventDefault();if(!/^H\d$|^A$|^LABEL$/.test(el.tagName))document.execCommand("insertLineBreak")}
});
document.addEventListener("paste",e=>{const el=activo&&e.target.closest&&e.target.closest(".le-ed");if(!el)return;e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData("text/plain");document.execCommand("insertText",false,/^H\d$|^A$/.test(el.tagName)?t.replace(/\s*\n\s*/g," "):t)});
// toques: fotos, productos y enlaces editables
document.addEventListener("click",async e=>{
 if(!activo||e.target.closest(".le-ui"))return;
 const im=e.target.closest(".le-im");
 if(im){e.preventDefault();e.stopImmediatePropagation();cambiarFoto(im);return}
 const card=e.target.closest("#lista [data-id], #slider a");
 if(card){e.preventDefault();e.stopImmediatePropagation();const id=card.dataset.id||decodeURIComponent((card.getAttribute("href")||"").split("#")[1]||"");if(P)abrirProd(id);return}
 if(e.target.closest(".le-ed")&&e.target.closest("a")){e.preventDefault()}
},true);
window.addEventListener("beforeunload",e=>{if(activo&&hay()){e.preventDefault();e.returnValue=""}});

async function cambiarFoto(el){
 const pr=pares.get(el);if(!pr)return;
 const f=await LE.elegirArchivo();if(!f)return;
 let x;try{LE.toast("Preparando foto…");x=await LE.prepararFoto(f,archivo.replace(".html","")+"-foto")}catch(e){LE.toast("No se pudo abrir esa foto. Prueba con otra (JPG o PNG).");return}
 nuevas[x.path]={b64:x.b64,url:x.url};
 if(pr.tipo==="img"){el.src=x.url;el.removeAttribute("srcset");pr.src.setAttribute("src",x.path);pr.src.removeAttribute("srcset")}
 else{const mk=(d)=>{const i=d.createElement("img");i.alt=/presentaci/i.test(pr.src.textContent)?"Foto de presentación":"Foto";i.setAttribute("style","width:100%;height:100%;object-fit:cover;display:block");return i};
  const s=mk(srcDoc);s.setAttribute("src",x.path);pr.src.textContent="";pr.src.append(s);["padding:0","border:0","overflow:hidden"].forEach(r=>pr.src.style.setProperty(...r.split(":")));
  const l=mk(document);l.src=x.url;el.textContent="";el.append(l);el.style.padding="0";el.style.border="0";el.style.overflow="hidden"}
 pageDirty=true;estado();LE.toast("Foto cambiada. Falta Guardar.");
}

// ===== Productos =====
function refrescar(){
 const b=document.getElementById("buscar");if(b)b.dispatchEvent(new Event("input"));
 document.querySelectorAll("img").forEach(i=>{const a=i.getAttribute("src");if(nuevas[a])i.src=nuevas[a].url});
}
const fotoURL=f=>!f?"":nuevas[f]?nuevas[f].url:f;
const th=f=>`<div class="le-th">${f?`<img src="${esc(fotoURL(f))}" alt="">`:"Sin foto"}</div>`;
let dp,cur=null;
function abrirProd(id){
 cur=P.prods.find(p=>p.id===id);if(!cur){LE.toast("No encontré ese producto");return}
 if(!dp){dp=document.createElement("dialog");dp.className="le-ui le-dlg full";dp.innerHTML=`<div class="le-dh"><h2 id="le-pt"></h2><button class="le-b f sm" id="le-pok">Listo</button></div><div class="le-db" id="le-pb"></div>`;document.body.append(dp);
  dp.querySelector("#le-pok").onclick=cerrarProd;dp.addEventListener("cancel",e=>{e.preventDefault();cerrarProd()});
  dp.addEventListener("close",()=>{cur=null;refrescar()});
  const pb=dp.querySelector("#le-pb");
  pb.addEventListener("input",()=>{leerFicha();dp.querySelector("#le-pt").textContent=cur.nombre||"Producto nuevo"});
  pb.addEventListener("change",leerFicha);
  pb.addEventListener("click",accionFicha);
 }
 ficha();dp.showModal();dp.scrollTop=0;
}
function ficha(){
 const p=cur;dp.querySelector("#le-pt").textContent=p.nombre||"Producto nuevo";
 dp.querySelector("#le-pb").innerHTML=`
 ${[["foto","Foto del producto entero"],["foto2","Foto del trozo (se alterna con la otra)"]].map(([k,t])=>`<label class="le-l">${t}</label>
 <div class="le-foto">${th(p[k])}<div style="display:flex;flex-direction:column;gap:8px"><button class="le-b sm" data-a="foto" data-f="${k}">${p[k]?"Cambiar foto":"Poner foto"}</button>${p[k]?`<button class="le-b sm d" data-a="sinfoto" data-f="${k}">Quitar foto</button>`:""}</div></div>`).join("")}
 <label class="le-l" for="le-nom">Nombre</label><input class="le-in" type="text" id="le-nom" value="${esc(p.nombre)}">
 <label class="le-l" for="le-cat">Categoría</label><select class="le-in" id="le-cat">${P.cats.map(c=>`<option${c===p.cat?" selected":""}>${esc(c)}</option>`).join("")}</select>
 <label class="le-l" for="le-desc">Descripción</label><textarea class="le-in" id="le-desc">${esc(p.desc)}</textarea>
 <label class="le-l">Tamaños y precios</label>
 <div id="le-sz">${p.tamanos.map((t,i)=>`<div class="le-sz"><input class="le-in" type="text" data-k="0" value="${esc(t[0])}" placeholder="Ej: 15 porciones" aria-label="Tamaño"><input class="le-in" type="number" inputmode="numeric" data-k="1" value="${esc(t[1]||"")}" placeholder="Precio" aria-label="Precio"><button class="le-x" data-a="delsz" data-i="${i}" aria-label="Quitar tamaño"${p.tamanos.length<2?" disabled":""}>×</button><input class="le-in le-min" type="number" inputmode="numeric" data-k="2" value="${esc(t[2]||"")}" placeholder="Mínimo de unidades (opcional)" aria-label="Mínimo"><div class="le-may"><span>Por mayor (neto):</span><input class="le-in" type="number" inputmode="numeric" data-k="3" value="${esc(((p.mayor||[])[i]||[])[0]||"")}" placeholder="desde $100 mil" aria-label="Precio mayorista desde 100 mil"><input class="le-in" type="number" inputmode="numeric" data-k="4" value="${esc(((p.mayor||[])[i]||[])[1]||"")}" placeholder="desde $200 mil" aria-label="Precio mayorista desde 200 mil"></div></div>`).join("")}</div>
 <p class="le-hint">Los precios por mayor son para el catálogo de cafeterías. Déjalos vacíos si ese tamaño no se vende por mayor.</p>
 <button class="le-b sm" data-a="addsz">+ Agregar tamaño</button>
 <label class="le-l" for="le-nota">Nota para el cliente (opcional)</label><input class="le-in" type="text" id="le-nota" value="${esc(p.nota||"")}" placeholder="Ej: Indica el sabor en el comentario.">
 <label class="le-chk"><input type="checkbox" id="le-dest"${p.destacado?" checked":""}> Mostrar en “Lo más pedido” del inicio</label>
 <div class="le-row"><button class="le-b" data-a="up">↑ Subir</button><button class="le-b" data-a="down">↓ Bajar</button></div>
 <div class="le-row"><button class="le-b d" data-a="borrar">Eliminar producto</button></div>`;
}
function leerFicha(){
 if(!cur)return;const p=cur,canon=p=>JSON.stringify([p.nombre,p.cat,p.desc,p.nota||"",!!p.destacado,p.tamanos,p.foto,p.foto2||"",p.mayor||null]),antes=canon(p),q=s=>dp.querySelector(s);
 p.nombre=q("#le-nom").value.trim();p.cat=q("#le-cat").value;p.desc=q("#le-desc").value.trim();p.nota=q("#le-nota").value.trim();p.destacado=q("#le-dest").checked;
 p.tamanos=[...dp.querySelectorAll(".le-sz")].map(r=>{const v=k=>r.querySelector(`[data-k="${k}"]`).value.trim(),m=parseInt(v(2))||0;return m>1?[v(0),parseInt(v(1))||0,m]:[v(0),parseInt(v(1))||0]});
 const rows=[...dp.querySelectorAll(".le-sz")],may=rows.map(r=>{const a=parseInt(r.querySelector('[data-k="3"]').value)||0,b=parseInt(r.querySelector('[data-k="4"]').value)||0;return a||b?[a||b,b||a]:null});
 if(may.some(Boolean))p.mayor=may;else delete p.mayor;
 if(!p.nota)delete p.nota;if(!p.destacado)delete p.destacado;
 if(canon(p)!==antes){prodDirty=true;estado()}
}
async function accionFicha(e){
 const a=e.target.closest("[data-a]");if(!a)return;const act=a.dataset.a;leerFicha();
 if(act==="foto"){const f=await LE.elegirArchivo();if(!f)return;try{LE.toast("Preparando foto…");const x=await LE.prepararFoto(f,(cur.nombre||"producto")+(a.dataset.f==="foto2"?"-trozo":""));nuevas[x.path]={b64:x.b64,url:x.url};cur[a.dataset.f||"foto"]=x.path;prodDirty=true;ficha();estado()}catch(err){LE.toast("No se pudo abrir esa foto. Prueba con otra (JPG o PNG).")}}
 else if(act==="sinfoto"){const k=a.dataset.f||"foto";if(k==="foto2")delete cur.foto2;else cur.foto="";prodDirty=true;ficha()}
 else if(act==="addsz"){cur.tamanos.push(["",0]);if(cur.mayor)cur.mayor.push(null);ficha();const r=dp.querySelectorAll(".le-sz");r[r.length-1].querySelector("input").focus()}
 else if(act==="delsz"){cur.tamanos.splice(+a.dataset.i,1);if(cur.mayor){cur.mayor.splice(+a.dataset.i,1);if(!cur.mayor.some(Boolean))delete cur.mayor}prodDirty=true;ficha()}
 else if(act==="up"||act==="down"){const same=P.prods.filter(p=>p.cat===cur.cat),k=same.indexOf(cur),o=same[k+(act==="up"?-1:1)];if(!o){LE.toast(act==="up"?"Ya está primero":"Ya está último");return}const i=P.prods.indexOf(cur),j=P.prods.indexOf(o);P.prods[i]=o;P.prods[j]=cur;prodDirty=true;LE.toast(act==="up"?"Subido":"Bajado")}
 else if(act==="borrar"){if(!confirm(`¿Eliminar “${cur.nombre}” de la página?`))return;P.prods.splice(P.prods.indexOf(cur),1);cur=null;prodDirty=true;dp.close();LE.toast("Producto eliminado. Falta Guardar.")}
 estado();
}
function cerrarProd(){
 if(cur){leerFicha();
  if(cur._nuevo&&!cur.nombre&&!cur.desc&&!cur.foto&&!cur.foto2&&cur.tamanos.every(t=>!t[0]&&!(t[1]>0))){P.prods.splice(P.prods.indexOf(cur),1);dp.close();return}
  if(!cur.nombre){LE.toast("Ponle un nombre al producto");dp.querySelector("#le-nom").focus();return}
  if(cur.tamanos.some(t=>!t[0]||!(t[1]>0))){LE.toast("Cada tamaño necesita nombre y precio");return}
 }
 dp.close();
}
function nuevoProd(){
 if(!P.cats.length)P.cats.push("Otros");
 let id="nuevo",n=2;while(P.prods.some(x=>x.id===id))id="nuevo-"+n++;
 const p={id,cat:P.cats[0],nombre:"",desc:"",foto:"",tamanos:[["",0]],_nuevo:1};P.prods.push(p);
 abrirProd(id);dp.querySelector("#le-nom").focus();
}
let dc;
function categorias(){
 if(!dc){dc=document.createElement("dialog");dc.className="le-ui le-dlg full";dc.innerHTML=`<div class="le-dh"><h2>Categorías</h2><button class="le-b f sm" data-x>Listo</button></div><div class="le-db"><p class="le-hint">Cambia el nombre o el orden, o agrega una nueva. Solo se puede borrar una categoría sin productos.</p><div id="le-cl" style="margin-top:12px"></div><button class="le-b w" data-n>+ Nueva categoría</button></div>`;document.body.append(dc);
  dc.querySelector("[data-x]").onclick=()=>dc.close();dc.addEventListener("close",refrescar);
  const cl=dc.querySelector("#le-cl");
  cl.addEventListener("change",e=>{const i=e.target.dataset.i;if(i==null)return;const old=P.cats[i],nw=e.target.value.trim();if(!nw||nw===old){e.target.value=old;return}if(P.cats.includes(nw)){LE.toast("Ya existe esa categoría");e.target.value=old;return}P.cats[i]=nw;P.prods.forEach(p=>{if(p.cat===old)p.cat=nw});prodDirty=true;estado()});
  cl.addEventListener("click",e=>{const u=e.target.dataset.up,r=e.target.dataset.rm;
   if(u!=null&&+u>0){[P.cats[u-1],P.cats[u]]=[P.cats[u],P.cats[u-1]];prodDirty=true;dib()}
   if(r!=null){if(P.prods.some(p=>p.cat===P.cats[r])){LE.toast("Primero mueve o borra sus productos");return}P.cats.splice(r,1);prodDirty=true;dib()}estado()});
  dc.querySelector("[data-n]").onclick=()=>{let n="Nueva categoría",k=2;while(P.cats.includes(n))n="Nueva categoría "+k++;P.cats.push(n);prodDirty=true;dib();estado();const ins=cl.querySelectorAll("input");ins[ins.length-1].select()};
 }
 const dib=()=>{dc.querySelector("#le-cl").innerHTML=P.cats.map((c,i)=>`<div class="le-cat"><input class="le-in" type="text" value="${esc(c)}" data-i="${i}" aria-label="Nombre de la categoría"><button data-up="${i}" aria-label="Subir">↑</button><button data-rm="${i}" aria-label="Borrar" style="color:#b3261e">×</button></div>`).join("")};
 dib();dc.showModal();
}

// ===== Guardar =====
let guardando=false;
async function guardar(){
 if(guardando||!hay())return;
 if(prodDirty){
  for(const p of P.prods){if(!p.nombre){LE.toast("Hay un producto sin nombre");return}if(!p.tamanos.length||p.tamanos.some(t=>!t[0]||!(t[1]>0))){LE.toast(`“${p.nombre}”: cada tamaño necesita nombre y precio`);return}}
  P.prods.forEach(p=>{if(p._nuevo){let b=LE.slug(p.nombre),id=b,n=2;while(P.prods.some(x=>x!==p&&x.id===id))id=b+"-"+n++;p.id=id;delete p._nuevo}});
 }
 guardando=true;const g=bar.querySelector("#le-g");g.disabled=true;g.innerHTML='<span class="le-spin"></span>';estado("<b>Guardando…</b>No cierres esta página.");
 try{
  const files=[],ver=Date.now().toString(36),opl=[...ops.values()];
  const bump=d=>{const s=d.querySelector(`script[src^="${C.PRODFILE}"]`);if(s){s.setAttribute("src",C.PRODFILE+"?v="+ver);return true}return false};
  if(prodDirty)files.push({path:C.CARPETA+C.PRODFILE,text:LE.productosJS(P),sha:prodSha});
  let cambioPag=pageDirty;if(prodDirty&&bump(srcDoc))cambioPag=true;
  if(cambioPag)files.push({path:C.CARPETA+archivo,text:LE.htmlDe(srcDoc,src.text),sha:src.sha,actual:1});
  if(opl.length||prodDirty){
   for(const [f] of C.PAGINAS){if(f===archivo)continue;
    const o=await LE.leer(f),d=new DOMParser().parseFromString(o.text,"text/html");
    let ch=opl.length?LE.aplicarOps(d,opl):false;if(prodDirty&&bump(d))ch=true;
    if(ch)files.push({path:C.CARPETA+f,text:LE.htmlDe(d,o.text),sha:o.sha});
   }
  }
  const todo=files.map(x=>x.text).join("");const fotos={};for(const p in nuevas)if(todo.includes(p))fotos[C.CARPETA+p]=nuevas[p].b64;
  const partes=[prodDirty?"productos":"",cambioPag?(C.PAGINAS.find(x=>x[0]===archivo)||[,archivo])[1]:"",opl.length?"pie de página":""].filter(Boolean);
  const res=await LE.commit({files,fotos,mensaje:"Modo edición: cambios en "+partes.join(", ")});
  // listo
  for(const x of files){if(x.actual)src={text:x.text,sha:res[x.path]};if(x.path.endsWith(C.PRODFILE))prodSha=res[x.path]}
  pares.forEach(v=>{v.orig0=v.src.innerHTML;v.hrefs0=LE.linksExt(v.src).map(a=>a.getAttribute("href"))});
  pageDirty=prodDirty=false;ops.clear();
  const prim=files[0];if(parar)parar();
  parar=LE.esperar(C.ORIGEN+prim.path,prim.text,(s,seg)=>{if(hay())return;
   if(s==="pub")estado(`<b>✓ Guardado</b>Publicando… (${seg} s, suele tardar 1 minuto)`);
   else if(s==="ok"){estado("<b>✓ Ya está en la página</b>Todos los visitantes ven el cambio.");LE.toast("¡Listo! Ya se ve en la página")}
   else estado("<b>✓ Guardado</b>La página se actualizará en unos minutos.")});
 }catch(e){estado();alert("No se pudo guardar.\n\n"+e.message);if(e.auth){LE.cerrar();location.reload()}}
 guardando=false;g.textContent="Guardar";g.disabled=!hay();
}
function salir(){
 if(hay()&&!confirm("Tienes cambios sin guardar. ¿Salir igual y perderlos?"))return;
 activo=false;LE.cerrar();location.reload();
}

window.LEmodo={abrir(){if(activo){LE.toast("Ya estás en modo edición");return}if(LE.token())activar();else ingreso()}};
if(pendiente.length)window.LEmodo.abrir();else if(LE.token())activar();
})();
