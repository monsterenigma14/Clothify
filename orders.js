document.addEventListener('DOMContentLoaded', () => {
    const ordersListContainer = document.getElementById('orders-list-container');
    const ordersEmptyMsg = document.getElementById('orders-empty-msg');
    const cartCountEl = document.getElementById('cart-count');

    const user = JSON.parse(localStorage.getItem('clothifyUser'));
    if (!user) {
        window.location.href = 'login.html?redirect=orders';
        return;
    }

    const allOrders = JSON.parse(localStorage.getItem('clothifyOrders')) || [];

    if (allOrders.length === 0) {
        ordersEmptyMsg.style.display = 'block';
    } else {
        ordersEmptyMsg.style.display = 'none';
        allOrders.reverse().forEach(order => {
            const orderCard = document.createElement('a');
            orderCard.className = 'order-list-item';
            orderCard.href = `order-details.html?id=${order.id}`;
            
            const statusClass = order.status.toLowerCase();
            const orderDate = new Date(order.date).toLocaleString();

            orderCard.innerHTML = `
                <div class="order-item-info">
                    <h3>Order ID: ${order.id}</h3>
                    <p>Placed on: ${orderDate}</p>
                </div>
                <div class="order-item-details">
                    <span class="order-status ${statusClass}">${order.status}</span>
                    <span class="order-total">$${order.summary.total.toFixed(2)}</span>
                    <span class="btn btn-secondary">View Details</span>
                </div>
            `;
            ordersListContainer.appendChild(orderCard);
        });
    }
    
    const cart = JSON.parse(localStorage.getItem('clothifyCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountEl) cartCountEl.textContent = totalItems;
});