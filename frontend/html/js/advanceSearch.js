document.addEventListener('DOMContentLoaded', function() {
  const API_URL = 'http://localhost:3100/api';
  const IMG_URL = 'http://localhost:3100';

  const typeSelect = document.getElementById('type');
  const ratingStars = document.querySelectorAll('.subbox.rating .fa-star');
  const nameSearchInput = document.getElementById('nameSearch');
  const searchNameBtn = document.getElementById('searchNameBtn');
  const resultsContainer = document.querySelector('.sub-nav.sub2');
  
  let currentFilters = {
    collection: '',
    rating: 0,
    searchQuery: ''
  };

  initPage();

  //Sets up the page when loads.
  async function initPage() {
    await loadCollections();
    setupEventListeners();
    loadProducts();
  }

  //Gets product collections from the database.
  async function loadCollections() {
    try {
      const response = await fetch(`${API_URL}/collections`);
      if (!response.ok) {
        throw new Error('Failed to load collections');
      }
      
      const data = await response.json();
      if (data.success) {
        populateCollectionDropdown(data.collections);
      }
    } catch (error) {
      console.error('Error loading collections:', error);
    }
  }

  function populateCollectionDropdown(collections) {
    typeSelect.innerHTML = '';
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'All Collection';
    typeSelect.appendChild(defaultOption);

    collections.forEach(collection => {
      const option = document.createElement('option');
      option.value = typeof collection === 'object' ? collection.id : collection;
      option.textContent = typeof collection === 'object' ? collection.name : collection;
      typeSelect.appendChild(option);
    });
  }

  //Sets up actions for buttons and filters.
  function setupEventListeners() {

    typeSelect.addEventListener('change', function() {
      currentFilters.collection = this.value;
      if (currentFilters.collection === ''){
        console.log(`Select all collection`);      
      }
      else{
        console.log(`Select ${currentFilters.collection} collection`);
      }
      loadProducts();
    });

    ratingStars.forEach((star, index) => {
      star.addEventListener('click', function() {
        ratingStars.forEach((s, i) => {
          if (i <= index) {
            s.classList.add('checked');
          } else {
            s.classList.remove('checked');
          }
        });
        currentFilters.rating = index + 1;
        console.log(`Select ${currentFilters.rating} star rating`);
        loadProducts();
      });
    });

    // Add event listener for name search button
    searchNameBtn.addEventListener('click', function() {
      performSearch();
    });

    // Add event listener for Enter key on name search input
    nameSearchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        performSearch();
      }
    });
  }

  function performSearch() {
    currentFilters.searchQuery = nameSearchInput.value.trim();
    console.log(`Searching for: ${currentFilters.searchQuery}`);
    loadProducts();
  }

  //Gets products that match the selected filters.
  async function loadProducts() {
    try {
      let queryParams = new URLSearchParams();

      if (currentFilters.collection) {
        queryParams.append('collection', currentFilters.collection);
      }   
      if (currentFilters.rating > 0) {
        queryParams.append('minRating', currentFilters.rating);
      }
      if (currentFilters.searchQuery) {
        queryParams.append('search', currentFilters.searchQuery);
      }

      let url = `${API_URL}/products`;
      if (queryParams.toString()) {
        url += `?${queryParams.toString()}`;
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to load products');
      }
      
      const data = await response.json();
      
      if (data.success) {
        displayProducts(data.products);
      } else {
        displayError(data.message || 'Failed to load products');
      }
    } catch (error) {
      console.error('Error loading products:', error);
      displayError('No Connection To The Server.');
    }
  }

  //Shows the filtered products on the screen.
  function displayProducts(products) {
    resultsContainer.innerHTML = '';
    
    if (products.length === 0) {
      resultsContainer.innerHTML = '<div class="no-results">No Product Found!</div>';
      return;
    }

    const productGrid = document.createElement('div');
    productGrid.className = 'product-grid';
    
    products.forEach(product => {
      const productCard = createProductCard(product);
      productGrid.appendChild(productCard);
    });
    
    resultsContainer.appendChild(productGrid);
  }

  //Makes a visual card for each product.
  function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const imageContainer = document.createElement('div');
    imageContainer.className = 'product-image';
    
    const image = document.createElement('img');
    let imagepath = product.image;
    imagepath = `${IMG_URL}${imagepath}`
    image.src = `${imagepath}`;
    image.alt = product.name;

    image.onerror = function() {
      console.error(`Failed to load image: ${this.src}`);
      this.src = `/img/placeholder.jpg`;
    };
    imageContainer.appendChild(image);
  
    const info = document.createElement('div');
    info.className = 'product-info';
    
    const name = document.createElement('h3');
    name.textContent = product.name;
    
    const price = document.createElement('p');
    price.className = 'price';
    price.textContent = `${parseFloat(product.price).toFixed(2)} THB`;
    
    const rating = document.createElement('div');
    rating.className = 'product-rating';
  
    for (let i = 1; i <= 5; i++) {
      const star = document.createElement('i');
      star.className = i <= product.rating ? 'fa fa-star checked' : 'fa fa-star';
      rating.appendChild(star);
    }
    
    const viewDetailsBtn = document.createElement('button');
    viewDetailsBtn.className = 'add-to-cart-btn';
    viewDetailsBtn.textContent = 'View Details';
    viewDetailsBtn.addEventListener('click', () => {
      viewProductDetails(product.id);
    });
    
    info.appendChild(name);
    info.appendChild(price);
    info.appendChild(rating);
    info.appendChild(viewDetailsBtn);
    
    card.appendChild(imageContainer);
    card.appendChild(info);
    
    return card;
  }

  function viewProductDetails(productId) {
    sessionStorage.setItem('selectedProductId', productId);
    window.location.href = '/stockedProduct';
  }
  
  function displayError(message) {
    resultsContainer.innerHTML = `<div class="error-message">${message}</div>`;
  }
});