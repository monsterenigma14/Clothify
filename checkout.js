/* ==============================
   CHECKOUT PAGE LOGIC (checkout.js)
============================== */

document.addEventListener('DOMContentLoaded', () => {

    const SHIPPING_COST = 10.00;
    const TAX_RATE = 0.15;

    let cart = JSON.parse(localStorage.getItem('clothifyCart')) || [];
    let user = JSON.parse(localStorage.getItem('clothifyUser')) || null;
    let shippingInfo = JSON.parse(localStorage.getItem('clothifyShipping')) || {};
    let paymentInfo = JSON.parse(localStorage.getItem('clothifyPayment')) || {};

    const shippingStep = document.getElementById('shipping-step');
    const paymentStep = document.getElementById('payment-step');
    const reviewStep = document.getElementById('review-step');
    
    const stepLabel1 = document.getElementById('step-label-1');
    const stepLabel2 = document.getElementById('step-label-2');
    const stepLabel3 = document.getElementById('step-label-3');

    const shippingForm = document.getElementById('shipping-form');
    const paymentForm = document.getElementById('payment-form');

    const btnToPayment = document.getElementById('btn-to-payment');
    const btnToShipping = document.getElementById('btn-to-shipping');
    const btnToReview = document.getElementById('btn-to-review');
    const btnToPaymentBack = document.getElementById('btn-to-payment-back');
    const btnPlaceOrder = document.getElementById('btn-place-order');

    const reviewShipping = document.getElementById('review-shipping-address');
    const reviewPayment = document.getElementById('review-payment-method');
    const reviewItems = document.getElementById('review-order-items');

    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryShipping = document.getElementById('summary-shipping');
    const summaryTax = document.getElementById('summary-tax');
    const summaryTotal = document.getElementById('summary-total');
    
    const cartCountEl = document.getElementById('cart-count');
    const toastEl = document.getElementById('toast-notification');

    if (!user) {
        user = { email: 'demo@clothify.com', name: 'Demo User' };
        localStorage.setItem('clothifyUser', JSON.stringify(user));
    }

    if (cart.length === 0) {
        alert('Your cart is empty. Redirecting to homepage.');
        window.location.href = 'index.html';
        return;
    }

    function updateOrderSummary() {
        const subtotal = cart.reduce((sum, item) => {
            const product = products.find(p => p.id === item.id);
            return sum + (product ? product.price * item.quantity : 0);
        }, 0);

        const tax = subtotal * TAX_RATE;
        const total = subtotal + SHIPPING_COST + tax;

        summarySubtotal.textContent = `$${subtotal.toFixed(2)}`;
        summaryShipping.textContent = `$${SHIPPING_COST.toFixed(2)}`;
        summaryTax.textContent = `$${tax.toFixed(2)}`;
        summaryTotal.textContent = `$${total.toFixed(2)}`;
    }

    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCountEl) {
            cartCountEl.textContent = totalItems;
        }
    }
    
    function navigateToStep(step) {
        shippingStep.classList.remove('active');
        paymentStep.classList.remove('active');
        reviewStep.classList.remove('active');
        
        stepLabel1.classList.remove('active');
        stepLabel2.classList.remove('active');
        stepLabel3.classList.remove('active');

        if (step === 'shipping') {
            shippingStep.classList.add('active');
            stepLabel1.classList.add('active');
        } else if (step === 'payment') {
            paymentStep.classList.add('active');
            stepLabel1.classList.add('active');
            stepLabel2.classList.add('active');
        } else if (step === 'review') {
            populateReviewStep();
            reviewStep.classList.add('active');
            stepLabel1.classList.add('active');
            stepLabel2.classList.add('active');
            stepLabel3.classList.add('active');
        }
    }

    function prefillForms() {
        if (shippingInfo.fullName) shippingForm['full-name'].value = shippingInfo.fullName;
        if (shippingInfo.address) shippingForm['address'].value = shippingInfo.address;
        if (shippingInfo.city) shippingForm['city'].value = shippingInfo.city;
        if (shippingInfo.postalCode) shippingForm['postal-code'].value = shippingInfo.postalCode;
        if (shippingInfo.country) shippingForm['country'].value = shippingInfo.country;

        if (paymentInfo.cardName) paymentForm['card-name'].value = paymentInfo.cardName;
        if (paymentInfo.cardNumber) paymentForm['card-number'].value = paymentInfo.cardNumber;
    }

    function populateReviewStep() {
        reviewShipping.innerHTML = `
            <p>${shippingInfo.fullName}</p>
            <p>${shippingInfo.address}</p>
            <p>${shippingInfo.city}, ${shippingInfo.postalCode}</p>
            <p>${shippingInfo.country}</p>
        `;
        
        const maskedCard = `Card ending in **** ${paymentInfo.cardNumber.slice(-4)}`;
        reviewPayment.innerHTML = `
            <p>${paymentInfo.cardName}</p>
            <p>${maskedCard}</p>
        `;

        reviewItems.innerHTML = '';
        cart.forEach(item => {
            const product = products.find(p => p.id === item.id);
            if(product) {
                reviewItems.innerHTML += `
                    <div class="review-order-item">
                        <span>${product.name} x ${item.quantity}</span>
                        <span>$${(product.price * item.quantity).toFixed(2)}</span>
                    </div>
                `;
            }
        });
    }

    function placeOrder() {
        const orderId = `order-${new Date().getTime()}`;
        const orderDate = new Date().toISOString();
        
        const subtotal = parseFloat(summarySubtotal.textContent.slice(1));
        const tax = parseFloat(summaryTax.textContent.slice(1));
        const total = parseFloat(summaryTotal.textContent.slice(1));

        const newOrder = {
            id: orderId,
            date: orderDate,
            items: cart,
            shipping: shippingInfo,
            payment: paymentInfo,
            summary: {
                subtotal: subtotal,
                shipping: SHIPPING_COST,
                tax: tax,
                total: total
            },
            status: 'Pending'
        };

        let orders = JSON.parse(localStorage.getItem('clothifyOrders')) || [];
        orders.push(newOrder);
        
        localStorage.setItem('clothifyOrders', JSON.stringify(orders));
        localStorage.removeItem('clothifyCart');
        localStorage.removeItem('clothifyShipping');
        localStorage.removeItem('clothifyPayment');
        
        showToast('Order placed successfully!', 'success'); // UPDATED

        setTimeout(() => {
            window.location.href = `order-details.html?id=${orderId}`;
        }, 2000);
    }

    /**
     * Shows a toast notification message
     * @param {string} message - The message to display
     * @param {string} type - 'success', 'error', or 'default'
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

    shippingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        shippingInfo = {
            fullName: shippingForm['full-name'].value,
            address: shippingForm['address'].value,
            city: shippingForm['city'].value,
            postalCode: shippingForm['postal-code'].value,
            country: shippingForm['country'].value
        };
        localStorage.setItem('clothifyShipping', JSON.stringify(shippingInfo));
        navigateToStep('payment');
    });

    paymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        paymentInfo = {
            cardName: paymentForm['card-name'].value,
            cardNumber: paymentForm['card-number'].value
        };
        localStorage.setItem('clothifyPayment', JSON.stringify(paymentInfo));
        navigateToStep('review');
    });

    btnToShipping.addEventListener('click', () => navigateToStep('shipping'));
    btnToPaymentBack.addEventListener('click', () => navigateToStep('payment'));
    btnPlaceOrder.addEventListener('click', placeOrder);

    updateOrderSummary();
    updateCartCount();
    prefillForms();
    navigateToStep('shipping');
});