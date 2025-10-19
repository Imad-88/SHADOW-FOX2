document.addEventListener('DOMContentLoaded', () => {    const modal = document.getElementById('auth-modal');
    const mainContent = document.getElementById('main-content');
    const closeBtn = document.querySelectorAll('.close');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const loginBtn = document.getElementById('login-btn');
    const profileBtn = document.getElementById('profile-btn');
    const cartBtn = document.getElementById('cart-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const profileModal = document.getElementById('profile-modal');
    const cartModal = document.getElementById('cart-modal');
    const checkoutBtn = document.getElementById('checkout-btn');

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartCount();

    // Hide all modals initially
    modal.style.display = 'none';
    profileModal.style.display = 'none';
    cartModal.style.display = 'none';

    // Always show main content directly
    showMainContent();
    showWelcomeMessage();

    // Login button
    loginBtn.addEventListener('click', () => {
        modal.style.display = 'block';
    });

    // Close modal
    closeBtn.forEach(btn => {
        btn.onclick = () => {
            modal.style.display = 'none';
            profileModal.style.display = 'none';
            cartModal.style.display = 'none';
        };
    });

    // Login form submission
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        // Clear previous error messages
        clearFormErrors(loginForm);

        // Validate inputs
        let isValid = true;
        if (!email) {
            showFormError('login-email', 'Email is required');
            isValid = false;
        } else if (!isValidEmail(email)) {
            showFormError('login-email', 'Please enter a valid email');
            isValid = false;
        }
        if (!password) {
            showFormError('login-password', 'Password is required');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading state
        const submitBtn = loginForm.querySelector('button');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<span class="loading"></span> Logging in...';
        submitBtn.disabled = true;

        // Mock login validation with delay
        setTimeout(() => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                localStorage.setItem('loggedIn', 'true');
                localStorage.setItem('currentUser', JSON.stringify(user));
                showMainContent();
                showWelcomeMessage();
                showNotification('Login successful!');
            } else {
                showFormError('login-password', 'Invalid email or password');
            }

            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 1500);
    });

    // Signup form submission
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;

        // Clear previous error messages
        clearFormErrors(signupForm);

        // Validate inputs
        let isValid = true;
        if (!name.trim()) {
            showFormError('signup-name', 'Name is required');
            isValid = false;
        }
        if (!email) {
            showFormError('signup-email', 'Email is required');
            isValid = false;
        } else if (!isValidEmail(email)) {
            showFormError('signup-email', 'Please enter a valid email');
            isValid = false;
        }
        if (!password || password.length < 6) {
            showFormError('signup-password', 'Password must be at least 6 characters');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading state
        const submitBtn = signupForm.querySelector('button');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<span class="loading"></span> Signing up...';
        submitBtn.disabled = true;

        // Mock signup with delay
        setTimeout(() => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const existingUser = users.find(u => u.email === email);

            if (existingUser) {
                showFormError('signup-email', 'User already exists');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            } else {
                users.push({ name, email, password });
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('loggedIn', 'true');
                localStorage.setItem('currentUser', JSON.stringify({ name, email }));
                showMainContent();
                showWelcomeMessage();
                showNotification('Account created successfully!');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        }, 1500);
    });

    // Profile button
    profileBtn.addEventListener('click', () => {
        showProfile();
        profileModal.style.display = 'block';
    });

    // Cart button
    cartBtn.addEventListener('click', () => {
        showCart();
        cartModal.style.display = 'block';
    });

    // Logout button
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('loggedIn');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('cart');
        location.reload();
    });

    // Checkout button
    checkoutBtn.addEventListener('click', () => {
        if (cart.length > 0) {
            // Show loading state
            checkoutBtn.innerHTML = '<span class="loading"></span> Processing...';
            checkoutBtn.disabled = true;

            // Simulate checkout process
            setTimeout(() => {
                // Move cart items to purchase history
                const currentUser = JSON.parse(localStorage.getItem('currentUser'));
                const purchaseHistory = JSON.parse(localStorage.getItem(`purchases_${currentUser.email}`)) || [];
                const purchase = {
                    id: Date.now(),
                    date: new Date().toLocaleDateString(),
                    items: [...cart],
                    total: cart.reduce((sum, item) => sum + item.price, 0)
                };
                purchaseHistory.push(purchase);
                localStorage.setItem(`purchases_${currentUser.email}`, JSON.stringify(purchaseHistory));

                // Clear cart
                cart = [];
                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartCount();
                showCart();
                showNotification('Purchase successful! Thank you for shopping with us.');
                checkoutBtn.innerHTML = 'Checkout';
                checkoutBtn.disabled = false;

                // Close cart modal and open profile modal to display all purchase history
                cartModal.style.display = 'none';
                showProfile();
                profileModal.style.display = 'block';
            }, 2000);
        } else {
            showNotification('Your cart is empty', 'error');
        }
    });

    function showMainContent() {
        modal.style.display = 'none';
        mainContent.style.display = 'block';
        initializeEcommerce();
    }

    function showProfile() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const profileInfo = document.getElementById('profile-info');
        const purchaseHistory = document.getElementById('purchase-history');

        profileInfo.innerHTML = `
            <p><strong>Name:</strong> ${currentUser.name}</p>
            <p><strong>Email:</strong> ${currentUser.email}</p>
        `;

        const purchases = JSON.parse(localStorage.getItem(`purchases_${currentUser.email}`)) || [];
        purchaseHistory.innerHTML = '';
        if (purchases.length === 0) {
            purchaseHistory.innerHTML = '<p>No purchase history yet.</p>';
        } else {
            purchases.forEach(purchase => {
                const purchaseDiv = document.createElement('div');
                purchaseDiv.className = 'purchase-item';
                purchaseDiv.innerHTML = `
                    <div>
                        <h4>Order #${purchase.id}</h4>
                        <p>Date: ${purchase.date}</p>
                        <p>Total: $${purchase.total}</p>
                        <p>Items: ${purchase.items.map(item => item.name).join(', ')}</p>
                    </div>
                `;
                purchaseHistory.appendChild(purchaseDiv);
            });
        }
    }

    function showCart() {
        const cartItems = document.getElementById('cart-items');
        cartItems.innerHTML = '';
        if (cart.length === 0) {
            cartItems.innerHTML = '<p>Your cart is empty.</p>';
        } else {
            cart.forEach(item => {
                const cartItemDiv = document.createElement('div');
                cartItemDiv.className = 'cart-item';
                cartItemDiv.innerHTML = `
                    <img src="${item.image}" alt="${item.name}">
                    <div>
                        <h4>${item.name}</h4>
                        <p>$${item.price}</p>
                    </div>
                `;
                cartItems.appendChild(cartItemDiv);
            });
        }
    }

    function updateCartCount() {
        const cartCount = document.getElementById('cart-count');
        cartCount.textContent = cart.length;
    }

    function initializeEcommerce() {
        const productGrid = document.getElementById('products');
        const navButtons = document.querySelectorAll('nav button');

        function displayProducts(filteredProducts) {
            productGrid.innerHTML = '';
            filteredProducts.forEach(product => {
                const productDiv = document.createElement('div');
                productDiv.className = 'product';
                productDiv.innerHTML = `
                    <img src="${product.image}" alt="${product.name}">
                    <h3>${product.name}</h3>
                    <p>$${product.price}</p>
                    <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
                `;
                productGrid.appendChild(productDiv);
            });

            // Add event listeners for Add to Cart buttons
            document.querySelectorAll('.add-to-cart').forEach(button => {
                button.addEventListener('click', (e) => {
                    const productId = e.target.getAttribute('data-id');
                    const product = products.find(p => p.id == productId);
                    if (cart.length >= 3) {
                        showNotification('Cart is full! Maximum 3 items allowed.');
                    } else {
                        cart.push(product);
                        localStorage.setItem('cart', JSON.stringify(cart));
                        updateCartCount();
                        showNotification(`Added ${product.name} to cart!`);
                    }
                });
            });
        }

        function filterProducts(category) {
            if (category === 'all') {
                displayProducts(products);
            } else {
                const filtered = products.filter(product => product.category === category);
                displayProducts(filtered);
            }
        }

        // Initial display
        displayProducts(products);

        // Add event listeners to nav buttons
        navButtons.forEach(button => {
            button.addEventListener('click', () => {
                const category = button.getAttribute('data-category');
                filterProducts(category);
            });
        });
    }
});

