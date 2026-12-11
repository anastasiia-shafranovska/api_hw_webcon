// Base URL: https://http-api-1.zavhorodnii.org
// Docs:     https://http-api-1.zavhorodnii.org/doc



const pagesize = 10;

const productlist = document.querySelector('#products');
const statustext = document.querySelector('#status');
const cardtemplate = document.querySelector('#product-template');
const prevbutton = document.querySelector('#prev-btn');
const nextbutton = document.querySelector('#next-btn');
const pageinfo = document.querySelector('#page-info');
const wishlistcount = document.querySelector('#wishlist-count');

const loginview = document.querySelector('#login-view');
const catalogview = document.querySelector('#catalog-view');
const loginform = document.querySelector('#login-form');
const logininput = document.querySelector('#login-input');
const passwordinput = document.querySelector('#password-input');
const loginerror = document.querySelector('#login-error');
const loginbutton = document.querySelector('#login-btn');
const userarea = document.querySelector('#user-area');
const username = document.querySelector('#user-name');
const logoutbutton = document.querySelector('#logout-btn');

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



function gettoken() {
  return localStorage.getItem('token');
}

function decodepayload(token) {
  try {
    const payloadpart = token.split('.')[1];
    const base64 = payloadpart.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function showlogin(message) {
  localStorage.removeItem('token');
  productlist.replaceChildren();

  catalogview.hidden = true;
  userarea.hidden = true;
  loginview.hidden = false;

  loginerror.textContent = message || '';
  logininput.focus();
}

function showcatalog(payload) {
  username.textContent = payload.login;

  loginview.hidden = true;
  catalogview.hidden = false;
  userarea.hidden = false;

  loadproducts(1);
}

function startapp() {
  const token = gettoken();
  const payload = token ? decodepayload(token) : null;

  if (payload && payload.login) {
    showcatalog(payload);
  } else {
    showlogin();
  }
}

async function login(event) {
  event.preventDefault();

  loginerror.textContent = '';
  loginbutton.disabled = true;

  try {
    const response = await fetch('/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: logininput.value, password: passwordinput.value }),
    });

    if (response.status === 401) {
      loginerror.textContent = 'Wrong login or password';
      return;
    }

    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}`);
    }

    const result = await response.json();
    localStorage.setItem('token', result.token);
    passwordinput.value = '';
    startapp();
  } catch (error) {
    console.error('Login failed:', error);
    loginerror.textContent = 'Could not log in. Please try again later.';
  } finally {
    loginbutton.disabled = false;
  }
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
    const response = await fetch(`/api/products?page=${page}&limit=${pagesize}`, {
      headers: { Authorization: `Bearer ${gettoken()}` },
    });

    if (response.status === 401) {
      showlogin('Your session has expired. Please log in again.');
      return;
    }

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

loginform.addEventListener('submit', login);

logoutbutton.addEventListener('click', () => {
  showlogin();
});

renderwishlistcount();
startapp();