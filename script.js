const MENU=[
{id:1,name:"Classic Roll Burger",cat:"Burgers",img:"classic.jpg",price:120,old:140,badge:"Hot",desc:"Double beef patty, cheese, lettuce, tomato and our special sauce"},
{id:2,name:"Cheese Stack",cat:"Burgers",img:"cheese.jpg",price:145,desc:"Beef patty, melted cheese, fresh veggies in a sesame bun"},
{id:3,name:"Crispy Chicken Roll",cat:"Chicken",img:"crispy.jpg",price:110,badge:"Best Seller",desc:"Crispy chicken, pickles and creamy sauce in a soft bun"},
{id:4,name:"Spicy Chicken Burger",cat:"Chicken",img:"spicy.jpg",price:115,desc:"Crispy chicken with a spicy sauce and pickles"},
{id:5,name:"Loaded Fries",cat:"Sides",img:"fries.jpg",price:55,desc:"Golden fries with seasoning, served hot"},
{id:6,name:"Sprinkle Donuts",cat:"Desserts",img:"donuts.jpg",price:60,badge:"New",desc:"Glazed donuts with chocolate and sprinkles"}];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let cart=ls("br_cart",{}),fav=ls("br_fav",[]),cat="All",q="";
const save=()=>{try{localStorage.setItem("br_cart",JSON.stringify(cart));localStorage.setItem("br_fav",JSON.stringify(fav))}catch{}};
const egp=n=>"EGP "+n;
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("show"),2200)}
function modal(t,x){$("#mTitle").textContent=t;$("#mText").textContent=x;$("#modal").classList.add("show")}
$("#mClose").onclick=()=>$("#modal").classList.remove("show");
const cats=["All",...new Set(MENU.map(m=>m.cat))];
function renderCats(){
 $("#filters").innerHTML=cats.map(c=>`<button class="filter-btn${c==cat?" active":""}" data-c="${c}">${c}</button>`).join("");
 $("#catCards").innerHTML=cats.map((c,i)=>{const m=c=="All"?MENU[0]:MENU.find(x=>x.cat==c),n=c=="All"?MENU.length:MENU.filter(x=>x.cat==c).length;return `<div class="c${i+1}${c==cat?" on":""}" data-c="${c}"><img src="images/${m.img}" alt="${c}"><p>${c=="All"?"All Items":c}</p><small>${n} items</small></div>`}).join("");
 $$("[data-c]").forEach(b=>b.onclick=()=>{cat=b.dataset.c;renderCats();renderMenu();if(b.closest(".category-cards"))$("#menu").scrollIntoView()})}
function renderMenu(){
 const l=MENU.filter(m=>(cat=="All"||m.cat==cat)&&(m.name+m.desc+m.cat).toLowerCase().includes(q));
 $("#menuGrid").innerHTML=l.length?l.map(m=>`<div class="menu-card"><div class="card-img"><img src="images/${m.img}" alt="${m.name}">${m.badge?`<span class="badge badge-hot">${m.badge}</span>`:""}<button class="wishlist${fav.includes(m.id)?" on":""}" data-f="${m.id}" aria-label="Favorite"><i class="fa-${fav.includes(m.id)?"solid":"regular"} fa-heart"></i></button></div><div class="card-body"><span class="card-category">${m.cat}</span><h3>${m.name}</h3><p>${m.desc}</p><div class="card-footer"><div class="price-rating"><div class="price"><span class="new-price">${egp(m.price)}</span>${m.old?`<span class="old-price">${egp(m.old)}</span>`:""}</div></div><button class="add-btn" data-a="${m.id}" aria-label="Add to cart"><i class="fa-solid fa-plus"></i></button></div></div></div>`).join(""):'<p class="empty">No items found.</p>';
 $$("[data-a]").forEach(b=>b.onclick=()=>add(+b.dataset.a));
 $$("[data-f]").forEach(b=>b.onclick=()=>{const i=+b.dataset.f;fav=fav.includes(i)?fav.filter(x=>x!=i):[...fav,i];save();renderMenu()})}
