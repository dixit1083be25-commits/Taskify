// Authentication Logic

document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const loginForm = document.getElementById('loginForm');
    
    // Auth Guard - Removed backend check
    // Forms are now just mocks that redirect.

    // Helper to show messages
    function showMessage(elementId, message, type = 'error') {
        const msgElement = document.getElementById(elementId);
        if (msgElement) {
            msgElement.textContent = message;
            msgElement.className = `alert ${type}`;
            setTimeout(() => {
                msgElement.style.display = 'none';
            }, 3000);
        }
    }

    // Signup Logic (Mock)
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showMessage('signupMsg', 'Registration successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1000);
        });
    }

    // Login Logic (Mock)
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showMessage('loginMsg', 'Login successful!', 'success');
            setTimeout(() => {
                window.location.href = 'todo.html';
            }, 1000);
        });
    }
});
