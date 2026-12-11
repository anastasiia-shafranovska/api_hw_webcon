// Base URL: https://http-api-1.zavhorodnii.org
// Docs:     https://http-api-1.zavhorodnii.org/doc




const api = 'https://http-api-1.zavhorodnii.org';

const productlist = document.querySelector('#products');
const statustext = document.querySelector('#status');
const cardtemplate = document.querySelector('#product-template');


function formatprice(value) {
  return Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}


function createspan(classname, text) {
  const span = document.createElement('span');
  span.className = classname;
  span.textContent = text;
  return span;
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

  return card;
}




function renderproducts(products) {
  productlist.replaceChildren(); 

  for (const product of products) {
    productlist.append(createcard(product));
  }
}

async function loadproducts(page) {
  statustext.textContent = 'Loading products…';
  statustext.classList.remove('error');

  try {
    const response = await fetch(`${api}/api/products?page=${page}`);



    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}`);
    }

    const result = await response.json();
    const products = result.data;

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
}

loadproducts(1);