const ITEMS=[...MENU,{id:99,name:"Today's Combo",img:"classic.jpg",price:140}];
function add(id){cart[id]=(cart[id]||0)+1;save();renderCart();toast("Added to cart")}
function renderCart(){
 const ids=Object.keys(cart).filter(i=>cart[i]>0),it=i=>ITEMS.find(m=>m.id==i);
 let sub=ids.reduce((s,i)=>s+it(i).price*cart[i],0),del=sub&&sub<300?25:0;
 $("#cartItems").innerHTML=ids.length?ids.map(i=>`<div class="ci"><img src="images/${it(i).img}" alt=""><div><b>${it(i).name}</b><br><small>${egp(it(i).price)}</small></div><div class="qty"><button data-q="${i}" data-d="-1">-</button><span>${cart[i]}</span><button data-q="${i}" data-d="1">+</button></div></div>`).join(""):'<p class="empty">Your cart is empty.</p>';
 $$("[data-q]").forEach(b=>b.onclick=()=>{cart[b.dataset.q]+=+b.dataset.d;if(cart[b.dataset.q]<1)delete cart[b.dataset.q];save();renderCart()});
 $("#sub").textContent=egp(sub);$("#del").textContent=del?egp(del):"Free";$("#tot").textContent=egp(sub+del);
 $("#cartCount").textContent=ids.reduce((s,i)=>s+cart[i],0)}
const cartOpen=o=>{$("#cart").classList.toggle("open",o);$("#overlay").classList.toggle("show",o)};
$("#cartBtn").onclick=e=>{e.preventDefault();cartOpen(true)};$("#closeCart").onclick=$("#overlay").onclick=()=>cartOpen(false);
$("#dealBtn").onclick=()=>add(99);
$("#search").oninput=e=>{q=e.target.value.trim().toLowerCase();renderMenu()};
$("#searchBtn").onclick=()=>setTimeout(()=>$("#search").focus(),400);
function check(f){let ok=true;f.querySelectorAll("input,select,textarea").forEach(e=>{const v=e.value.trim(),bad=(e.required||e.dataset.r)&&(!v||(e.type=="email"&&!/^\S+@\S+\.\S+$/.test(v))||(e.type=="tel"&&v.replace(/\D/g,"").length<8));e.classList.toggle("bad",!!bad);if(bad)ok=false});return ok}
["#oName","#oPhone","#oAddr"].forEach(s=>$(s).dataset.r=1);
$("#orderForm").onsubmit=e=>{e.preventDefault();if(!Object.keys(cart).length)return toast("Your cart is empty");if(!check(e.target))return toast("Please fill in your details");
 const no="BR-"+Math.floor(1000+Math.random()*9000),orders=ls("br_orders",[]);orders.push({no,items:cart,name:$("#oName").value,date:new Date().toISOString()});try{localStorage.setItem("br_orders",JSON.stringify(orders))}catch{}
 cart={};save();renderCart();cartOpen(false);e.target.reset();modal("Order placed!","Order number "+no+". This is a demo, so no real order is sent.")};
$("#resForm").onsubmit=e=>{e.preventDefault();if(!check(e.target))return toast("Please fill in the required fields");
 const r=ls("br_res",[]);r.push({name:e.target.querySelector("#name").value,date:e.target.querySelector("#date").value});try{localStorage.setItem("br_res",JSON.stringify(r))}catch{}
 modal("Table reserved","Thank you "+e.target.querySelector("#name").value+", we saved your reservation request (demo).");e.target.reset()};
$("#contactForm").onsubmit=e=>{e.preventDefault();if(!check(e.target))return toast("Please fill in the required fields");modal("Message sent","Thanks, we will get back to you soon (demo).");e.target.reset()};
$("#subForm").onsubmit=e=>{e.preventDefault();toast("Subscribed, thank you!");e.target.reset()};
const d=$("#date");if(d)d.min=new Date().toISOString().slice(0,10);
function tick(){const n=new Date(),end=new Date(n);end.setHours(23,59,59,999);const s=Math.max(0,Math.floor((end-n)/1e3)),p=x=>String(x).padStart(2,"0");$("#cdH").textContent=p(Math.floor(s/3600));$("#cdM").textContent=p(Math.floor(s%3600/60));$("#cdS").textContent=p(s%60)}
tick();setInterval(tick,1000);
$$("[data-count]").forEach(el=>{const t=+el.dataset.count;let i=0;const id=setInterval(()=>{i++;el.textContent=i;if(i>=t)clearInterval(id)},900/t)});
const links=$$(".nav-links a"),secs=links.map(a=>a.getAttribute("href")).map(h=>h.length>1?$(h):null);
addEventListener("scroll",()=>{let k=0;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<150)k=i});links.forEach((a,i)=>a.classList.toggle("active",i==k))});
renderCats();renderMenu();renderCart();
