// Update navigation based on authentication state
function updateNavigation() {
    const token = localStorage.getItem('authToken');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const navLinks = document.querySelector('.nav-links');

    if (!navLinks) return;

    // Don't run on auth page
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    if (currentPath === 'auth.html') {
        return;
    }

    // Redirect to auth page if on index.html and not logged in
    if (currentPath === 'index.html' && !token) {
        window.location.href = 'auth.html';
        return;
    }

    if (token && user) {
        // User is logged in
        navLinks.innerHTML = `
            <a class="nav-link" href="index.html">New review</a>
            <a class="nav-link" href="history.html">My patterns</a>
            <a class="nav-link" href="profile.html">Profile</a>
            ${user.is_admin ? '<a class="nav-link" href="admin.html">Admin</a>' : ''}
            <a class="nav-link" id="logoutBtn" href="#">Sign out</a>
        `;

        // Add logout handler
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    } else {
        // User is not logged in - only show sign in
        navLinks.innerHTML = `
            <a class="nav-link" href="auth.html">Sign in</a>
        `;
    }

    // Set active state for current page
    const activeLink = navLinks.querySelector(`a[href="${currentPath}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = 'auth.html';
}

// Initialize navigation on DOM load
document.addEventListener('DOMContentLoaded', updateNavigation);
