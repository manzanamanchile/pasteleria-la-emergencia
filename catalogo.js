{
const WA="56956684927";
const MAYOR=!!window.MODO_MAYOR, MIN1=100000, MIN2=200000, KEY=MAYOR?"le-carrito-mayor":"le-carrito";
const CATS=window.CATEGORIAS, PRODS=window.PRODUCTOS;
const $=s=>document.getElementById(s);
const clp=n=>"$"+Math.round(n).toLocaleString("es-CL");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const byId=id=>PRODS.find(p=>p.id===id);
// fotos de Unsplash = banco de imágenes: se marcan como referenciales
const deBanco=f=>/images\.unsplash\.com/.test(f||"");
const ref=p=>{const a=deBanco(p.foto),b=p.foto2?deBanco(p.foto2):a;return a||b?`<span class="ref${a&&b?"":a?" solo1":" solo2"}">Foto referencial</span>`:""};
const img=(p,cls="pimg",badge="")=>`<div class="${cls}">${p.foto?`<img src="${esc(p.foto)}" alt="${esc(p.nombre)}" loading="lazy">`:"Foto pronto"}${p.foto2?`<img class="t2" src="${esc(p.foto2)}" alt="Trozo de ${esc(p.nombre)}" loading="lazy">`:""}${badge}${ref(p)}</div>`;
// precios: normal, o mayorista (neto + IVA) según el tramo del pedido (0 = desde $100.000, 1 = desde $200.000)
const may=(p,s,t)=>{const m=p.mayor&&p.mayor[s];return m&&m[t]!=null?m[t]:null};
const pr=(p,s,t=0)=>MAYOR?(may(p,s,t)??p.tamanos[s][1]):p.tamanos[s][1];
const pct=(p,s,t=0)=>{const n=p.tamanos[s][1],m=may(p,s,t);return m!=null&&m<n?Math.round((1-m/n)*100):0};
const best=p=>p.tamanos.reduce((a,_,i)=>Math.max(a,pct(p,i)),0);
const badge=p=>{if(!MAYOR)return "";const b=best(p);const v=new Set(p.tamanos.map((_,i)=>pct(p,i)));return b?`<span class="dto">${v.size>1?"Hasta ":""}-${b}%</span>`:""};
let cat="Todo", q="";
let cart=[];try{cart=JSON.parse(localStorage.getItem(KEY)||"[]").filter(l=>byId(l.id))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}};

