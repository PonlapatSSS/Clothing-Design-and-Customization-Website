document.addEventListener('DOMContentLoaded', function() {
  const enterBtn = document.getElementById('enter-btn');
  const backBtn = document.getElementById('back-btn');
  const usernameOrEmailInput = document.querySelector('.username');
  const passwordInput = document.querySelector('.password');

  backBtn.addEventListener('click', function() {
    sessionStorage.setItem('showLoginNav', 'true');
    localStorage.setItem('isLoggedIn', 'false');
    window.location.href = '/home';
  });

  enterBtn.addEventListener('click', async function() {
    loginUser();
  });

  passwordInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      loginUser();
    }
  });

  //Checks username/email and password, then logs in the user if correct.
  async function loginUser() {
    const usernameOrEmail = usernameOrEmailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!usernameOrEmail || !password) {
      alert('Please enter both username/email and password.');
      return;
    }

    try {
      const response = await fetch('http://localhost:3100/api/user/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ usernameOrEmail, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userType', 'user');
        sessionStorage.setItem('userLoggedIn', 'true');
        sessionStorage.setItem('username', data.username);
        sessionStorage.setItem('userId', data.userId);
        sessionStorage.setItem('userEmail', data.email);
        
        console.log(`User logged in with ID: ${data.userId}`);
        
        window.location.href = '/home';
      } else {
        alert(data.message || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed. Please try again later.');
    }
  }
});