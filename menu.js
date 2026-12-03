{
const $=s=>document.getElementById(s);
const menu=$("menu"),scrim=$("scrim"),mb=$("menubtn");
function setMenu(o){menu.classList.toggle("open",o);menu.setAttribute("aria-hidden",!o);scrim.hidden=!o;mb.setAttribute("aria-expanded",o);document.body.style.overflow=o?"hidden":"";if(o)$("menuclose").focus()}
mb.addEventListener("click",()=>setMenu(true));$("menuclose").addEventListener("click",()=>{setMenu(false);mb.focus()});scrim.addEventListener("click",()=>setMenu(false));
menu.addEventListener("click",e=>{if(e.target.closest("a[href^='#']"))setMenu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.classList.contains("open"))setMenu(false)});
const y=$("y");if(y)y.textContent=new Date().getFullYear();
}
