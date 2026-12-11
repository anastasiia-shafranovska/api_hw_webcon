// Base URL: https://http-api-1.zavhorodnii.org
// Docs:     https://http-api-1.zavhorodnii.org/doc


const api='https://http-api-1.zavhorodnii.org'
const pr_list=document.querySelector('#products')
const statusbox=document.querySelector('#status')
const pag = document.querySelector('#pagination')
let curpage = 1
let pages = 1
let totallist = 0

async function loadpage (pagenum=1) {
  try {
    const res= await fetch(`${api}/api/products?page=${pagenum}`);
    const data = await res.json();
    const products = data.products || data.data || data;
    pages = data.totalpages || Math.ceil(totallist/3) || 1;
    curpage=pagenum;

    showcards(products);
    showstatus(products.length, totallist);
    showpagin(); 
  }
  catch (err) {
    console.error('Eorr', err);
    if (statusbox) {statusbox.textContent='Failed to load our products'}
  }
}



function showcards(products) {
  if (!pr_list) return;
  pr_list.innerHTML='';
  products.forEach (p=> {
    const li=document.createElement('li');
    let classes = ['product']
    if (p.featured) classes.push('featured');
    const stock=p.stock ??0;
    const islow = stock <= 5;
    if (islow) classes.push ('low-stock');
    li.className = classes.join(' ');

    let badges ='';
    if (p.featured) badges += `<span class="label label-featured">Featured</span>`;
    if (p.discount) badges += `<span class="label label-sale">-${p.discount}%</span>`;

    let price = '';
    if (p.oldPrice && p.discount) {
      price= `<span class="sale">$${Number(p.price).toFixed(2)}</span>
      <span class"old-price">$${Number(p.oldPrice).toFixed(2)}</span>`}
    else {price=`$${Number(p.price).toFixed(2)}`};

    const stockclass = islow ? 'stock low' : 'stock in-stock';
    const stocktext = islow ? `low stock | ${stock} pcs` : `in stock | ${stock} pcs`;

    li.innerHTML =`
      <div class ="product-thumb"><img src="${p.image || ''}" alt="${p.name || ''}"</div>
      <div class="product-info">
      <div class="product-top">
        <h2 class="product-title">${p.name || p.title || ''}</h2> 
        ${badges} 
      </div>
      <p class="product-desc">${p.description || ''}</p>
      <dl class="product-specs">
        <div><dt>SKU</dt><dd>${p.sku || 'N/A'}</dd></div>
        <div><dt>Rating</dt><dd>${p.rating || 0} / 5 (${p.reviewsCount || 0})</dd></div>
        <div><dt>Weight</dt><dd>${p.weight ? p.weight + 'kg' : 'N/A'}</dd></div>
      </dl>
      <div class="product-side">
        <p class="price">${price}</p>
        <p class="${stockclass}">${stocktext}</p>
        <button type="button" class="btn btn-primary"> Add to wishlist</button>
      </div>
    `;
    pr_list.appendChild(li);

  });
}


document.addEventListener('DOMContentLoaded', () => {loadpage(1);});



