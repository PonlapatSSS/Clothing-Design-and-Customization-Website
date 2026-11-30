document.addEventListener('DOMContentLoaded', function() {
  const API_URL = 'http://localhost:3100/api';
  const IMG_URL = 'http://localhost:3100';
  const bigbox = document.querySelector('.bigbox');

  //Gets customized product requests from the server.
  async function loadProducts() {
    try {
      const response = await fetch(`${API_URL}/customized`);
      if (!response.ok) {
        throw new Error('Failed to load Customized Requestment');
      }

      const data = await response.json();

      if (data.success && data.customizedP && data.customizedP.length > 0) {
        displayProducts(data.customizedP);
      } else {
        bigbox.innerHTML = '<h2 style="text-align: center; padding: 20px;">No customized requests found</h2>';
      }
    } catch (error) {
      console.error('Error loading products:', error);
      bigbox.innerHTML = `<h2 style="text-align: center; padding: 20px;">Error loading requests: ${error.message}</h2>`;
    }
  }

  //Shows the products on the screen in request boxes.
  function displayProducts(products) {
    bigbox.innerHTML = '';

    products.forEach(product => {
      const requestBox = document.createElement('div');
      requestBox.classList.add('request-box');

      // Create product image placeholder
      const imageElement = document.createElement('img');
      imageElement.classList.add('product-image');
      const imagePath = `${IMG_URL}${product.image}`;
      imageElement.src = imagePath || '/img/placeholder.jpg';
      requestBox.appendChild(imageElement);

      // Create product info container
      const infoContainer = document.createElement('div');
      infoContainer.classList.add('info-container');

      const fromElement = document.createElement('p');
      fromElement.classList.add('from');
      fromElement.textContent = 'From';

      // Show User ID of customer
      const userElement = document.createElement('p');
      userElement.classList.add('user');
      userElement.textContent = `User : id${product.user.toString().padStart(3, '0')}`;
      infoContainer.appendChild(fromElement);
      infoContainer.appendChild(userElement);

      // Add product details
      if (product.size) {
        const sizeElement = document.createElement('p');
        sizeElement.textContent = `Size : ${product.size}`;
        infoContainer.appendChild(sizeElement);
      }
      
      if (product.color) {
        const colorElement = document.createElement('p');
        colorElement.textContent = `Color: ${product.color}`;
        infoContainer.appendChild(colorElement);
      }
      
      // Add price for the second type of card
      if (product.status === 'Pending') {
        const priceElement = document.createElement('p');
        priceElement.textContent = `Price: 590 Baht`;
        infoContainer.appendChild(priceElement);
      }

      // Add status with appropriate color
      const statusElement = document.createElement('p');
      const statusClass = product.status === 'A' ? 'status-approved' : 
                          product.status === 'P' ? 'status-pending' : 'status-reject';
      const statusText = product.status === 'A' ? 'Approved' : 
                         product.status === 'P' ? 'Pending' : 'Reject';
      
      statusElement.classList.add('status', statusClass);
      statusElement.textContent = `Status : ${statusText}`;
      infoContainer.appendChild(statusElement);

      requestBox.appendChild(infoContainer);

      // Add action buttons
      const actionsElement = document.createElement('div');
      actionsElement.classList.add('actions');

      // Always add details button
      const detailsButton = document.createElement('button');
      detailsButton.classList.add('details-btn');
      detailsButton.textContent = 'Details';
      detailsButton.onclick = () => showDetails(product.id);
      actionsElement.appendChild(detailsButton);

      // Only add approve/reject buttons for 'P' items
      if (product.status === 'P') {
        const approveButton = document.createElement('button');
        approveButton.classList.add('approve-btn');
        approveButton.textContent = 'Approve';
        approveButton.onclick = () => updateStatus(product.id, 'A');
        actionsElement.appendChild(approveButton);

        const rejectButton = document.createElement('button');
        rejectButton.classList.add('reject-btn');
        rejectButton.textContent = 'Reject';
        rejectButton.onclick = () => updateStatus(product.id, 'R');
        actionsElement.appendChild(rejectButton);
      }

      requestBox.appendChild(actionsElement);
      bigbox.appendChild(requestBox);
    });
  }

  //Update a product's status to approved or rejected.
  async function updateStatus(productId, status) {
    try {
      const response = await fetch(`${API_URL}/customized/${productId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update status');
      }

      // Reload products after status update
      loadProducts();
    } catch (error) {
      console.error('Error updating status:', error);
      alert(`Error: ${error.message}`);
    }
  }

  // Shows more information about a selected product.
  function showDetails(productId) {
    alert(`Product ID: ${productId} is a customized product by some user`);
  }

  // load product
  loadProducts();
});