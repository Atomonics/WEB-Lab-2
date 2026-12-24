// ЛР2. Каталог, корзина и проверка заказа. Сичкар С. А., ИВТ-6.
let cart = {};
try { cart = JSON.parse(localStorage.getItem('food-cart') || '{}'); } catch { cart = {}; }
if (!cart || Array.isArray(cart) || typeof cart !== 'object') cart = {};
for (const id of Object.keys(cart)) {
  if (!products.some(p => p.id === id) || !Number.isInteger(cart[id]) || cart[id] < 1) delete cart[id];
  else cart[id] = Math.min(cart[id], 99);
}
const rub = n => n.toLocaleString('ru-RU') + ' ₽';
const sum = () => products.reduce((s,p) => s + p.price * (cart[p.id] || 0), 0);
let toastTimer;
function notify(text) {
  document.querySelector('.toast').textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => document.querySelector('.toast').textContent = '', 2500);
}
function save() {
  try { localStorage.setItem('food-cart', JSON.stringify(cart)); } catch { notify('Браузер не разрешил сохранить корзину.'); }
  renderCart();
}
function renderCart() {
  document.querySelectorAll('.cart-count').forEach(e => e.textContent = Object.values(cart).reduce((a,b) => a+b,0));
  document.querySelectorAll('[data-total]').forEach(e => e.textContent = rub(sum()));
  document.querySelectorAll('[data-cart]').forEach(e => {
    e.innerHTML = Object.keys(cart).length ? products.filter(p=>cart[p.id]).map(p=>`<div class="cart-row"><strong>${p.name}</strong><span>${rub(p.price * cart[p.id])}</span><div class="quantity"><button data-minus="${p.id}" aria-label="Уменьшить количество ${p.name}">−</button><span>${cart[p.id]}</span><button data-add="${p.id}" aria-label="Добавить ${p.name}">+</button><button class="remove" data-remove="${p.id}">Удалить</button></div></div>`).join('') : '<p class="empty">Ваша корзина пуста</p>';
  });
  const checkout = document.querySelector('#checkout-link');
  if (checkout) checkout.hidden = !Object.keys(cart).length;
  const submit = document.querySelector('#checkout button[type=submit]');
  if (submit) submit.disabled = !Object.keys(cart).length;
}
document.addEventListener('click', event => {
  const add=event.target.closest('[data-add]'), minus=event.target.closest('[data-minus]'), remove=event.target.closest('[data-remove]');
  if (add) { const id=add.dataset.add; if (!products.some(p=>p.id===id)) return; cart[id]=Math.min((cart[id]||0)+1,99); save(); notify('Товар добавлен в корзину'); }
  if (minus) { const id=minus.dataset.minus; if (--cart[id]<=0) delete cart[id]; save(); }
  if (remove) { delete cart[remove.dataset.remove]; save(); }
});
const catalog=document.querySelector('#products');
function renderProducts(query='') {
  const cats=[['fruits','Фрукты и овощи'],['dairy','Молочные продукты'],['bread','Хлеб и выпечка'],['drinks','Напитки']];
  let count=0;
  catalog.innerHTML=cats.map(([id,name])=>{
    const selected=products.filter(p=>p.category===name && p.name.toLowerCase().includes(query.toLowerCase().trim()));count+=selected.length;
    if(!selected.length)return '';
    return `<section id="${id}"><h2>${name}</h2>${selected.map(p=>`<article class="product-card"><div><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><p>${p.description}</p><span class="price">${rub(p.price)}</span> · <small>${p.weight}</small></div><div class="product-visual"><img class="food" src="assets/${p.id}.svg" alt="${p.name}" width="128" height="128"><button class="add" data-add="${p.id}" aria-label="Добавить ${p.name}">+</button></div></article>`).join('')}</section>`;
  }).join('');
  document.querySelector('#no-results').hidden=count!==0;
}
if(catalog){renderProducts();document.querySelector('#search').addEventListener('input',e=>renderProducts(e.target.value));}
const detail=document.querySelector('#product-detail');
if(detail){const id=new URLSearchParams(location.search).get('id'),p=products.find(p=>p.id===id);
 if(p){document.title=p.name+' - Свежий стол';detail.className='product-detail';detail.innerHTML=`<div class="product-visual"><img class="food" src="assets/${p.id}.svg" alt="${p.name}" width="128" height="128"></div><div><h1>${p.name}</h1><p>${p.description}</p><p>${p.weight}</p><h2>${rub(p.price)}</h2><button class="button" data-add="${p.id}">В корзину</button></div>`;}
 else detail.innerHTML='<h1>Продукт не найден</h1><p>Выберите товар в каталоге.</p>';
}
renderCart();
const form=document.querySelector('#checkout');
if(form)form.addEventListener('submit',event=>{
 event.preventDefault();if(!Object.keys(cart).length)return;
 const order={number:Date.now(),items:{...cart},total:sum(),contact:Object.fromEntries(new FormData(form))};
 try{localStorage.setItem('food-last-order',JSON.stringify(order));}catch{document.querySelector('#order-status').textContent='Не удалось сохранить заказ. Проверьте настройки браузера.';return;}
 cart={};save();form.reset();document.querySelector('#order-status').textContent=`Учебный заказ №${order.number} сохранён в браузере. Сумма: ${rub(order.total)}. Данные никуда не отправлены.`;
});
