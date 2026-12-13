const $ = s => document.querySelector(s);
const categories = ["همه","Komoji","سمبل‌ها","علاقه‌مندی‌ها"];
let active = "همه", favorites = new Set(JSON.parse(localStorage.getItem("komoji-favs")||"[]"));
localStorage.removeItem("komoji-history");
const ADDABLE=["Komoji","سمبل‌ها"];
let custom=[];try{custom=JSON.parse(localStorage.getItem("komoji-custom")||"[]")}catch(e){custom=[]}
let newCat=ADDABLE[0];
function saveCustom(){localStorage.setItem("komoji-custom",JSON.stringify(custom))}
function allItems(){return [...custom,...CATALOG]}
let dark = localStorage.getItem("komoji-theme") !== "light";
function setTheme(){document.documentElement.classList.toggle("light",!dark);$("#themeBtn").textContent=dark?"☼":"☾";localStorage.setItem("komoji-theme",dark?"dark":"light")}
function renderCategories(){
  $("#categories").innerHTML=categories.map(c=>`<button class="chip ${active===c?"active":""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
  document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{active=b.dataset.cat;renderCategories();render()});
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function currentItems(){
 let items=allItems();
 if(active==="علاقه‌مندی‌ها") items=items.filter(x=>favorites.has(x.value));

 else if(active!=="همه") items=items.filter(x=>x.category===active);
 return items;
}
function render(){
 const items=currentItems();$("#sectionTitle").textContent=active;$("#count").textContent=items.length+" مورد";
 $("#grid").innerHTML=items.length?items.map((x,i)=>`<article class="tile ${x.category==="Komoji"?"k":""}" data-value="${escapeHtml(x.value)}" title="برای کپی لمس کن"><button class="star ${favorites.has(x.value)?"on":""}" data-fav="${escapeHtml(x.value)}" aria-label="علاقه‌مندی">${favorites.has(x.value)?"♥":"♡"}</button>${x.custom?`<button class="del" data-del="${escapeHtml(x.value)}" aria-label="حذف">✕</button>`:""}<div class="symbol">${escapeHtml(x.value)}</div></article>`).join(""):'<div class="empty">موردی پیدا نشد ✦</div>';
 document.querySelectorAll(".tile").forEach(el=>el.addEventListener("click",e=>{if(e.target.closest(".star")||e.target.closest(".del"))return;copyValue(el.dataset.value)}));
 fit();
 document.querySelectorAll(".del").forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.del;if(!confirm("این مورد حذف شود؟"))return;custom=custom.filter(x=>x.value!==v);favorites.delete(v);saveCustom();localStorage.setItem("komoji-favs",JSON.stringify([...favorites]));render()});
 document.querySelectorAll(".star").forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.fav;favorites.has(v)?favorites.delete(v):favorites.add(v);localStorage.setItem("komoji-favs",JSON.stringify([...favorites]));render()});
}
function fit(){const all=[...document.querySelectorAll(".symbol")];all.forEach(s=>s.style.fontSize="");const bad=all.filter(s=>s.scrollWidth>s.clientWidth);bad.forEach(s=>{let size=parseFloat(getComputedStyle(s).fontSize);while(s.scrollWidth>s.clientWidth&&size>10){size--;s.style.fontSize=size+"px"}})}
addEventListener("resize",fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
let toastTimer;
function copyValue(value){
 const fallback=()=>{const t=document.createElement("textarea");t.value=value;document.body.appendChild(t);t.select();document.execCommand("copy");t.remove();showToast(value)};
 if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(value).then(()=>showToast(value)).catch(fallback);else fallback();
}
function showToast(value,msg){const t=$("#toast");t.textContent=msg||"کپی شد ✓";t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),1500)}
$("#themeBtn").onclick=()=>{dark=!dark;setTheme()};$("#favBtn").onclick=()=>{active=active==="علاقه‌مندی‌ها"?"همه":"علاقه‌مندی‌ها";renderCategories();render()};
function renderCatPick(){$("#catPick").innerHTML=ADDABLE.map(c=>`<button type="button" class="chip ${newCat===c?"active":""}" data-c="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");document.querySelectorAll("#catPick .chip").forEach(b=>b.onclick=()=>{newCat=b.dataset.c;renderCatPick()})}
function openModal(){newCat=ADDABLE.includes(active)?active:ADDABLE[0];$("#newValue").value="";$("#formErr").textContent="";renderCatPick();$("#modal").hidden=false;setTimeout(()=>$("#newValue").focus(),50)}
function closeModal(){$("#modal").hidden=true}
function saveNew(){
 const v=$("#newValue").value.trim();
 if(!v){$("#formErr").textContent="لطفاً یک مورد وارد کن.";return}
 if(allItems().some(x=>x.value===v&&x.category===newCat)){$("#formErr").textContent="این مورد قبلاً در این بخش وجود دارد.";return}
 custom.unshift({value:v,category:newCat,sub:newCat,custom:true});saveCustom();
 active=newCat;closeModal();renderCategories();render();showToast(v,"اضافه شد ✓");
}
$("#addBtn").onclick=openModal;$("#cancelNew").onclick=closeModal;$("#saveNew").onclick=saveNew;
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal()});
$("#newValue").addEventListener("keydown",e=>{if(e.key==="Enter")saveNew();if(e.key==="Escape")closeModal()});
addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#modal").hidden)closeModal()});
setTheme();renderCategories();render();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
