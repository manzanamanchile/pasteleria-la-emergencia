{
const b=document.getElementById("mb"),m=document.getElementById("mn");
if(b&&m){b.addEventListener("click",()=>{const o=!m.classList.contains("open");m.classList.toggle("open",o);b.setAttribute("aria-expanded",o)});
m.addEventListener("keydown",e=>{if(e.key==="Escape"){m.classList.remove("open");b.setAttribute("aria-expanded",false);b.focus()}})}
const y=document.getElementById("y");if(y)y.textContent=new Date().getFullYear();
// contador del carrito en todas las páginas
try{const c=JSON.parse(localStorage.getItem("le-carrito")||"[]");const n=c.length;const el=document.getElementById("cartn");if(el){el.textContent=n;el.hidden=!n}}catch(e){}
}
// Ruedita ⚙ del menú: modo edición (pide correo y contraseña; el código está en /editar/)
{
const m=document.getElementById("mn");
const cargar=abrir=>{if(window.LEmodo){if(abrir)window.LEmodo.abrir();return}const s=document.createElement("script");s.src="/editar/modo.js?v=7";s.onload=()=>{if(abrir&&window.LEmodo)window.LEmodo.abrir()};document.head.appendChild(s)};
if(m){const a=document.createElement("a");a.href="#";a.className="le-rueda";a.setAttribute("aria-label","Configuración");a.title="Configuración";a.textContent="⚙";a.style.cssText="font-size:18px;letter-spacing:0";a.addEventListener("click",e=>{e.preventDefault();cargar(true)});m.appendChild(a)}
try{if(sessionStorage.getItem("le-token"))cargar(false)}catch(e){}
}
// Portada: si la foto es de un banco de imágenes, se marca como referencial
{
const h=document.querySelector(".hero .hi"),i=h&&h.querySelector("img");
if(i&&/images\.unsplash\.com/.test(i.src)){const s=document.createElement("span");s.className="ref";s.textContent="Foto referencial";h.appendChild(s)}
}
// Aviso de cookies: solo informa, porque la web no usa cookies que necesiten permiso
{
let visto=true;try{visto=!!localStorage.getItem("le-aviso")}catch(e){}
if(!visto){
 const a=document.createElement("section");a.className="aviso";a.setAttribute("aria-label","Aviso de cookies");
 a.innerHTML='<p>No usamos cookies de publicidad ni de seguimiento. Solo guardamos tu pedido en este equipo para que no se pierda. <a href="cookies.html">Más información</a></p><button type="button" class="btn f">Entendido</button>';
 document.body.appendChild(a);
 const alto=()=>document.body.style.setProperty("--aviso",a.offsetHeight+"px");
 document.body.classList.add("con-aviso");alto();addEventListener("resize",alto);
 a.querySelector("button").addEventListener("click",()=>{try{localStorage.setItem("le-aviso","1")}catch(e){}a.remove();removeEventListener("resize",alto);document.body.classList.remove("con-aviso")});
}
}
// Botón "Borrar lo guardado en este equipo" de la política de privacidad
{
const b=document.getElementById("borrar-datos");
if(b)b.addEventListener("click",()=>{
 let ok=true;try{["le-carrito","le-carrito-mayor","le-aviso"].forEach(k=>localStorage.removeItem(k))}catch(e){ok=false}
 const n=document.getElementById("cartn");if(ok&&n)n.hidden=true;
 document.getElementById("borrar-ok").textContent=ok?"Listo, ya no queda nada guardado en este equipo.":"Tu navegador no nos dejó borrarlo. Hazlo desde su configuración, en los datos del sitio.";
});
}