function chips(){$("chips").innerHTML=["Todo",...CATS].map(c=>`<button type="button" data-c="${esc(c)}" aria-pressed="${c===cat}">${esc(c)}</button>`).join("")}
function grid(){
 const t=q.trim().toLowerCase();
 const list=PRODS.filter(p=>(cat==="Todo"||p.cat===cat)&&(!t||(p.nombre+" "+p.desc).toLowerCase().includes(t)));
 const cats=(cat==="Todo"?CATS:[cat]).filter(c=>list.some(p=>p.cat===c));
 $("lista").innerHTML=cats.length?cats.map(c=>`<section class="catsec"><h2>${esc(c)}</h2><div class="pgrid">${list.filter(p=>p.cat===c).map(p=>{const si=p.tamanos.reduce((a,_,i)=>pr(p,i)<pr(p,a)?i:a,0),min=pr(p,si),antes=p.tamanos[si][1];return `<button type="button" class="pcard" data-id="${p.id}">${img(p,"pimg",badge(p))}<div class="pb"><h3>${esc(p.nombre)}</h3><span class="sz">${p.tamanos.length>1?p.tamanos.length+" tamaños":esc(p.tamanos[0][0])}</span><span class="from">${p.tamanos.length>1?"Desde ":""}${MAYOR&&min<antes?`<s>${clp(antes)}</s> `:""}${clp(min)}${MAYOR?' <small>+ IVA</small>':""}</span></div></button>`}).join("")}</div></section>`).join(""):`<p class="empty">No encontramos productos con “${esc(q)}”.</p>`;
}
// ficha
let cur=null,si=0,qq=1;
function ficha(id){
 cur=byId(id);if(!cur)return;si=0;qq=cur.tamanos[0][2]||1;drawFicha();
 const d=$("ficha");if(!d.open)d.showModal();
 try{history.replaceState(null,"","#"+id)}catch(e){}
}
// al redibujar, el foco del teclado vuelve al mismo botón
const conFoco=(caja,dibujar)=>{const a=document.activeElement,k=a&&caja.contains(a)?["data-s","data-q","data-d","data-rm"].filter(x=>a.hasAttribute(x)).map(x=>`[${x}="${a.getAttribute(x)}"]`).join("")+(a.dataset.i!=null?`[data-i="${a.dataset.i}"]`:""):"";dibujar();if(k){const n=caja.querySelector(k);if(n)n.focus()}};
function drawFicha(){conFoco($("fichain"),pintaFicha)}
function pintaFicha(){
 const p=cur,[lab,,min]=p.tamanos[si],price=pr(p,si),antes=p.tamanos[si][1],p2=MAYOR?may(p,si,1):null;
 $("fichain").innerHTML=`<div class="ficha">${img(p,"pimg",badge(p))}<div class="fb"><span class="cat">${esc(p.cat)}</span><h2>${esc(p.nombre)}</h2><p class="d">${esc(p.desc)}</p>
 ${p.tamanos.length>1?`<div><b style="font-size:13px">Tamaño</b><div class="opts">${p.tamanos.map((s,i)=>`<button type="button" data-s="${i}" aria-pressed="${i===si}">${esc(s[0])}</button>`).join("")}</div></div>`:`<span class="min">${esc(lab)}</span>`}
 <div class="price">${MAYOR&&price<antes?`<s>${clp(antes)}</s> `:""}${clp(price)}${min?` <small style="font:400 14px Nunito;color:var(--soft)">c/u</small>`:""}${MAYOR?` <small style="font:400 14px Nunito;color:var(--soft)">+ IVA</small>`:""}</div>
 ${MAYOR&&pct(p,si)?`<span class="ahorro">Ahorras ${pct(p,si)}% en pedidos desde ${clp(MIN1)}</span>`:""}
 ${MAYOR&&p2!=null&&p2<price?`<span class="ahorro t2">Desde ${clp(MIN2)} en el pedido: ${clp(p2)} + IVA</span>`:""}
 <p class="sinret">Sin derecho a retracto<small>Es un alimento fresco. Si llega con un problema, <a href="devoluciones.html">te lo cambiamos o te devolvemos el dinero</a>.</small></p>
 ${p.nota?`<p class="nt">${esc(p.nota)}</p>`:""}
 <div class="qrow"><div class="qty"><button type="button" data-q="-1" aria-label="Menos">−</button><output aria-live="polite">${qq}</output><button type="button" data-q="1" aria-label="Más">+</button></div>${min?`<span class="min">Mínimo ${min} unidades</span>`:""}</div>
 <button type="button" class="btn f" id="add" style="margin:6px 0 0">Agregar al pedido · ${clp(price*qq)}</button></div></div>`;
}
$("fichain").addEventListener("click",e=>{
 const s=e.target.closest("[data-s]"),b=e.target.closest("[data-q]");
 if(s){si=+s.dataset.s;qq=cur.tamanos[si][2]||1;drawFicha()}
 else if(b){const min=cur.tamanos[si][2]||1;qq=Math.max(min,qq+ +b.dataset.q);drawFicha()}
 else if(e.target.id==="add"){add(cur.id,si,qq);$("ficha").close()}
});
$("ficha").addEventListener("close",()=>{try{history.replaceState(null,"",location.pathname)}catch(e){}});
$("ficha").addEventListener("click",e=>{if(e.target===$("ficha"))$("ficha").close()});
$("cerrarficha").addEventListener("click",()=>$("ficha").close());
// carrito
function add(id,s,n){const l=cart.find(l=>l.id===id&&l.s===s);if(l)l.q+=n;else cart.push({id,s,q:n});save();drawCart();toast(`${byId(id).nombre} agregado`)}
let tt;function toast(m){$("toastm").textContent=m;$("toast").classList.add("show");clearTimeout(tt);tt=setTimeout(()=>$("toast").classList.remove("show"),3000)}
// en mayorista, el tramo se decide con el neto a precio desde $100.000
function tramo(){if(!MAYOR)return 0;const n=cart.reduce((t,l)=>t+l.q*pr(byId(l.id),l.s,0),0);return n>=MIN2?1:0}
function total(){const t=tramo();return cart.reduce((a,l)=>a+l.q*pr(byId(l.id),l.s,t),0)}
function drawCart(){conFoco($("lines"),pintaCart);if($("drawer").classList.contains("open")&&!$("drawer").contains(document.activeElement))$("cerrarcart").focus()}
function pintaCart(){
 const n=cart.length;
 $("cartn").textContent=n;$("cartn").hidden=!n;$("floatcart").hidden=!n;$("floatcart").textContent=`Ver pedido (${n}) · ${clp(total())}`;
 $("lines").innerHTML=cart.length?cart.map((l,i)=>{const p=byId(l.id),[lab,,min]=p.tamanos[l.s],price=pr(p,l.s,tramo());return `<div class="line">${img(p)}<div><b>${esc(p.nombre)}</b><small>${esc(lab)} · ${clp(price)}</small><div style="display:flex;gap:10px;align-items:center;margin-top:4px"><div class="qty"><button type="button" data-i="${i}" data-d="-1" aria-label="Menos ${esc(p.nombre)}">−</button><output>${l.q}</output><button type="button" data-i="${i}" data-d="1" aria-label="Más ${esc(p.nombre)}">+</button></div><button type="button" class="rm" data-rm="${i}" aria-label="Quitar ${esc(p.nombre)}">Quitar</button></div></div><span class="sub">${clp(l.q*price)}</span></div>`}).join(""):`<p class="empty">Tu pedido está vacío. Abre un producto y agrégalo.</p>`;
 const T=total(),iva=Math.round(T*.19);
 $("tot").textContent=clp(T)+(MAYOR?" + IVA":"");
 if(MAYOR){const falta=MIN1-T;$("minbox").innerHTML=!cart.length?"":falta>0?`Te faltan <b>${clp(falta)}</b> para llegar al pedido mínimo de ${clp(MIN1)} neto.`:`<b>Pedido mínimo cumplido.</b> Neto ${clp(T)} + IVA ${clp(iva)} = <b>${clp(T+iva)}</b>${tramo()?"<br>Tienes el precio desde "+clp(MIN2)+".":"<br>Desde "+clp(MIN2)+" neto bajan aún más los precios."}`}
 $("dir").hidden=$("dcosto").hidden=$("ent").value!=="Despacho";
 const name=$("nom").value.trim(),fecha=$("fec").value,ent=$("ent").value,dir=$("diri").value.trim(),com=$("com").value.trim();
 const f=fecha?new Date(fecha+"T12:00").toLocaleDateString("es-CL",{weekday:"long",day:"numeric",month:"long"}):"(por definir)";
 const msg=[MAYOR?"Hola, quiero hacer un pedido mayorista a Pastelería La Emergencia:":"Hola, quiero hacer un pedido a Pastelería La Emergencia:","",...cart.map(l=>{const p=byId(l.id),[lab]=p.tamanos[l.s],price=pr(p,l.s,tramo());return `- ${l.q} x ${p.nombre} (${lab}): ${clp(l.q*price)}`}),"",...(MAYOR?["Neto: "+clp(T),"IVA 19%: "+clp(iva),"Total con factura: "+clp(T+iva)]:["Total productos: "+clp(T)]),"",(MAYOR?"Negocio: ":"Nombre: ")+(name||"(sin nombre)"),"Fecha: "+f,"Entrega: "+ent+(ent==="Despacho"?" a "+(dir||"(dirección por confirmar)")+" (con costo adicional)":""),...(com?["Comentario: "+com]:[])].join("\n");
 $("send").href=`https://wa.me/${WA}?text=`+encodeURIComponent(msg);
 const no=!cart.length||(MAYOR&&T<MIN1);$("send").classList.toggle("off",no);$("send").setAttribute("aria-disabled",no);
}
$("lines").addEventListener("click",e=>{const d=e.target.closest("[data-d]"),r=e.target.closest("[data-rm]");
 if(d){const l=cart[+d.dataset.i],min=byId(l.id).tamanos[l.s][2]||1;l.q+= +d.dataset.d;if(l.q<min)cart.splice(+d.dataset.i,1)}
 else if(r)cart.splice(+r.dataset.rm,1);else return;save();drawCart()});
