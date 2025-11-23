/* ==============================
   ORDER DETAILS PAGE LOGIC (order-details.js)
============================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ==============================
       STATE & DOM ELEMENTS
    ============================== */
    
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('id');

    const allOrders = JSON.parse(localStorage.getItem('clothifyOrders')) || [];
    const order = allOrders.find(o => o.id === orderId);

    // DOM Elements
    const orderIdDisplay = document.getElementById('order-id-display');
    const orderDateDisplay = document.getElementById('order-date-display');
    const paymentStatusContainer = document.getElementById('payment-status-container');
    const orderItemsList = document.getElementById('order-items-list');
    const shippingInfoContent = document.getElementById('shipping-info-content');
    
    // Summary Elements
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryShipping = document.getElementById('summary-shipping');
    const summaryTax = document.getElementById('summary-tax');
    const summaryTotal = document.getElementById('summary-total');
    
    // Global Elements
    const cartCountEl = document.getElementById('cart-count');
    const toastEl = document.getElementById('toast-notification');
    
    // Loader Elements
    const loaderOverlay = document.getElementById('loader-overlay');
    const loaderText = document.getElementById('loader-text');

    /* ==============================
       GUARD CLAUSE (Order not found)
    ============================== */
    
    if (!order) {
        document.querySelector('.order-details-page').innerHTML = '<h1 class="page-title">ORDER NOT FOUND</h1><p>WE COULD NOT FIND THE ORDER YOU ARE LOOKING FOR.</P>';
        return;
    }

    /* ==============================
       CORE FUNCTIONS
    ============================== */

    /**
     * Main function to load all order data into the page
     */
    function loadOrderDetails() {
        // 1. Populate Header
        orderIdDisplay.textContent = `ORDER ID: ${order.id}`;
        orderDateDisplay.textContent = `PLACED ON: ${new Date(order.date).toLocaleString()}`;

        // 2. Populate Payment Status
        renderPaymentStatus();

        // 3. Populate Order Items
        orderItemsList.innerHTML = ''; // Clear list
        order.items.forEach(item => {
            const product = products.find(p => p.id === item.id);
            if (product) {
                // --- USES IMAGE TAG ---
                orderItemsList.innerHTML += `
                    <div class="order-item">
                        <img src="${product.imageUrl}" alt="${product.name}">
                        <div class="order-item-details">
                            <h3>${product.name}</h3>
                            <p>QUANTITY: ${item.quantity}</p>
                        </div>
                        <div class="order-item-price">$${(product.price * item.quantity).toFixed(2)}</div>
                    </div>
                `;
                // --- END RESTORATION ---
            }
        });

        // 4. Populate Shipping Info
        shippingInfoContent.innerHTML = `
            <p>${order.shipping.fullName}</p>
            <p>${order.shipping.address}</p>
            <p>${order.shipping.city}, ${order.shipping.postalCode}</p>
            <p>${order.shipping.country}</p>
        `;

        // 5. Populate Order Summary
        summarySubtotal.textContent = `$${order.summary.subtotal.toFixed(2)}`;
        summaryShipping.textContent = `$${order.summary.shipping.toFixed(2)}`;
        summaryTax.textContent = `$${order.summary.tax.toFixed(2)}`;
        summaryTotal.textContent = `$${order.summary.total.toFixed(2)}`;
        
        // 6. Update global cart count
        updateCartCount();
    }

    /**
     * Renders the payment status box based on order status
     */
    function renderPaymentStatus() {
        if (order.status === 'Paid' && order.paymentTimestamp) {
            // State 1: Payment is Confirmed
            paymentStatusContainer.innerHTML = `
                <h2 style="color: var(--status-paid);">✔ PAYMENT CONFIRMED</h2>
                <p>PAID ON ${new Date(order.paymentTimestamp).toLocaleString()}</p>
                
                <button class="btn btn-secondary" id="btn-print-bill" style="margin-top: 15px;">Print Bill</button>
            `;
            document.getElementById('btn-print-bill').addEventListener('click', printBill);

        } else {
            // State 2: Payment is Pending
            paymentStatusContainer.innerHTML = `
                <h2 style="color: var(--accent-color);">PAYMENT PENDING</h2>
                <p>YOUR ORDER IS CONFIRMED. PLEASE COMPLETE THE PAYMENT.</p>
                <button class="btn btn-simulate-payment" id="btn-pay">MAKE PAYMENT</button>
            `;
            document.getElementById('btn-pay').addEventListener('click', simulatePayment);
        }
    }

    /**
     * Simulates a payment, updates the order in localStorage, and re-renders
     */
    function simulatePayment() {
        // --- 1. Show the loader with the clever text ---
        loaderText.textContent = "PROCESSING... PERFECTION TAKES A MOMENT.";
        loaderOverlay.style.display = 'flex';
        
        document.getElementById('btn-pay').disabled = true;

        // --- 2. Single, longer fake delay (Total 4 seconds) ---
        setTimeout(() => {
            
            // --- 3. Now, do the real work ---
            order.status = 'Paid';
            order.paymentTimestamp = new Date().toISOString(); 

            const orderIndex = allOrders.findIndex(o => o.id === order.id);
            if (orderIndex > -1) {
                allOrders[orderIndex] = order;
                localStorage.setItem('clothifyOrders', JSON.stringify(allOrders));
            }
            
            // --- 4. Hide the loader and show success ---
            loaderOverlay.style.display = 'none';
            showToast('PAYMENT PROCESSED SUCCESSFULLY!', 'success');
            
            renderPaymentStatus();

        }, 4000); 
    }

    /**
     * Saves order to local storage and opens the bill.html page
     */
    function printBill() {
        localStorage.setItem('currentOrderForBill', JSON.stringify(order));
        window.open('bill.html', '_blank');
        showToast('OPENING BILL PAGE...', 'success');
    }

    /**
     * Updates the cart count in the navbar (should be 0)
     */
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('clothifyCart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCountEl) {
            cartCountEl.textContent = totalItems;
        }
    }

    /**
     * Shows a toast notification message
     */
    function showToast(message, type = 'default') {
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
       INITIALIZATION
    ============================== */
    
    loadOrderDetails();

});