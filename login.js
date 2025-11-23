document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const toastEl = document.getElementById('toast-notification');
    
    // Get the *actual* registered user from localStorage (or the demo user)
    const registeredUser = JSON.parse(localStorage.getItem('clothifyUser'));
    
    // Pre-fill the form if the demo user exists (for convenience)
    if (registeredUser && registeredUser.email === 'demo@clothify.com') {
         document.getElementById('email').value = 'demo@clothify.com';
         document.getElementById('password').value = 'demopass';
    }
    
    // Update cart count on load
    updateCartCount();

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value; 
        
        // --- ADMIN LOGIN CHECK ---
        let userToSave = null;
        let loginSuccessful = false;

        if (registeredUser && email === registeredUser.email) {
            // Case 1: Standard User Login (The user is already known)
            userToSave = registeredUser;
            loginSuccessful = true;
        } else if (email === 'admin@clothify.com' && password === 'admin') {
            // Case 2: Hardcoded Admin Login (Requires specific email/pass)
            userToSave = { name: 'Admin', email: 'admin@clothify.com', isAdmin: true };
            localStorage.setItem('clothifyUser', JSON.stringify(userToSave));
            loginSuccessful = true;
        } else {
             // Case 3: Failed Login
             showToast('ERROR: INVALID EMAIL OR PASSWORD.', 'error');
             return;
        }
        
        if (loginSuccessful) {
            showToast('LOGIN SUCCESSFUL! REDIRECTING...', 'success');
            
            setTimeout(() => {
                // If the user is the admin, send them to the admin panel after a slight delay
                if (userToSave.isAdmin) {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'index.html';
                }
            }, 2000);
        }
    });

    function showToast(message, type = 'default') {
        const toastEl = document.getElementById('toast-notification');
        toastEl.textContent = message;
        
        toastEl.classList.remove('success', 'error');
        if (type === 'success') toastEl.classList.add('success');
        if (type === 'error') toastEl.classList.add('error');

        toastEl.classList.add('show');
        setTimeout(() => toastEl.classList.remove('show'), 3000);
    }
    
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('clothifyCart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCountEl = document.getElementById('cart-count');
        if (cartCountEl) cartCountEl.textContent = totalItems;
    }
});