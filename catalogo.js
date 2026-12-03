{
const WA="56956684927";
const CATS=window.CATEGORIAS, PRODS=window.PRODUCTOS;
const $=s=>document.getElementById(s);
const clp=n=>"$"+Math.round(n).toLocaleString("es-CL");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const byId=id=>PRODS.find(p=>p.id===id);
const img=(p,cls="pimg")=>`<div class="${cls}">${p.foto?`<img src="${esc(p.foto)}" alt="${esc(p.nombre)}" loading="lazy">`:"Foto pronto"}</div>`;
let cat="Todo", q="";
let cart=[];try{cart=JSON.parse(localStorage.getItem("le-carrito")||"[]").filter(l=>byId(l.id))}catch(e){}
const save=()=>{try{localStorage.setItem("le-carrito",JSON.stringify(cart))}catch(e){}};

function chips(){$("chips").innerHTML=["Todo",...CATS].map(c=>`<button type="button" data-c="${esc(c)}" aria-pressed="${c===cat}">${esc(c)}</button>`).join("")}
function grid(){
 const t=q.trim().toLowerCase();
 const list=PRODS.filter(p=>(cat==="Todo"||p.cat===cat)&&(!t||(p.nombre+" "+p.desc).toLowerCase().includes(t)));
 const cats=(cat==="Todo"?CATS:[cat]).filter(c=>list.some(p=>p.cat===c));
 $("lista").innerHTML=cats.length?cats.map(c=>`<section class="catsec"><h2>${esc(c)}</h2><div class="pgrid">${list.filter(p=>p.cat===c).map(p=>{const min=Math.min(...p.tamanos.map(s=>s[1]));return `<button type="button" class="pcard" data-id="${p.id}">${img(p)}<div class="pb"><h3>${esc(p.nombre)}</h3><span class="sz">${p.tamanos.length>1?p.tamanos.length+" tamaños":esc(p.tamanos[0][0])}</span><span class="from">${p.tamanos.length>1?"Desde ":""}${clp(min)}</span></div></button>`}).join("")}</div></section>`).join(""):`<p class="empty">No encontramos productos con “${esc(q)}”.</p>`;
}
// ficha
let cur=null,si=0,qq=1;
function ficha(id){
 cur=byId(id);if(!cur)return;si=0;qq=cur.tamanos[0][2]||1;drawFicha();
 const d=$("ficha");if(!d.open)d.showModal();
 try{history.replaceState(null,"","#"+id)}catch(e){}
}
function drawFicha(){
 const p=cur,[lab,price,min]=p.tamanos[si];
 $("fichain").innerHTML=`<div class="ficha">${img(p)}<div class="fb"><span class="cat">${esc(p.cat)}</span><h2>${esc(p.nombre)}</h2><p class="d">${esc(p.desc)}</p>
 ${p.tamanos.length>1?`<div><b style="font-size:13px">Tamaño</b><div class="opts">${p.tamanos.map((s,i)=>`<button type="button" data-s="${i}" aria-pressed="${i===si}">${esc(s[0])}</button>`).join("")}</div></div>`:`<span class="min">${esc(lab)}</span>`}
 <div class="price">${clp(price)}${min?` <small style="font:400 14px Nunito;color:var(--soft)">c/u</small>`:""}</div>
 ${p.nota?`<p class="nt">${esc(p.nota)}</p>`:""}
 <div class="qrow"><div class="qty"><button type="button" data-q="-1" aria-label="Menos">−</button><output>${qq}</output><button type="button" data-q="1" aria-label="Más">+</button></div>${min?`<span class="min">Mínimo ${min} unidades</span>`:""}</div>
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
function total(){return cart.reduce((t,l)=>t+l.q*byId(l.id).tamanos[l.s][1],0)}
function drawCart(){
 const n=cart.length;
 $("cartn").textContent=n;$("cartn").hidden=!n;$("floatcart").hidden=!n;$("floatcart").textContent=`Ver pedido (${n}) · ${clp(total())}`;
 $("lines").innerHTML=cart.length?cart.map((l,i)=>{const p=byId(l.id),[lab,price,min]=p.tamanos[l.s];return `<div class="line">${img(p)}<div><b>${esc(p.nombre)}</b><small>${esc(lab)} · ${clp(price)}</small><div style="display:flex;gap:10px;align-items:center;margin-top:4px"><div class="qty"><button type="button" data-i="${i}" data-d="-1" aria-label="Menos">−</button><output>${l.q}</output><button type="button" data-i="${i}" data-d="1" aria-label="Más">+</button></div><button type="button" class="rm" data-rm="${i}">Quitar</button></div></div><span class="sub">${clp(l.q*price)}</span></div>`}).join(""):`<p class="empty">Tu pedido está vacío. Abre un producto y agrégalo.</p>`;
 $("tot").textContent=clp(total());
 $("dir").hidden=$("ent").value!=="Despacho";
 const name=$("nom").value.trim(),fecha=$("fec").value,ent=$("ent").value,dir=$("diri").value.trim(),com=$("com").value.trim();
 const f=fecha?new Date(fecha+"T12:00").toLocaleDateString("es-CL",{weekday:"long",day:"numeric",month:"long"}):"(por definir)";
 const msg=["Hola, quiero hacer un pedido a Pastelería La Emergencia:","",...cart.map(l=>{const p=byId(l.id),[lab,price]=p.tamanos[l.s];return `- ${l.q} x ${p.nombre} (${lab}): ${clp(l.q*price)}`}),"","Total: "+clp(total()),"","Nombre: "+(name||"(sin nombre)"),"Fecha: "+f,"Entrega: "+ent+(ent==="Despacho"?" a "+(dir||"(dirección por confirmar)")+" (con costo adicional)":""),...(com?["Comentario: "+com]:[])].join("\n");
 $("send").href=`https://wa.me/${WA}?text=`+encodeURIComponent(msg);
 $("send").classList.toggle("off",!cart.length);
}
$("lines").addEventListener("click",e=>{const d=e.target.closest("[data-d]"),r=e.target.closest("[data-rm]");
 if(d){const l=cart[+d.dataset.i],min=byId(l.id).tamanos[l.s][2]||1;l.q+= +d.dataset.d;if(l.q<min)cart.splice(+d.dataset.i,1)}
 else if(r)cart.splice(+r.dataset.rm,1);else return;save();drawCart()});
["nom","fec","ent","diri","com"].forEach(id=>$(id).addEventListener("input",drawCart));
function openCart(o){$("drawer").classList.toggle("open",o);$("scrim").hidden=!o;$("drawer").setAttribute("aria-hidden",!o);if(o)$("cerrarcart").focus()}
$("cartbtn").addEventListener("click",e=>{e.preventDefault();openCart(true)});$("floatcart").addEventListener("click",()=>openCart(true));$("vercart").addEventListener("click",()=>{$("toast").classList.remove("show");openCart(true)});
$("cerrarcart").addEventListener("click",()=>openCart(false));$("scrim").addEventListener("click",()=>openCart(false));
document.addEventListener("keydown",e=>{if(e.key==="Escape")openCart(false)});
$("chips").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;cat=b.dataset.c;chips();grid()});
$("buscar").addEventListener("input",e=>{q=e.target.value;if(q)cat="Todo";chips();grid()});
$("lista").addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b)ficha(b.dataset.id)});
// fecha mínima: mañana
try{const t=new Date();t.setDate(t.getDate()+1);$("fec").min=t.toISOString().slice(0,10)}catch(e){}
chips();grid();drawCart();
if(location.hash.length>1)ficha(decodeURIComponent(location.hash.slice(1)));
}
