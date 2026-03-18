const PRODUCTS = [
  {id:1,name:'iPhone 15 128GB',cat:'Điện thoại',price:19990000,img:'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=900&q=80',desc:'Chip mạnh, camera đẹp, pin ổn.'},
  {id:2,name:'Samsung Galaxy S24',cat:'Điện thoại',price:17990000,img:'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=80',desc:'Màn đẹp, AI tiện, hiệu năng tốt.'},
  {id:3,name:'MacBook Air M3',cat:'Laptop',price:27990000,img:'https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=900&q=80',desc:'Nhẹ, pin trâu, làm việc mượt.'},
  {id:4,name:'ASUS TUF Gaming',cat:'Laptop',price:22490000,img:'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=900&q=80',desc:'Laptop gaming giá tốt.'},
  {id:5,name:'AirPods Pro 2',cat:'Tai nghe',price:5390000,img:'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=80',desc:'Chống ồn chủ động, âm thanh tốt.'},
  {id:6,name:'Sony WH-1000XM5',cat:'Tai nghe',price:7990000,img:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',desc:'Over-ear cao cấp, chống ồn ngon.'},
  {id:7,name:'iPad Air M2',cat:'Tablet',price:16990000,img:'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80',desc:'Tablet học tập, giải trí tốt.'},
  {id:8,name:'Apple Watch S9',cat:'Đồng hồ',price:10490000,img:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',desc:'Theo dõi sức khỏe, đẹp và mượt.'},
  {id:9,name:'Loa JBL Charge 5',cat:'Loa',price:3590000,img:'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=900&q=80',desc:'Bass tốt, pin lâu, chống nước.'}
];

let authMode='login';
let state={query:'',cat:'all',price:'all',cart:JSON.parse(localStorage.getItem('cart')||'[]')};

const el={
  products:document.getElementById('products'),
  categories:document.getElementById('categories'),
  search:document.getElementById('searchInput'),
  price:document.getElementById('priceFilter'),
  cartCount:document.getElementById('cartCount'),
  cartItems:document.getElementById('cartItems'),
  cartTotal:document.getElementById('cartTotal'),
  authModal:document.getElementById('authModal'),
  cartPanel:document.getElementById('cartPanel'),
  authTitle:document.getElementById('authTitle'),
  authName:document.getElementById('authName'),
  authEmail:document.getElementById('authEmail'),
  authPass:document.getElementById('authPass'),
  loginToggle:document.getElementById('loginToggle')
};

function formatVND(n){return n.toLocaleString('vi-VN')+'đ';}
function persistCart(){localStorage.setItem('cart',JSON.stringify(state.cart));}
function categories(){return ['all',...new Set(PRODUCTS.map(p=>p.cat))];}

function renderCategories(){
  el.categories.innerHTML=categories().map(c=>`<label><input type="radio" name="cat" value="${c}" ${c===state.cat?'checked':''}/> ${c==='all'?'Tất cả':c}</label>`).join('');
  document.querySelectorAll('input[name="cat"]').forEach(i=>i.onchange=()=>{state.cat=i.value;renderProducts();});
}

function filterProducts(){
  return PRODUCTS.filter(p=>{
    const q = p.name.toLowerCase().includes(state.query.toLowerCase());
    const c = state.cat==='all' || p.cat===state.cat;
    let pr=true;
    if(state.price==='lt5') pr=p.price<5000000;
    if(state.price==='5to15') pr=p.price>=5000000 && p.price<=15000000;
    if(state.price==='gt15') pr=p.price>15000000;
    return q && c && pr;
  });
}

function addToCart(id){
  const item=state.cart.find(i=>i.id===id);
  if(item) item.qty++;
  else {
    const p=PRODUCTS.find(x=>x.id===id);
    state.cart.push({id:p.id,name:p.name,price:p.price,qty:1});
  }
  persistCart(); renderCart();
}

function renderProducts(){
  const list=filterProducts();
  el.products.innerHTML=list.map(p=>`<article class="product"><img src="${p.img}" alt="${p.name}"/><div class="pbody"><h4>${p.name}</h4><p>${p.desc}</p><div class="row" style="justify-content:space-between"><span class="price">${formatVND(p.price)}</span><button onclick="addToCart(${p.id})">Thêm giỏ</button></div></div></article>`).join('');
}

function renderCart(){
  const count=state.cart.reduce((a,b)=>a+b.qty,0);
  const total=state.cart.reduce((a,b)=>a+b.qty*b.price,0);
  el.cartCount.textContent=count;
  el.cartTotal.textContent=formatVND(total);
  if(!state.cart.length){el.cartItems.innerHTML='<p>Giỏ hàng trống.</p>'; return;}
  el.cartItems.innerHTML=state.cart.map(i=>`<div class="cart-item"><div><strong>${i.name}</strong><div>Số lượng: ${i.qty}</div></div><div><div>${formatVND(i.price*i.qty)}</div><button onclick="changeQty(${i.id},-1)">-</button><button onclick="changeQty(${i.id},1)">+</button></div></div>`).join('');
}

function changeQty(id,delta){
  const item=state.cart.find(i=>i.id===id); if(!item) return;
  item.qty+=delta; if(item.qty<=0) state.cart=state.cart.filter(i=>i.id!==id);
  persistCart(); renderCart();
}

function toggleAuth(show=true){ el.authModal.classList.toggle('hidden',!show); }
function toggleCart(show=true){ el.cartPanel.classList.toggle('hidden',!show); }

function setAuthMode(mode){
  authMode=mode;
  el.authTitle.textContent=mode==='login'?'Đăng nhập':'Đăng ký';
  document.getElementById('switchAuth').textContent=mode==='login'?'Chuyển sang Đăng ký':'Chuyển sang Đăng nhập';
  el.authName.style.display=mode==='register'?'block':'none';
}

function doAuth(){
  const users=JSON.parse(localStorage.getItem('users')||'[]');
  const email=el.authEmail.value.trim().toLowerCase(); const pass=el.authPass.value;
  if(!email||!pass) return alert('Nhập email + mật khẩu');
  if(authMode==='register'){
    const name=el.authName.value.trim()||'Khách';
    if(users.some(u=>u.email===email)) return alert('Email đã tồn tại');
    users.push({name,email,pass}); localStorage.setItem('users',JSON.stringify(users));
    localStorage.setItem('currentUser',JSON.stringify({name,email}));
    alert('Đăng ký thành công');
  }else{
    const user=users.find(u=>u.email===email&&u.pass===pass);
    if(!user) return alert('Sai tài khoản/mật khẩu');
    localStorage.setItem('currentUser',JSON.stringify({name:user.name,email:user.email}));
    alert('Đăng nhập thành công');
  }
  updateUserUI(); toggleAuth(false);
}

function updateUserUI(){
  const u=JSON.parse(localStorage.getItem('currentUser')||'null');
  if(u){el.loginToggle.textContent='👤 '+u.name+' (Đăng xuất)';}
  else{el.loginToggle.textContent='Đăng nhập';}
}

function checkout(){
  const u=JSON.parse(localStorage.getItem('currentUser')||'null');
  if(!u){toggleAuth(true); return alert('Vui lòng đăng nhập trước khi thanh toán');}
  if(!state.cart.length) return alert('Giỏ hàng đang trống');
  alert('Đặt hàng demo thành công! Cảm ơn '+u.name);
  state.cart=[]; persistCart(); renderCart();
}

window.addToCart=addToCart; window.changeQty=changeQty;

document.getElementById('cartToggle').onclick=()=>toggleCart(true);
el.cartPanel.onclick=(e)=>{if(e.target===el.cartPanel) toggleCart(false)};
document.getElementById('loginToggle').onclick=()=>{
  const u=JSON.parse(localStorage.getItem('currentUser')||'null');
  if(u){localStorage.removeItem('currentUser');updateUserUI();return;}
  toggleAuth(true);
};
document.getElementById('closeAuth').onclick=()=>toggleAuth(false);
document.getElementById('switchAuth').onclick=()=>setAuthMode(authMode==='login'?'register':'login');
document.getElementById('doAuth').onclick=doAuth;
document.getElementById('checkoutBtn').onclick=checkout;

el.search.oninput=(e)=>{state.query=e.target.value;renderProducts();};
el.price.onchange=(e)=>{state.price=e.target.value;renderProducts();};

setAuthMode('login');renderCategories();renderProducts();renderCart();updateUserUI();