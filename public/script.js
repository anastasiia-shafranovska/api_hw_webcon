// Base URL: https://http-api-1.zavhorodnii.org
// Docs:     https://http-api-1.zavhorodnii.org/doc




const api = 'https://http-api-1.zavhorodnii.org';
const pagesize = 10;

const productlist = document.querySelector('#products');
const statustext = document.querySelector('#status');
const cardtemplate = document.querySelector('#product-template');
const prevbutton = document.querySelector('#prev-btn');
const nextbutton = document.querySelector('#next-btn');
const pageinfo = document.querySelector('#page-info');
const wishlistcount = document.querySelector('#wishlist-count');

let currentpage = 1;
let totalpages = 1;
let wishlist = loadwishlist();


function formatprice(value) {
  return Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}


function createspan(classname, text) {
  const span = document.createElement('span');
  span.className = classname;
  span.textContent = text;
  return span;
}



function loadwishlist() {
  try {
    const saved = JSON.parse(localStorage.getItem('wishlist'));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function savewishlist() {
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function renderwishlistcount() {
  wishlistcount.textContent = wishlist.length;
}

function renderwishlistbutton(button, productid) {
  const inwishlist = wishlist.includes(productid);

  button.textContent = inwishlist ? 'In wishlist' : 'Add to wishlist';
  button.classList.toggle('in-wishlist', inwishlist);
  button.setAttribute('aria-pressed', inwishlist);
}

function togglewishlist(productid, button) {
  if (wishlist.includes(productid)) {
    wishlist = wishlist.filter((id) => id !== productid);
  } else {
    wishlist.push(productid);
  }

  savewishlist();
  renderwishlistbutton(button, productid);
  renderwishlistcount();
}



function renderprice(priceelement, product, hassale) {
  if (hassale) {
    const saleprice = createspan('sale', formatprice(product.sale_price));
    const oldprice = createspan('old-price', formatprice(product.price));
    priceelement.append(saleprice, oldprice);
  } else {
    priceelement.textContent = formatprice(product.price);
  }
}

function renderstock(stockelement, cardelement, product) {
  const quantity = product.stock_quantity;

  if (quantity === 0) {
    stockelement.textContent = 'Out of stock';
    stockelement.classList.add('out');
    cardelement.classList.add('low-stock');
  } else if (quantity <= product.min_stock_level) {
    stockelement.textContent = `Low stock · ${quantity} pcs`;
    stockelement.classList.add('low');
    cardelement.classList.add('low-stock');
  } else {
    stockelement.textContent = `In stock · ${quantity} pcs`;
    stockelement.classList.add('in-stock');
  }
}

function createcard(product) {


  const card = cardtemplate.content.cloneNode(true);
  const cardelement = card.querySelector('.product');



  card.querySelector('.product-title').textContent = product.name;
  card.querySelector('.product-desc').textContent = product.description;
  card.querySelector('.product-sku').textContent = product.sku;
  card.querySelector('.product-rating').textContent =
    `${product.rating_average} / 5 (${product.rating_count})`;
  card.querySelector('.product-weight').textContent = `${product.weight} kg`;



  const isfeatured = product.is_featured === 1;
  const hassale = product.sale_price !== null && product.sale_price < product.price;
  const titlerow = card.querySelector('.product-top');

  if (isfeatured) {
    cardelement.classList.add('featured');
    titlerow.append(createspan('label label-featured', 'Featured'));
  }

  if (hassale) {
    const discount = Math.round((1 - product.sale_price / product.price) * 100);
    titlerow.append(createspan('label label-sale', `-${discount}%`));
  }

  renderprice(card.querySelector('.price'), product, hassale);
  renderstock(card.querySelector('.stock'), cardelement, product);

  const wishlistbutton = card.querySelector('.wishlist-toggle');
  renderwishlistbutton(wishlistbutton, product.id);
  wishlistbutton.addEventListener('click', () => {
    togglewishlist(product.id, wishlistbutton);
  });

  return card;
}




function renderproducts(products) {
  productlist.replaceChildren(); 

  for (const product of products) {
    productlist.append(createcard(product));
  }
}

function renderpagination() {
  pageinfo.textContent = `${currentpage} / ${totalpages}`;
  prevbutton.disabled = currentpage <= 1;
  nextbutton.disabled = currentpage >= totalpages;
}

async function loadproducts(page) {
  statustext.textContent = 'Loading products…';
  statustext.classList.remove('error');
  prevbutton.disabled = true;
  nextbutton.disabled = true;

  try {
    const response = await fetch(`${api}/api/products?page=${page}&limit=${pagesize}`);



    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}`);
    }

    const result = await response.json();
    const products = result.data;

    currentpage = result.pagination.page;
    totalpages = Math.max(result.pagination.totalPages, 1);

    renderproducts(products);

    if (products.length === 0) {
      statustext.textContent = 'No products found';
    } else {
      statustext.textContent = `Showing ${products.length} of ${result.pagination.total} products`;
    }
  } catch (error) {
    console.error('Failed to load products:', error);
    productlist.replaceChildren();
    statustext.textContent = 'Could not load products. Please try again later.';
    statustext.classList.add('error');
  }

  renderpagination();
}

prevbutton.addEventListener('click', () => {
  if (currentpage > 1) {
    loadproducts(currentpage - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

nextbutton.addEventListener('click', () => {
  if (currentpage < totalpages) {
    loadproducts(currentpage + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

renderwishlistcount();
loadproducts(1);