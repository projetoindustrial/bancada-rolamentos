/* ui_modo.js: vista simples (padrão) x modo avançado. Os itens avançados levam a classe "adv". */
(function(){const b=document.getElementById("modo");
function aplica(on,salvar){document.body.classList.toggle("avancado",on);b.setAttribute("aria-pressed",String(on));b.textContent=on?"Voltar ao modo simples":"Modo avançado (para quem desenvolve)";
if(salvar)try{localStorage.setItem("bal_adv",on?"1":"0")}catch(x){}dispatchEvent(new Event("resize"))}
b.addEventListener("click",()=>aplica(!document.body.classList.contains("avancado"),true));
let on=false;try{on=localStorage.getItem("bal_adv")==="1"}catch(x){}aplica(on,false)})();
