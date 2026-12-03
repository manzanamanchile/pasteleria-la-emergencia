{
const b=document.getElementById("mb"),m=document.getElementById("mn");
if(b&&m){b.addEventListener("click",()=>{const o=!m.classList.contains("open");m.classList.toggle("open",o);b.setAttribute("aria-expanded",o)})}
const y=document.getElementById("y");if(y)y.textContent=new Date().getFullYear();
// contador del carrito en todas las páginas
try{const c=JSON.parse(localStorage.getItem("le-carrito")||"[]");const n=c.length;const el=document.getElementById("cartn");if(el){el.textContent=n;el.hidden=!n}}catch(e){}
}
// Ruedita ⚙ del menú: modo edición (pide correo y contraseña; el código está en /editar/)
{
const m=document.getElementById("mn");
const cargar=abrir=>{if(window.LEmodo){if(abrir)window.LEmodo.abrir();return}const s=document.createElement("script");s.src="/editar/modo.js?v=6";s.onload=()=>{if(abrir&&window.LEmodo)window.LEmodo.abrir()};document.head.appendChild(s)};
if(m){const a=document.createElement("a");a.href="#";a.className="le-rueda";a.setAttribute("aria-label","Configuración");a.title="Configuración";a.textContent="⚙";a.style.cssText="font-size:18px;letter-spacing:0";a.addEventListener("click",e=>{e.preventDefault();cargar(true)});m.appendChild(a)}
try{if(sessionStorage.getItem("le-token"))cargar(false)}catch(e){}
}
