document.addEventListener('DOMContentLoaded', function() {
  const API_URL = 'http://localhost:3100/api';
  const IMG_URL = 'http://localhost:3100';
  
  const productNameElement = document.querySelector('.product.info h2');
  const collectionNameElement = document.querySelector('.product.info .collection');
  const descriptionElement = document.querySelector('.product.info .description');
  const priceElement = document.querySelector('.product.info .price');
  const ratingStars = document.querySelectorAll('.product.info .rating .fa-star');
  const productImage = document.querySelector('.product.pic');
  
  const colorOptions = document.querySelectorAll('.color-options .color-box');
  const sizeOptions = document.querySelectorAll('.size-options .size');
  const addToCartButton = document.querySelector('.add-to-cart');

  const blackView = document.querySelector('.box.left');
  const whiteView = document.querySelector('.box.right');
  const redView = document.querySelector('.box.overall');
  
  const productId = sessionStorage.getItem('selectedProductId');
  
  if (!productId) {
    displayError('No product selected. Please return to search page.');
    return;
  }
  
  loadProductDetails(productId);
  
  //Gets detailed information about a specific product.
  async function loadProductDetails(productId) {
    try {
      const response = await fetch(`${API_URL}/productsview?id=${productId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch product details');
      }
      
      const data = await response.json();
      
      if (data.success && data.product) {
        displayProductDetails(data.product);
      } else {
        throw new Error('Product not found');
      }
    } catch (error) {
      console.error('Error loading product details:', error);
      displayError('Failed to load product details. Please try again later.');
    }
  }
  
  //Shows all the product information on the product page.
  function displayProductDetails(product) {
    productNameElement.textContent = product.name;
    collectionNameElement.textContent = product.collection_name;
    descriptionElement.textContent = product.description || 'It Good, Just Buy';
    priceElement.textContent = `${parseFloat(product.price).toFixed(2)} THB`;

    const rating = product.rating || 0;
    ratingStars.forEach((star, index) => {
      if (index < rating) {
        star.classList.add('checked');
      } else {
        star.classList.remove('checked');
      }
    });
    
    let bimagePath = product.blackshirt;
    if (!bimagePath.startsWith('http')) {
      bimagePath = `${IMG_URL}${bimagePath}`;
    }
    
    let wimagePath = product.whiteshirt;
    if (!wimagePath.startsWith('http')) {
      wimagePath = `${IMG_URL}${wimagePath}`;
    }

    let rimagePath = product.redshirt;
    if (!rimagePath.startsWith('http')) {
      rimagePath = `${IMG_URL}${rimagePath}`;
    }

    productImage.style.backgroundImage = `url(${bimagePath})`;
    productImage.style.backgroundSize = 'contain';
    productImage.style.backgroundPosition = 'center';
    productImage.style.backgroundRepeat = 'no-repeat';
    
    if (product.blackshirt) {
      blackView.style.backgroundImage = `url(${bimagePath})`;
      blackView.style.backgroundSize = 'cover';
    }
    
    if (product.whiteshirt) {
      whiteView.style.backgroundImage = `url(${wimagePath})`;
      whiteView.style.backgroundSize = 'cover';
    }
    
    if (product.redshirt) {
      redView.style.backgroundImage = `url(${rimagePath})`;
      redView.style.backgroundSize = 'cover';
    }
  }
  
  //select color
  colorOptions.forEach(colorBox => {
    colorBox.addEventListener('click', function() {
      colorOptions.forEach(b => b.classList.remove('selected'));
      colorOptions.forEach(b => b.classList.remove('active'));
      this.classList.add('selected');
      this.classList.add('active');
      const selectedColor = this.classList.contains('black') ? 'Black' : 
                           this.classList.contains('white') ? 'White' : 'Red';
      
      console.log(`Selected color: ${selectedColor}`);
    });
  });


  blackView.addEventListener('click', function() {
    const product = document.querySelector('.product.pic');
    const bimagePath = blackView.style.backgroundImage.match(/url\("(.+)"\)/)[1];
    product.style.backgroundImage = `url(${bimagePath})`;
  });

  whiteView.addEventListener('click', function() {
    const product = document.querySelector('.product.pic');
    const wimagePath = whiteView.style.backgroundImage.match(/url\("(.+)"\)/)[1];
    product.style.backgroundImage = `url(${wimagePath})`;
  });

  redView.addEventListener('click', function() {
    const product = document.querySelector('.product.pic');
    const rimagePath = redView.style.backgroundImage.match(/url\("(.+)"\)/)[1];
    product.style.backgroundImage = `url(${rimagePath})`;
  });

  function displayError(message) {
    const mainContainer = document.querySelector('.main-container');
    mainContainer.innerHTML = `<div class="error-message">${message}</div>`;
  }

  //select size
  sizeOptions.forEach(sizeBox => {
    sizeBox.addEventListener('click', function() {
      sizeOptions.forEach(b => b.classList.remove('selected'));
      sizeOptions.forEach(b => b.classList.remove('active'));
      this.classList.add('selected');
      this.classList.add('active');
      const selectedSize = this.textContent;
      console.log(`Selected size: ${selectedSize}`);
    });
  });
  
  //add to cart
  addToCartButton.addEventListener('click', function() {
    const selectedColor = document.querySelector('.color-options .color-box.active');
    const selectedSize = document.querySelector('.size-options .size.active');
    
    if (!selectedColor) {
      alert('Please select a color');
      return;
    }
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    
    const color = selectedColor.classList.contains('black') ? 'Black' : 
                  selectedColor.classList.contains('white') ? 'White' : 'Red';
    
    const size = selectedSize.textContent;
    
    console.log(`Adding to cart: ${productNameElement.textContent}, Color: ${color}, Size: ${size}`);
    alert(`Product added to cart: ${productNameElement.textContent}, Color: ${color}, Size: ${size}`);
    
  });
  
  function displayError(message) {
    const mainContainer = document.querySelector('.main-container');
          displayError('Failed to load product details. Please try again later.');
  }
});