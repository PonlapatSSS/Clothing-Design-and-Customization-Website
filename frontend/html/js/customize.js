document.addEventListener('DOMContentLoaded', function() {
  const API_URL = 'http://localhost:3100/api';

  const productPic = document.querySelector('.product.pic');
  const colorOptions = document.querySelectorAll('.color-options .color-box');
  const sizeOptions = document.querySelectorAll('.size-options .size');
  const sentRequestBtn = document.querySelector('.sentRequest');
  const resetBtn = document.querySelector('.reset');

  let selectedColor = 'black';
  let selectedSize = 'M';
  let designImageUrl = null;
  const imageUploads = {
    productimg: null
  };

  //Helps users upload images for their custom design.
  function handleImageUpload(type) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = e => {
      const file = e.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = event => {
        const imageData = event.target.result;
        imageUploads[type] = {
          file: file,
          data: imageData
        };
        const imgElement = `<img src="${imageData}" alt="${type} shirt" style="max-width:100%;max-height:100%;object-fit:contain;">`; 

        switch(type) {
          case 'productimg':
            productPic.innerHTML = imgElement;
            designImageUrl = imageData;
            break;
        }
      };
      reader.readAsDataURL(file);
    };
    
    input.click();
  }

  //Let users pick color for their shirt.
  colorOptions.forEach(colorBox => {
    colorBox.addEventListener('click', function() {
      colorOptions.forEach(box => box.classList.remove('selected'));
      
      this.classList.add('selected');
      
      const colorClasses = this.classList;
      if (colorClasses.contains('black')) selectedColor = 'black';
      else if (colorClasses.contains('white')) selectedColor = 'white';
      else if (colorClasses.contains('red')) selectedColor = 'red';
      else if (colorClasses.contains('blue')) selectedColor = 'blue';
      else if (colorClasses.contains('green')) selectedColor = 'green';
      else if (colorClasses.contains('yellow')) selectedColor = 'yellow';
    });
  });

  //Let users pick size for their shirt.
  sizeOptions.forEach(sizeBox => {
    sizeBox.addEventListener('click', function() {
      sizeOptions.forEach(box => box.classList.remove('selected'));
      this.classList.add('selected');
      selectedSize = this.textContent;
    });
  });


  //reset
  resetBtn.addEventListener('click', function() {
    productPic.innerHTML = '+';
    designImageUrl = null;
    
    colorOptions.forEach(box => box.classList.remove('selected'));
    sizeOptions.forEach(box => box.classList.remove('selected'));
    
    document.querySelector('.color-box.black').classList.add('selected');
    document.querySelector('.size.m').classList.add('selected');
    
    selectedColor = 'black';
    selectedSize = 'M';
  });

  //Sends the image to the server for storage.
  async function uploadImage(imageData) {
    if (!imageData) return null;
    
    try {
      const formData = new FormData();
      formData.append('image', imageData.file);
      
      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      
      if (data.success && data.imageUrl) {
        return data.imageUrl;
      } else {
        throw new Error(data.message || 'Failed to upload image');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }
  
  //Sends the customization request when the button is clicked.
  sentRequestBtn.addEventListener('click', async function() {
    if (!designImageUrl) {
      alert('Please upload a design image first!');
      return;
    }

    const customizedURL = await uploadImage(imageUploads.productimg);
    const requestData = {
      designImageUrl: customizedURL,
      color: selectedColor,
      size: selectedSize
    };
    
    try {
      const response = await fetch(`${API_URL}/customized`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert('Your customized t-shirt request has been sent successfully!');
        resetBtn.click();
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error('Error submitting request:', error);
      alert('Failed to submit your request. Please try again later.');
    }
  });

  productPic.addEventListener('click', () =>  handleImageUpload('productimg'));
});
