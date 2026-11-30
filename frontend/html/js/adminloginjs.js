document.addEventListener('DOMContentLoaded', function() {
  const enterBtn = document.getElementById('enter-btn');
  const backBtn = document.getElementById('back-btn');
  const usernameInput = document.querySelector('.username');
  const passwordInput = document.querySelector('.password');

  backBtn.addEventListener('click', function() {
    sessionStorage.setItem('showLoginNav', 'true');
    localStorage.setItem('isLoggedIn', 'false');
    window.location.href = '/home';
  });

  enterBtn.addEventListener('click', async function() {
    loginAdmin();
  });

  passwordInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      loginAdmin();
    }
  });

  //Checks admin username and password, then logs them in if correct.
  async function loginAdmin() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (!username || !password) {
      alert('Please enter both username and password.');
      return;
    }

    try {
      const response = await fetch('http://localhost:3100/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('adminLoggedIn', 'true');
        sessionStorage.setItem('adminUsername', data.username);
        document.cookie = "userRole=admin; path=/";
        window.location.href = '/management';
      } else {
        alert(data.message || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed. Please try again later.');
    }
  }
});