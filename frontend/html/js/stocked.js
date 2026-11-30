document.addEventListener('DOMContentLoaded', function() {
  const API_URL = 'http://localhost:3100/api';
  const IMG_URL = 'http://localhost:3100';

  const bigbox = document.querySelector('.bigbox');
  
  //load product from database, use GET method
  async function loadProducts() {
    try {
      const response = await fetch(`${API_URL}/products`);
      if (!response.ok) {
        throw new Error('Failed to load products');
      }
      
      const data = await response.json();
      
      if (data.success && data.products && data.products.length > 0) {
        displayProducts(data.products);
      } else {
        bigbox.innerHTML = '<h2>No products found</h2>';
      }
    } catch (error) {
      console.error('Error loading products:', error);
      bigbox.innerHTML = `<h2>Error loading products: ${error.message}</h2>`;
    }
  }
 
  //add a box to haddle the product
  function displayProducts(products) {

    bigbox.innerHTML = '';

    const productContainer = document.createElement('div');
    productContainer.className = 'product-container';
    productContainer.style.display = 'grid';
    productContainer.style.gridTemplateColumns = 'repeat(auto-fill, minmax(200px, 1fr))';
    productContainer.style.gap = '20px';
    productContainer.style.padding = '20px';
    productContainer.style.width = '100%';
    productContainer.style.height = '100%';
    productContainer.style.overflowY = 'auto';
    
    products.forEach(product => {
      const productCard = createProductCard(product);
      productContainer.appendChild(productCard);
    });
    
    bigbox.appendChild(productContainer);
  }
  
  //Create a product card
  function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.style.backgroundColor = '#ffffff';
    card.style.borderRadius = '12px';
    card.style.padding = '18px';
    card.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.cursor = 'pointer';
    card.style.transition = 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)';
    card.style.height = '100%';
    
    const imageContainer = document.createElement('div');
    imageContainer.style.height = '160px';
    imageContainer.style.display = 'flex';
    imageContainer.style.justifyContent = 'center';
    imageContainer.style.alignItems = 'center';
    imageContainer.style.overflow = 'hidden';
    imageContainer.style.marginBottom = '15px';
    imageContainer.style.borderRadius = '8px';
    imageContainer.style.backgroundColor = '#f9f9f9';
    
    const image = document.createElement('img');
    const imagePath = `${IMG_URL}${product.image}`;
    image.src = imagePath || '/img/placeholder.jpg';
    image.alt = product.name;
    image.style.maxWidth = '100%';
    image.style.maxHeight = '100%';
    image.style.objectFit = 'contain';
    image.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';

    image.onerror = () => {
      image.src = '/img/placeholder.jpg';
      image.style.opacity = '1';
    };
    
    imageContainer.appendChild(image);
    
    const name = document.createElement('h3');
    name.textContent = product.name;
    name.style.margin = '5px 0';
    name.style.fontSize = '17px';
    name.style.fontWeight = '600';
    name.style.lineHeight = '1.3';
    name.style.transition = 'color 0.2s ease';
    name.style.overflow = 'hidden';
    name.style.textOverflow = 'ellipsis';
    name.style.display = '-webkit-box';
    name.style.webkitLineClamp = '2';
    name.style.webkitBoxOrient = 'vertical';
    
    const collection = document.createElement('p');
    collection.textContent = `Collection: ${product.collection_name}`;
    collection.style.margin = '5px 0 8px';
    collection.style.fontSize = '14px';
    collection.style.color = '#777';
    collection.style.fontWeight = '400';
    
    const price = document.createElement('p');
    price.textContent = `${product.price.toLocaleString()} THB`;
    price.style.margin = '5px 0 10px';
    price.style.fontWeight = '700';
    price.style.fontSize = '18px';
    price.style.color = '#333';
    
    const rating = document.createElement('div');
    rating.style.display = 'flex';
    rating.style.alignItems = 'center';
    rating.style.margin = '5px 0 12px';
    
    for (let i = 0; i < 5; i++) {
      const star = document.createElement('i');
      if (i < Math.floor(product.rating)) {
        star.className = 'fa fa-star';
        star.style.color = '#FFD700';
      } else {
        star.className = 'fa fa-star-o';
        star.style.color = '#ccc';
      }
      star.style.fontSize = '16px';
      star.style.marginRight = '3px';
      rating.appendChild(star);
    }
    
    if (product.ratingCount) {
      const ratingCount = document.createElement('span');
      ratingCount.textContent = `(${product.ratingCount})`;
      ratingCount.style.marginLeft = '5px';
      ratingCount.style.fontSize = '13px';
      ratingCount.style.color = '#888';
      rating.appendChild(ratingCount);
    }
    
    const viewButton = document.createElement('button');
    viewButton.textContent = 'View Details';
    viewButton.style.marginTop = 'auto';
    viewButton.style.padding = '12px';
    viewButton.style.backgroundColor = '#FCCA9E';
    viewButton.style.border = 'none';
    viewButton.style.borderRadius = '8px';
    viewButton.style.cursor = 'pointer';
    viewButton.style.fontWeight = '600';
    viewButton.style.fontSize = '15px';
    viewButton.style.color = '#333';
    viewButton.style.transition = 'all 0.3s ease';
    viewButton.style.boxShadow = '0 2px 5px rgba(0,0,0,0.1)';
    viewButton.style.outline = 'none';
    
    // Assemble the card
    card.appendChild(imageContainer);
    card.appendChild(name);
    card.appendChild(collection);
    card.appendChild(price);
    card.appendChild(rating);
    card.appendChild(viewButton);
    
    card.addEventListener('mouseenter', () => {
      card.style.boxShadow = '0 10px 25px rgba(0,0,0,0.12)';
      card.style.transform = 'translateY(-6px)';
      name.style.color = '#FF9A3C';
      image.style.transform = 'scale(1.08)';
      viewButton.style.boxShadow = '0 4px 10px rgba(255, 154, 60, 0.3)';
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
      card.style.transform = 'translateY(0)';
      name.style.color = 'initial';
      image.style.transform = 'scale(1)';
      viewButton.style.boxShadow = '0 2px 5px rgba(0,0,0,0.1)';
    });
    
    viewButton.addEventListener('click', (event) => {
      event.stopPropagation();
      navigateToProductDetail(product.id);
    });
    
    card.addEventListener('click', () => {
      navigateToProductDetail(product.id);
    });
    
    return card;
  }

  // go to product page with specific productID
  function navigateToProductDetail(productId) {    
    sessionStorage.setItem('selectedProductId', productId);
    window.location.href = '/stockedProduct';
  }

  //load product
  loadProducts();

});