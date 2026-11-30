const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginPopup = document.querySelector('.whole-screen');
const closeBtns = document.querySelectorAll('.close-btn');
const adminButton = document.querySelector('.admin-button');
const userButton = document.querySelector('.user-button');

const loginNavContainer = document.querySelectorAll('.container')[0];
const logoutNavContainer = document.querySelectorAll('.container')[1];


//Shows the login navigation options.
function showLoginNav() {
    loginNavContainer.style.display = 'flex';
    logoutNavContainer.style.display = 'none';
}

//Shows the logout navigation options.
function showLogoutNav() {
    loginNavContainer.style.display = 'none';
    logoutNavContainer.style.display = 'flex';
}

document.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem('showLoginNav') === 'true') {
        showLoginNav();
        sessionStorage.removeItem('showLoginNav');
        localStorage.setItem('isLoggedIn', 'false');
        return;
    }
    
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';    
    if (isLoggedIn) {
        showLogoutNav();
    } else {
        showLoginNav();
    }
});

loginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    loginPopup.style.display = 'flex';
});

logoutBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    
    if (confirm('Are you sure you want to log out?')) {
      try {
        const response = await fetch('http://localhost:3100/api/user/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        localStorage.setItem('isLoggedIn', 'false');
        document.cookie = "userRole=none; path=/";
        sessionStorage.removeItem('adminLoggedIn'); 
        localStorage.removeItem('userType');

        showLoginNav();
        
        window.location.href = '/home';
      } catch (error) {
        console.error('Logout error:', error);
        localStorage.setItem('isLoggedIn', 'false');
        document.cookie = "userRole=none; path=/";
        sessionStorage.removeItem('adminLoggedIn');
        localStorage.removeItem('userType');
        showLoginNav();
        window.location.href = '/home';
      }
    }
  });

closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        loginPopup.style.display = 'none';
    });
});

window.addEventListener('click', (event) => {
    if (event.target === loginPopup) {
        loginPopup.style.display = 'none';
    }
});

adminButton.addEventListener('click', () => {
    console.log('Administrator login selected');
    localStorage.setItem('userType', 'admin');
    loginPopup.style.display = 'none';
    window.location.href = 'adminlogin';
});

userButton.addEventListener('click', () => {
    console.log('Customer login selected');
    localStorage.setItem('userType', 'customer');
    loginPopup.style.display = 'none';
    window.location.href = 'userlogin';
});