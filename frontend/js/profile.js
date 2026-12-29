let securityQuestions = [];
let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication
    const token = localStorage.getItem('authToken');
    if (!token) {
        window.location.href = 'auth.html';
        return;
    }

    // Load user data
    await loadUserProfile();

    // Load security questions
    await loadSecurityQuestions();

    // Setup forms
    setupForms();

});

async function loadUserProfile() {
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch('/auth/me', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            currentUser = await response.json();
            displayUserProfile();
        } else {
            // Token invalid, redirect to login
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            window.location.href = 'auth.html';
        }
    } catch (error) {
        console.error('Failed to load user profile:', error);
        window.location.href = 'auth.html';
    }
}

function displayUserProfile() {
    document.getElementById('fullName').value = currentUser.full_name || '';
    document.getElementById('email').value = currentUser.email || '';
    document.getElementById('accountCreated').textContent = formatDate(currentUser.created_at);
    document.getElementById('lastLogin').textContent = currentUser.last_login ? formatDate(currentUser.last_login) : 'Never';
    document.getElementById('accountType').textContent = currentUser.is_admin ? 'Admin' : 'User';
}

async function loadSecurityQuestions() {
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
}

function setupForms() {
    // Profile form
    document.getElementById('profileForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            full_name: formData.get('full_name')
        };

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/auth/me', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                showSuccess('profileSuccess');
                // Reload user data
                await loadUserProfile();
            } else {
                const result = await response.json();
                showError('profileError', result.detail || 'Failed to update profile');
            }
        } catch (error) {
            showError('profileError', 'Network error. Please try again.');
        }
    });

    // Security questions form
    document.getElementById('securityForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        // Validate that different questions are selected
        if (data.security_question_1 === data.security_question_2) {
            showError('securityError', 'Please select different security questions');
            return;
        }

        if (!data.security_answer_1 || !data.security_answer_2) {
            showError('securityError', 'Please provide answers for both questions');
            return;
        }

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/auth/me', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                showSuccess('securitySuccess');
                e.target.reset();
            } else {
                const result = await response.json();
                showError('securityError', result.detail || 'Failed to update security questions');
            }
        } catch (error) {
            showError('securityError', 'Network error. Please try again.');
        }
    });

    // Password form
    document.getElementById('passwordForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/auth/change-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                showSuccess('passwordSuccess');
                e.target.reset();
            } else {
                const result = await response.json();
                showError('passwordError', result.detail || 'Failed to change password');
            }
        } catch (error) {
            showError('passwordError', 'Network error. Please try again.');
        }
    });
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = 'auth.html';
}

function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');

    // Hide success message if visible
    const successEl = document.getElementById(elementId.replace('Error', 'Success'));
    if (successEl) {
        successEl.classList.add('hidden');
    }
}

function showSuccess(elementId) {
    const successEl = document.getElementById(elementId);
    successEl.classList.remove('hidden');

    // Hide error message if visible
    const errorEl = document.getElementById(elementId.replace('Success', 'Error'));
    if (errorEl) {
        errorEl.classList.add('hidden');
    }

    // Auto-hide after 3 seconds
    setTimeout(() => {
        successEl.classList.add('hidden');
    }, 3000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}
