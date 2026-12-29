let securityQuestions = [];
let resetEmail = '';

// Load security questions on page load
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('/auth/security-questions');
        const data = await response.json();
        securityQuestions = data.questions;

        // Populate security question dropdowns
        const q1Select = document.getElementById('securityQuestion1');
        const q2Select = document.getElementById('securityQuestion2');

        securityQuestions.forEach(question => {
            const option1 = document.createElement('option');
            option1.value = question;
            option1.textContent = question;
            q1Select.appendChild(option1);

            const option2 = document.createElement('option');
            option2.value = question;
            option2.textContent = question;
            q2Select.appendChild(option2);
        });
    } catch (error) {
        console.error('Failed to load security questions:', error);
    }

    // Check if user is already logged in
    const token = localStorage.getItem('authToken');
    if (token) {
        window.location.href = 'index.html';
        return;
    }

    setupTabs();
    setupForms();
});

function setupTabs() {
    const tabs = document.querySelectorAll('.auth-tab');
    const forms = document.querySelectorAll('.auth-form');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.dataset.tab;

            // Update tab styles
            tabs.forEach(t => t.classList.remove('auth-tab--active'));
            tab.classList.add('auth-tab--active');

            // Show corresponding form
            forms.forEach(form => {
                form.classList.remove('auth-form--active');
                if (form.id === `${targetTab}Form`) {
                    form.classList.add('auth-form--active');
                }
            });
        });
    });

    // Forgot password link
    document.getElementById('forgotPasswordLink').addEventListener('click', (e) => {
        e.preventDefault();
        tabs.forEach(t => t.classList.remove('auth-tab--active'));
        forms.forEach(form => form.classList.remove('auth-form--active'));
        document.getElementById('forgotPasswordForm').classList.add('auth-form--active');
    });

    // Back to login links
    document.getElementById('backToLogin').addEventListener('click', (e) => {
        e.preventDefault();
        showLoginForm();
    });

    document.getElementById('backToLoginFromReset').addEventListener('click', (e) => {
        e.preventDefault();
        showLoginForm();
    });
}

function showLoginForm() {
    const tabs = document.querySelectorAll('.auth-tab');
    const forms = document.querySelectorAll('.auth-form');

    tabs.forEach(t => t.classList.remove('auth-tab--active'));
    tabs[0].classList.add('auth-tab--active');

    forms.forEach(form => form.classList.remove('auth-form--active'));
    document.getElementById('loginForm').classList.add('auth-form--active');
}

function setupForms() {
    // Login form
    document.getElementById('loginFormEl').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        try {
            const response = await fetch('/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                localStorage.setItem('authToken', result.access_token);
                localStorage.setItem('user', JSON.stringify(result.user));
                window.location.href = 'index.html';
            } else {
                showError('loginError', result.detail || 'Login failed');
            }
        } catch (error) {
            showError('loginError', 'Network error. Please try again.');
        }
    });

    // Signup form
    document.getElementById('signupFormEl').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        // Validate that different questions are selected
        if (data.security_question_1 === data.security_question_2) {
            showError('signupError', 'Please select different security questions');
            return;
        }

        try {
            const response = await fetch('/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                localStorage.setItem('authToken', result.access_token);
                localStorage.setItem('user', JSON.stringify(result.user));
                window.location.href = 'index.html';
            } else {
                showError('signupError', result.detail || 'Signup failed');
            }
        } catch (error) {
            showError('signupError', 'Network error. Please try again.');
        }
    });

    // Forgot password form
    document.getElementById('forgotPasswordFormEl').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        resetEmail = data.email;

        try {
            const response = await fetch('/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                if (result.has_security_questions) {
                    // Show reset password form with questions
                    document.getElementById('displayQuestion1').textContent = result.security_question_1;
                    document.getElementById('displayQuestion2').textContent = result.security_question_2;

                    const forms = document.querySelectorAll('.auth-form');
                    forms.forEach(form => form.classList.remove('auth-form--active'));
                    document.getElementById('resetPasswordForm').classList.add('auth-form--active');
                } else {
                    showError('forgotError', 'Account not found or security questions not set up');
                }
            } else {
                showError('forgotError', result.detail || 'Failed to find account');
            }
        } catch (error) {
            showError('forgotError', 'Network error. Please try again.');
        }
    });

    // Reset password form
    document.getElementById('resetPasswordFormEl').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.email = resetEmail;

        try {
            const response = await fetch('/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                alert('Password reset successfully. Please sign in with your new password.');
                showLoginForm();
            } else {
                showError('resetError', result.detail || 'Password reset failed');
            }
        } catch (error) {
            showError('resetError', 'Network error. Please try again.');
        }
    });
}

function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
}
