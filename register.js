document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('register-form');
    const toastEl = document.getElementById('toast-notification');

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('full-name').value;
        const email = document.getElementById('email').value;

        const newUser = {
            name: name,
            email: email
        };
        
        localStorage.setItem('clothifyUser', JSON.stringify(newUser));
        
        showToast('Registration successful! Please log in.', 'success'); // UPDATED
        
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    });

    /**
     * Shows a toast notification message
     * @param {string} message - The message to display
     * @param {string} type - 'success', 'error', or 'default'
     */
    function showToast(message, type = 'default') {
        toastEl.textContent = message;
        
        toastEl.classList.remove('success', 'error');
        if (type === 'success') toastEl.classList.add('success');
        if (type === 'error') toastEl.classList.add('error');
        
        toastEl.classList.add('show');
        setTimeout(() => toastEl.classList.remove('show'), 3000);
    }
});