// =========================================
// AUTHENTICATION & USER SESSION MANAGEMENT
// =========================================

const USERS_KEY = 'fuelpulse_users';
const CURRENT_USER_KEY = 'fuelpulse_current_user';

// Initialize default demo account if no users exist
function initDemoUser() {
    const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const demoExists = users.some(u => u.email === 'demo@fuelpulse.com');

    if (!demoExists) {
        users.push({
            id: 'user_demo_01',
            username: 'Demo Driver',
            email: 'demo@fuelpulse.com',
            password: 'password123'
        });
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
}

// Show toast notification
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    const icon = type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle';

    toast.innerHTML = `<i class="fas ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3200);
}

// Toggle password visibility
function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn.querySelector('i');

    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
}

// Redirect to dashboard if already logged in
function checkAlreadyLoggedIn() {
    const currentUser = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
    if (currentUser) {
        window.location.href = 'dashboard.html';
    }
}

// Handle Registration
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    checkAlreadyLoggedIn();

    registerForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const username = document.getElementById('regUsername').value.trim();
        const email = document.getElementById('regEmail').value.trim().toLowerCase();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;

        // Validation
        if (!username || username.length < 3) {
            showToast('Username must be at least 3 characters long.', 'error');
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            showToast('Please enter a valid email address.', 'error');
            return;
        }

        if (password.length < 6) {
            showToast('Password must be at least 6 characters long.', 'error');
            return;
        }

        if (password !== confirmPassword) {
            showToast('Passwords do not match!', 'error');
            return;
        }

        const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        if (users.some(user => user.email === email)) {
            showToast('An account with this email already exists.', 'error');
            return;
        }

        // Create and save new user
        const newUser = {
            id: 'user_' + Date.now(),
            username: username,
            email: email,
            password: password
        };

        users.push(newUser);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));

        showToast('Registration successful! Redirecting to login...');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1200);
    });
}

// Handle Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    initDemoUser();
    checkAlreadyLoggedIn();

    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            showToast('Please enter both email and password.', 'error');
            return;
        }

        const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        const matchedUser = users.find(u => u.email === email && u.password === password);

        if (!matchedUser) {
            showToast('Invalid email or password. Try again!', 'error');
            return;
        }

        // Save active session (without password)
        const sessionUser = {
            id: matchedUser.id,
            username: matchedUser.username,
            email: matchedUser.email
        };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));

        showToast(`Welcome back, ${matchedUser.username}!`);
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 900);
    });

    // Quick Demo Login Button
    const demoLoginBtn = document.getElementById('demoLoginBtn');
    if (demoLoginBtn) {
        demoLoginBtn.addEventListener('click', function () {
            document.getElementById('loginEmail').value = 'demo@fuelpulse.com';
            document.getElementById('loginPassword').value = 'password123';
            loginForm.dispatchEvent(new Event('submit'));
        });
    }
}