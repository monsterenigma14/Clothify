/* ==============================
   ADMIN PANEL LOGIC (admin.js)
============================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ==============================
       STATE & ELEMENTS
    ============================== */
    const ordersContainer = document.getElementById('orders-container');
    const authError = document.getElementById('auth-error');
    const toastEl = document.getElementById('toast-notification');
    
    let allOrders = JSON.parse(localStorage.getItem('clothifyOrders')) || [];
    const user = JSON.parse(localStorage.getItem('clothifyUser'));

    /* ==============================
       GUARD CLAUSE: AUTHENTICATION
    ============================== */
    if (!user || !user.isAdmin) {
        authError.style.display = 'block';
        ordersContainer.innerHTML = '<p style="text-align: center; padding: 50px;">UNAUTHORIZED ACCESS.</p>';
        return; 
    }
    
    /* ==============================
       CORE FUNCTIONS
    ============================== */

    /**
     * Renders the list of all orders to the Admin dashboard.
     */
    function renderOrders() {
        ordersContainer.innerHTML = '';
        if (allOrders.length === 0) {
            ordersContainer.innerHTML = '<p style="text-align: center; padding: 50px;">NO ORDERS HAVE BEEN PLACED YET.</p>';
            return;
        }

        // Sort by ID to ensure a stable viewing order (newest first is better for an admin)
        allOrders.sort((a, b) => new Date(b.date) - new Date(a.date));

        allOrders.forEach(order => {
            const orderItem = document.createElement('div');
            orderItem.className = 'admin-order-item';
            
            // Format Status
            const statusClass = order.status.toLowerCase().replace(' ', '-');
            const statusPill = `<span class="status-pill ${statusClass}">${order.status}</span>`;

            // Order Content
            orderItem.innerHTML = `
                <div>${order.id.slice(6, 12)}...</div>
                <div>$${order.summary.total.toFixed(2)}</div>
                <div>${statusPill}</div>
                <div class="admin-actions" data-id="${order.id}">
                    ${createActionButton(order.status, 'Shipped', 'SHIPPED', 'ship')}
                    ${createActionButton(order.status, 'Delivered', 'DELIVERED', 'deliver')}
                    ${createActionButton(order.status, 'Pending', 'PENDING', 'pending')}
                </div>
            `;
            ordersContainer.appendChild(orderItem);
        });
    }

    /**
     * Creates a button only if the current status allows for the transition.
     */
    function createActionButton(currentStatus, targetStatus, label, action) {
        // Prevent action if the order is already the target status
        if (currentStatus === targetStatus) return '';
        
        // Prevent re-setting to Pending if already Shipped/Delivered (simple logic)
        if (action === 'pending' && (currentStatus === 'Shipped' || currentStatus === 'Delivered')) return '';

        return `<button class="btn btn-secondary btn-small" data-action="${action}" data-target-status="${targetStatus}">MARK AS ${label}</button>`;
    }
    
    /**
     * Updates the status of an order and persists to localStorage.
     */
    function updateOrderStatus(orderId, newStatus) {
        const orderIndex = allOrders.findIndex(order => order.id === orderId);
        
        if (orderIndex > -1) {
            allOrders[orderIndex].status = newStatus;
            localStorage.setItem('clothifyOrders', JSON.stringify(allOrders));
            renderOrders(); // Re-render the list immediately
            showToast(`ORDER ${orderId.slice(6, 12)}... UPDATED TO ${newStatus}`, 'success');
        }
    }

    /* ==============================
       EVENT LISTENERS
    ============================== */
    ordersContainer.addEventListener('click', (e) => {
        const target = e.target;
        if (target.classList.contains('btn-small') && target.dataset.action) {
            const orderId = target.closest('.admin-actions').dataset.id;
            const newStatus = target.dataset.targetStatus;
            
            updateOrderStatus(orderId, newStatus);
        }
    });

    /* ==============================
       UTILITIES
    ============================== */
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
    renderOrders();
});