// Tab switching function
function openTab(evt, tabName) {
    const tabcontent = document.querySelectorAll('.tabcontent');
    const tablinks = document.querySelectorAll('.tablinks');

    tabcontent.forEach(content => content.classList.remove('active'));
    tablinks.forEach(link => link.classList.remove('active'));

    document.getElementById(tabName).classList.add('active');
    evt.currentTarget.classList.add('active');
}

// Notification function
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Form validation functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showFormError(inputId, message) {
    const input = document.getElementById(inputId);
    input.classList.add('input-error');
    let errorElement = input.nextElementSibling;
    if (!errorElement || !errorElement.classList.contains('error-message')) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        input.parentNode.insertBefore(errorElement, input.nextSibling);
    }
    errorElement.textContent = message;
}

function clearFormErrors(form) {
    form.querySelectorAll('.input-error').forEach(input => input.classList.remove('input-error'));
    form.querySelectorAll('.error-message').forEach(error => error.remove());
    form.querySelectorAll('.success-message').forEach(success => success.remove());
}

// Welcome message function
function showWelcomeMessage() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const welcomeMessage = document.getElementById('welcome-message');
    if (currentUser && currentUser.name) {
        welcomeMessage.textContent = `Welcome, ${currentUser.name}!`;
        welcomeMessage.style.display = 'block';
    }
}
