/* ==============================
   GLOBAL MAIN SCRIPT (main.js)
   - Handles global UI effects
   - Handles dynamic navbar
   - Handles scroll animations
============================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Floating Navbar Shadow ---
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 10) {
                navbar.classList.add('navbar-scrolled');
            } else {
                navbar.classList.remove('navbar-scrolled');
            }
        });
    }

    // --- 2. Dynamic Login/Logout Navbar ---
    updateNavbar();
    
    // --- 3. Animated Hero Text Logic (Initial call) ---
    animateHeroText();
    
    // --- 4. Initialize Scroll Animation ---
    setupScrollAnimation();
});

// --- DYNAMIC NAVBAR FUNCTION ---
function updateNavbar() {
    const user = JSON.parse(localStorage.getItem('clothifyUser'));
    const navMenu = document.querySelector('.navbar-nav');
    
    if (!navMenu) return;

    let navLinks = '';
    
    // --- BASE LINKS ---
    navLinks += `<a href="index.html">HOME</a>`;
    
    // --- ADMIN LINK CHECK ---
    if (user && user.isAdmin) {
        navLinks += `<a href="admin.html">ADMIN PANEL</a>`;
    }

    navLinks += `<a href="orders.html">ORDERS</a>`;
    navLinks += `<a href="cart.html" class="nav-cart-link">CART (<span id="cart-count">0</span>)</a>`;

    // --- AUTH LINKS ---
    if (user) {
        const userName = user.name ? user.name.split(' ')[0] : 'USER';
        navLinks += `<a href="#" class="nav-auth-start">HI, ${userName}</a>`;
        navLinks += `<a href="#" id="logout-btn">LOGOUT</a>`;

    } else {
        navLinks += `<a href="login.html" class="nav-auth-start">LOGIN</a>`;
        navLinks += `<a href="register.html">REGISTER</a>`;
    }

    navMenu.innerHTML = navLinks;

    // Add event listener for the logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('clothifyUser');
            localStorage.removeItem('clothifyShipping');
            localStorage.removeItem('clothifyPayment');
            
            window.location.href = 'login.html';
        });
    }
}

// --- ANIMATED HERO TEXT LOGIC ---
function animateHeroText() {
    const textElement = document.getElementById('animated-text');
    if (!textElement) return;

    const messages = [
        "DISCOVER YOUR STYLE",
        "TIMELESS PIECES",
        "CURATED QUALITY"
    ];

    let messageIndex = 0;

    const updateText = () => {
        textElement.textContent = messages[messageIndex];
        
        textElement.style.animation = 'none';
        void textElement.offsetWidth;
        textElement.style.animation = null;
        textElement.style.animation = 'text-swap 4s infinite';

        messageIndex = (messageIndex + 1) % messages.length;
    };
    
    setInterval(updateText, 4000); 
    updateText();
}

// --- SCROLL ANIMATION LOGIC ---
function setupScrollAnimation() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1 // Trigger when 10% of the item is visible
    };

    // Select all elements marked for animation
    const elementsToAnimate = document.querySelectorAll('.scroll-animate:not(.is-visible)');
    
    if (elementsToAnimate.length === 0) return;

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    elementsToAnimate.forEach(el => {
        observer.observe(el);
    });
}