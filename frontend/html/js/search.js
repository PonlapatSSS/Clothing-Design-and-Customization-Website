document.addEventListener('DOMContentLoaded', function() {
  const searchButtons = document.querySelectorAll('.search-button');
  searchButtons.forEach(button => {
    button.addEventListener('click', function() {
      alert('I am sorry but this is not working, use advance search instance');
    });
  });
  
  const searchInputs = document.querySelectorAll('.search-input');
  searchInputs.forEach(input => {
    input.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        alert('I am sorry but this is not working, use advance search instance');
      }
    });
  });
});