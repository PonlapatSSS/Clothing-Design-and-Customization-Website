const API_URL = 'http://localhost:3100/api';
const IMG_URL = 'http://localhost:3100';
const addButton = document.querySelector('.add');
const deleteButton = document.querySelector('.delete');
const searchInput = document.querySelector('.search-management');
const searchButton = document.querySelector('.search-button-management');
const productContainer = document.createElement('div');
productContainer.className = 'product-container';

document.querySelector('.bigbox').appendChild(productContainer);

const style = document.createElement('style');
style.textContent = `
  .product-container {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 2vh;
    padding: 2vh;
    max-width: 100%;
    max-height: calc(100% - 15vh);
    overflow-y: auto;
  }
  
  .product-item {
    border: 0.3vh solid #C4C4C4;
    background-color: #FFF7D6;
    border-radius: 0.8vh;
    padding: 1.5vh;
    display: flex;
    flex-direction: column;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
    position: relative;
  }
  
  .product-item:hover {
    transform: translateY(-0.5vh);
    box-shadow: 0 0.5vh 1.5vh rgba(0,0,0,0.1);
  }
  
  .product-item.selected {
    border: 2px solid #3498db;
    background-color: #ebf5fb;
  }
  
  .product-image {
    width: 100%;
    height: 15vh;
    object-fit: cover;
    border-radius: 0.5vh;
    margin-bottom: 1vh;
  }
  
  .product-name {
    font-weight: bold;
    margin-bottom: 0.5vh;
  }
  
  .product-price {
    color: #e74c3c;
    font-weight: bold;
  }
  
  .product-collection {
    font-size: 0.8em;
    color: #7f8c8d;
  }
  
  .product-rating {
    display: flex;
    margin-top: 0.5vh;
  }
  
  .product-rating .star {
    color: #f1c40f;
    margin-right: 0.2vh;
  }
  
  .product-checkbox {
    position: absolute;
    width: 3vh;
    height: 3vh;
    cursor: pointer;
    z-index: 1;
  }
`;

document.head.appendChild(style);

//Gets products from the database, with optional search filtering.
async function loadProducts(searchQuery = '') {
  try {
    let url = `${API_URL}/products`;
    if (searchQuery) {
      url += `?startsWith=${encodeURIComponent(searchQuery)}`;
    }
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error! Status: ${response.status}`);
    }
    
    const data = await response.json();
    if (data.success) {
      displayProducts(data.products);
    } else {
      console.error('Failed to fetch products:', data.message);
    }
  } catch (error) {
    console.error('Error loading products:', error);
  }
}

//Shows the products in a grid layout.
function displayProducts(products) {
  productContainer.innerHTML = '';
  
  if (products.length === 0) {
    const noProductsMessage = document.createElement('div');
    noProductsMessage.textContent = 'No products found';
    noProductsMessage.style.gridColumn = '1 / -1';
    noProductsMessage.style.textAlign = 'center';
    noProductsMessage.style.padding = '20px';
    productContainer.appendChild(noProductsMessage);
    return;
  }
  
  products.forEach(product => {
    const productItem = document.createElement('div');
    productItem.className = 'product-item';
    productItem.dataset.id = product.id;
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'product-checkbox';
    checkbox.addEventListener('change', updateDeleteButtonState);
    
    const productImage = document.createElement('img');
    productImage.className = 'product-image';
    let imagePath = `${IMG_URL}${product.image}`
    productImage.src = imagePath || '/img/placeholder.jpg';
    productImage.alt = product.name;
    
    
    const productName = document.createElement('div');
    productName.className = 'product-name';
    productName.textContent = product.name;
    
    const productPrice = document.createElement('div');
    productPrice.className = 'product-price';
    productPrice.textContent = `${product.price} THB`;
    
    const productCollection = document.createElement('div');
    productCollection.className = 'product-collection';
    productCollection.textContent = product.collection_name;

    const productRating = document.createElement('div');
    productRating.className = 'product-rating';
    
    for (let i = 0; i < 5; i++) {
      const star = document.createElement('span');
      star.className = 'star';
      star.innerHTML = i < product.rating ? '★' : '☆';
      productRating.appendChild(star);
    }

    productItem.appendChild(checkbox);
    productItem.appendChild(productImage);
    productItem.appendChild(productName);
    productItem.appendChild(productPrice);
    productItem.appendChild(productCollection);
    productItem.appendChild(productRating);
    
    productContainer.appendChild(productItem);
  });
}

//Enables/disables the delete button based on selections.
function updateDeleteButtonState() {
  const selectedProducts = document.querySelectorAll('.product-checkbox:checked');
  deleteButton.disabled = selectedProducts.length === 0;
}

//Removes selected products from the database.
async function deleteSelectedProducts() {
  const selectedProducts = document.querySelectorAll('.product-checkbox:checked');
  const productIds = Array.from(selectedProducts).map(checkbox => 
    checkbox.closest('.product-item').dataset.id
  );
  
  if (productIds.length === 0) {
    return;
  }
  
  if (!confirm(`Are you sure you want to delete ${productIds.length} product(s)?`)) {
    return;
  }
  
  try {
    for (const productId of productIds) {
      const response = await fetch(`${API_URL}/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to delete product ${productId}`);
      }
    }
    loadProducts(searchInput.value);
    alert('Selected products have been deleted successfully');
  } catch (error) {
    console.error('Error deleting products:', error);
    alert(`Error deleting products: ${error.message}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  updateDeleteButtonState();
});

addButton.addEventListener('click', () => {
  window.location.href = 'adding';
});

deleteButton.addEventListener('click', deleteSelectedProducts);

searchButton.addEventListener('click', () => {
  loadProducts(searchInput.value);
});

searchInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    loadProducts(searchInput.value);
  }
});