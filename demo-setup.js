/* ==============================
   DEMO SETUP SCRIPT (demo-setup.js)
   - Pre-populates a demo user [cite: 13]
   - Pre-populates the cart [cite: 11]
   - Pre-populates an example order [cite: 19]
============================== */

document.addEventListener('DOMContentLoaded', () => {

    // Use a flag to see if setup has run, to avoid running multiple times
    // if included in several files.
    if (localStorage.getItem('clothifyDemoSetupComplete')) {
        return; // Already set up
    }

    // 1. Setup Demo User [cite: 13]
    if (!localStorage.getItem('clothifyUser')) {
        const demoUser = {
            email: 'demo@clothify.com',
            name: 'Demo User'
        };
        localStorage.setItem('clothifyUser', JSON.stringify(demoUser));
        console.log('Demo user created.');
    }

    // 2. Setup Pre-populated Cart [cite: 11]
    // (Based on the "Classic Leather Jacket" in screenshots)
    const cart = JSON.parse(localStorage.getItem('clothifyCart')) || [];
    if (cart.length === 0) {
        const demoCart = [
            { id: 'prod_001', quantity: 1 } // prod_001 is Classic Leather Jacket
        ];
        localStorage.setItem('clothifyCart', JSON.stringify(demoCart));
        console.log('Demo cart populated.');
    }

    // 3. Setup Pre-populated Order [cite: 19]
    // (Based on the order details screenshot)
    const orders = JSON.parse(localStorage.getItem('clothifyOrders')) || [];
    if (orders.length === 0) {
        const demoOrder = {
            id: 'order-1761981253439', // From screenshot [cite: 193]
            date: new Date('2025-11-01T12:44:00Z').toISOString(), // From screenshot [cite: 193]
            items: [
                { id: 'prod_001', quantity: 1 } // Classic Leather Jacket [cite: 197]
            ],
            shipping: {
                fullName: 'Demo User',
                address: '123 Main St',
                city: 'New York',
                postalCode: '10001',
                country: 'United States'
            },
            payment: {
                cardName: 'Demo User',
                cardNumber: '**** **** **** 4455' // Based on checkout screenshot [cite: 140]
            },
            summary: {
                subtotal: 299.99, // From screenshot [cite: 212]
                shipping: 10.00, // From screenshot [cite: 218]
                tax: 45.00,      // From screenshot [cite: 219]
                total: 354.99    // From screenshot [cite: 220]
            },
            status: 'Paid', // From screenshot [cite: 194]
            paymentTimestamp: new Date('2025-11-01T12:44:16Z').toISOString() // From screenshot [cite: 195]
        };
        localStorage.setItem('clothifyOrders', JSON.stringify([demoOrder]));
        console.log('Demo order created.');
    }

    // Set flag so this doesn't run again
    localStorage.setItem('clothifyDemoSetupComplete', 'true');
});