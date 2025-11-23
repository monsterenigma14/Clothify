/* ==============================
   CART PAGE LOGIC (cart.js)
============================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ==============================
       CONSTANTS & STATE
    ============================== */
    const SHIPPING_COST = 10.00;
    const TAX_RATE = 0.15; // 15% tax as per requirements

    // Load cart from localStorage
    let cart = JSON.parse(localStorage.getItem('clothifyCart')) || [];

    // DOM Elements
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartEmptyMsg = document.getElementById('cart-empty-msg');
    const orderSummaryBox = document.getElementById('order-summary-box');
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryShipping = document.getElementById('summary-shipping');
    const summaryTax = document.getElementById('summary-tax');
    const summaryTotal = document.getElementById('summary-total');
    const cartCountEl = document.getElementById('cart-count');
    const toastEl = document.getElementById('toast-notification');

    /* ==============================
       CORE FUNCTIONS
    ============================== */

    /**
     * Renders all items from the cart into the DOM
     */
    function renderCart() {
        // Clear existing items
        cartItemsContainer.innerHTML = ''; 

        // Always add the empty message div back in
        cartItemsContainer.appendChild(cartEmptyMsg);

        if (cart.length === 0) {
            // Show empty cart message and hide summary
            cartEmptyMsg.style.display = 'block';
            orderSummaryBox.style.display = 'none';
        } else {
            // Hide empty cart message and show summary
            cartEmptyMsg.style.display = 'none';
            orderSummaryBox.style.display = 'block';

            cart.forEach(item => {
                // Find the full product details from the 'products' array
                const product = products.find(p => p.id === item.id);
                if (!product) return; // Skip if product not found

                const itemTotalPrice = product.price * item.quantity;

                const cartItemEl = document.createElement('div');
                cartItemEl.className = 'cart-item';
                // --- USES IMAGE TAG ---
                cartItemEl.innerHTML = `
                    <img src="${product.imageUrl}" alt="${product.name}">
                    <div class="cart-item-details">
                        <h3>${product.name}</h3>
                        <p>$${product.price.toFixed(2)}</p>
                    </div>
                    <div class="cart-item-quantity">
                        <input type="number" value="${item.quantity}" min="1" class="quantity-input" data-id="${product.id}">
                    </div>
                    <div class="cart-item-price">$${itemTotalPrice.toFixed(2)}</div>
                    <div class="cart-item-remove" data-id="${product.id}">&times;</div>
                `;
                // --- END RESTORATION ---
                cartItemsContainer.appendChild(cartItemEl);
            });
        }
        
        updateCartSummary();
        updateCartCount();
    }

    /**
     * Updates the Order Summary box
     */
    function updateCartSummary() {
        // Calculate Subtotal
        const subtotal = cart.reduce((sum, item) => {
            const product = products.find(p => p.id === item.id);
            return sum + (product ? product.price * item.quantity : 0);
        }, 0);

        // Calculate Tax
        const tax = subtotal * TAX_RATE;

        // Calculate Total
        const total = (cart.length > 0) ? (subtotal + SHIPPING_COST + tax) : 0;

        // Update DOM
        summarySubtotal.textContent = `$${subtotal.toFixed(2)}`;
        summaryShipping.textContent = (cart.length > 0) ? `$${SHIPPING_COST.toFixed(2)}` : '$0.00';
        summaryTax.textContent = `$${tax.toFixed(2)}`;
        summaryTotal.textContent = `$${total.toFixed(2)}`;
    }

    /**
     * Updates the quantity of an item in the cart
     */
    function updateQuantity(productId, newQuantity) {
        const itemIndex = cart.findIndex(item => item.id === productId);
        if (itemIndex > -1) {
            cart[itemIndex].quantity = newQuantity;
            saveCart();
            renderCart(); // Re-render the cart to update total price
            showToast('CART UPDATED', 'success');
        }
    }

    /**
     * Removes an item from the cart
     */
    function removeItem(productId) {
        cart = cart.filter(item => item.id !== productId);
        saveCart();
        renderCart(); // Re-render the cart
        showToast('ITEM REMOVED FROM CART', 'success');
    }

    /**
     * Saves the current cart state to localStorage
     */
    function saveCart() {
        localStorage.setItem('clothifyCart', JSON.stringify(cart));
    }

    /**
     * Updates the cart count in the navbar
     */
    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCountEl = document.getElementById('cart-count');
        if (cartCountEl) {
            cartCountEl.textContent = totalItems;
        }
    }

    /**
     * Shows a toast notification message
     */
    function showToast(message, type = 'default') {
        const toastEl = document.getElementById('toast-notification');
        if (!toastEl) return;
        toastEl.textContent = message;
        
        toastEl.classList.remove('success', 'error');
        if (type === 'success') toastEl.classList.add('success');
        if (type === 'error') toastEl.classList.add('error');
        
        toastEl.classList.add('show');
        setTimeout(() => {
            toastEl.classList.remove('show');
        }, 3000);
    }

    /* ==============================
       EVENT LISTENERS
    ============================== */

    // Listen for clicks on the cart items container (for remove buttons)
    cartItemsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('cart-item-remove')) {
            const productId = e.target.dataset.id;
            removeItem(productId);
        }
    });

    // Listen for changes in quantity inputs
    cartItemsContainer.addEventListener('change', (e) => {
        if (e.target.classList.contains('quantity-input')) {
            const productId = e.target.dataset.id;
            const newQuantity = parseInt(e.target.value, 10);
            
            if (newQuantity > 0) {
                updateQuantity(productId, newQuantity);
            } else {
                e.target.value = 1;
                updateQuantity(productId, 1);
            }
        }
    });

    /* ==============================
       INITIALIZATION
    ============================== */
    
    // Initial render on page load
    renderCart();
});