["nom","fec","ent","diri","com"].forEach(id=>$(id).addEventListener("input",drawCart));
// no se envía sin productos ni sin marcar las casillas
$("send").addEventListener("click",e=>{
 if($("send").classList.contains("off")){e.preventDefault();return}
 const caja=["acepto","edad"].map($).find(c=>c&&!c.checked);
 if(caja){e.preventDefault();$("falta").textContent=caja.id==="acepto"?"Marca la casilla de términos y privacidad para enviar tu pedido.":"Confirma que eres mayor de edad o que tienes permiso.";caja.focus()}
});
["acepto","edad"].forEach(id=>{const c=$(id);if(c)c.addEventListener("change",()=>{$("falta").textContent=""})});
let volver=null;
function openCart(o){
 const estaba=$("drawer").classList.contains("open");
 if(o&&!estaba){volver=document.activeElement;$("toast").classList.remove("show")}$("drawer").classList.toggle("open",o);$("scrim").hidden=!o;$("drawer").setAttribute("aria-hidden",!o);if(o)$("cerrarcart").focus();else if(estaba&&volver)volver.focus()}
// con el pedido abierto, Tab no se sale de él
$("drawer").addEventListener("keydown",e=>{if(e.key!=="Tab")return;const f=[...$("drawer").querySelectorAll("a[href],button,input,select,textarea")].filter(x=>x.offsetParent&&!x.classList.contains("off")),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
$("cartbtn").addEventListener("click",e=>{e.preventDefault();openCart(true)});$("floatcart").addEventListener("click",()=>openCart(true));$("vercart").addEventListener("click",()=>{$("toast").classList.remove("show");openCart(true)});
$("cerrarcart").addEventListener("click",()=>openCart(false));$("scrim").addEventListener("click",()=>openCart(false));
document.addEventListener("keydown",e=>{if(e.key==="Escape")openCart(false)});
$("chips").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;cat=b.dataset.c;chips();grid()});
$("buscar").addEventListener("input",e=>{q=e.target.value;if(q)cat="Todo";chips();grid()});
$("lista").addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b)ficha(b.dataset.id)});
// fecha mínima: mañana
try{const t=new Date();t.setDate(t.getDate()+1);$("fec").min=t.toISOString().slice(0,10)}catch(e){}
chips();grid();drawCart();
// todas las fotos cambian juntas: 10 s torta entera, 10 s trozo
if(!matchMedia("(prefers-reduced-motion:reduce)").matches)setInterval(()=>document.documentElement.classList.toggle("trozo"),10000);
if(location.hash.length>1)ficha(decodeURIComponent(location.hash.slice(1)));
}
