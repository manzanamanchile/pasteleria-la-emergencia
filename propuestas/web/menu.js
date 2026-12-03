{
const b=document.getElementById("mb"),m=document.getElementById("mn");
if(b&&m){b.addEventListener("click",()=>{const o=!m.classList.contains("open");m.classList.toggle("open",o);b.setAttribute("aria-expanded",o)})}
const y=document.getElementById("y");if(y)y.textContent=new Date().getFullYear();
// contador del carrito en todas las páginas
try{const c=JSON.parse(localStorage.getItem("le-carrito")||"[]");const n=c.length;const el=document.getElementById("cartn");if(el){el.textContent=n;el.hidden=!n}}catch(e){}
}
