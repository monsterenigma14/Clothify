/* ==============================
   BILL PAGE LOGIC (bill.js)
============================== */

document.addEventListener('DOMContentLoaded', () => {

    // Get the order from localStorage
    const order = JSON.parse(localStorage.getItem('currentOrderForBill'));

    // Get DOM elements
    const orderMetaInfo = document.getElementById('order-meta-info');
    const shippingInfo = document.getElementById('shipping-info');
    const billItemsList = document.getElementById('bill-items-list');
    const billSummary = document.getElementById('bill-summary');
    const printButton = document.getElementById('print-button');

    // If no order is found, show an error
    if (!order) {
        document.querySelector('.invoice-box').innerHTML = '<h1>Error: No order data found.</h1><p>Please go back to the order details page and try again.</p>';
        return;
    }

    // --- 1. Populate Order Info ---
    orderMetaInfo.innerHTML = `
        <p><strong>Order ID:</strong> ${order.id}</p>
        <p><strong>Order Date:</strong> ${new Date(order.date).toLocaleString()}</p>
        <p><strong>Status:</strong> ${order.status}</p>
    `;

    // --- 2. Populate Shipping Info ---
    shippingInfo.innerHTML = `
        <p><strong>Ship To:</strong></p>
        <p style="padding-left: 120px;">
            ${order.shipping.fullName}<br>
            ${order.shipping.address}<br>
            ${order.shipping.city}, ${order.shipping.postalCode}<br>
            ${order.shipping.country}
        </p>
    `;

    // --- 3. Populate Items Table ---
    billItemsList.innerHTML = ''; // Clear
    order.items.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) {
            const itemTotal = (product.price * item.quantity).toFixed(2);
            billItemsList.innerHTML += `
                <tr>
                    <td class="item-name">${product.name}</td>
                    <td>${item.quantity}</td>
                    <td class="align-right">$${itemTotal}</td>
                </tr>
            `;
        }
    });

    // --- 4. Populate Summary ---
    billSummary.innerHTML = `
        <tr>
            <td>Subtotal</td>
            <td class="align-right">$${order.summary.subtotal.toFixed(2)}</td>
        </tr>
        <tr>
            <td>Shipping</td>
            <td class="align-right">$${order.summary.shipping.toFixed(2)}</td>
        </tr>
        <tr>
            <td>Tax (15%)</td>
            <td class="align-right">$${order.summary.tax.toFixed(2)}</td>
        </tr>
        <tr class="total-row">
            <td>Total</td>
            <td class="align-right">$${order.summary.total.toFixed(2)}</td>
        </tr>
    `;

    // --- 5. Add Print Button Listener ---
    printButton.addEventListener('click', () => {
        window.print();
    });

    // Optional: Clear the item from localStorage after loading it
    // localStorage.removeItem('currentOrderForBill');
});