// English is the default on every page load. Romanian is an explicit visitor choice.
function setLanguage(lang){document.documentElement.lang=lang;document.querySelectorAll('[data-en][data-ro]').forEach(el=>{el.textContent=el.dataset[lang]});for(const code of ['en','ro'])document.getElementById(code).setAttribute('aria-pressed',String(code===lang));}
for(const code of ['en','ro'])document.getElementById(code).addEventListener('click',()=>setLanguage(code));
setLanguage('en');
