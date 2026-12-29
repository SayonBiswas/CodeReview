let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication
    const token = localStorage.getItem('authToken');
    if (!token) {
        window.location.href = 'auth.html';
        return;
    }

    // Load user data and check admin status
    await checkAdminStatus();

    // Load analytics
    await loadAnalytics();

    // Load users
    await loadUsers();

    // Setup search
    document.getElementById('userSearch').addEventListener('input', (e) => {
        filterUsers(e.target.value);
    });
});

async function checkAdminStatus() {
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch('/auth/me', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            currentUser = await response.json();
            if (!currentUser.is_admin) {
                // Not admin, redirect to home
                window.location.href = 'index.html';
            }
        } else {
            // Token invalid, redirect to login
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            window.location.href = 'auth.html';
        }
    } catch (error) {
        console.error('Failed to check admin status:', error);
        window.location.href = 'auth.html';
    }
}

async function loadAnalytics() {
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch('/admin/analytics', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            displayAnalytics(data);
        } else {
            console.error('Failed to load analytics');
        }
    } catch (error) {
        console.error('Failed to load analytics:', error);
    }
}

function displayAnalytics(data) {
    // Total scans today
    const today = new Date().toISOString().split('T')[0];
    const scansToday = data.scans_per_day[today] || 0;
    document.getElementById('totalScansToday').textContent = scansToday;

    // Total users (we'll need to calculate this from users list)
    // For now, we'll update this after loading users

    // Active sessions (simplified - just total scans today for now)
    document.getElementById('activeSessions').textContent = scansToday;

    // Grade distribution
    const gradeContainer = document.getElementById('gradeDistribution');
    gradeContainer.innerHTML = '';

    const grades = ['A', 'B', 'C', 'D', 'F'];
    const gradeColors = {
        'A': 'var(--severity-low)',
        'B': 'var(--severity-medium)',
        'C': 'var(--severity-high)',
        'D': 'var(--severity-critical)',
        'F': 'var(--error)'
    };

    const totalGrades = Object.values(data.grade_distribution).reduce((a, b) => a + b, 0) || 1;

    grades.forEach(grade => {
        const count = data.grade_distribution[grade] || 0;
        const percentage = (count / totalGrades) * 100;

        const bar = document.createElement('div');
        bar.className = 'grade-bar';
        bar.innerHTML = `
            <span class="grade-bar-label">${grade}</span>
            <div class="grade-bar-track">
                <div class="grade-bar-fill" style="width: ${percentage}%; background: ${gradeColors[grade]};"></div>
            </div>
            <span class="grade-bar-count">${count}</span>
        `;
        gradeContainer.appendChild(bar);
    });

    // Top categories
    const categoryContainer = document.getElementById('topCategories');
    categoryContainer.innerHTML = '';

    data.top_categories.forEach(category => {
        const item = document.createElement('div');
        item.className = 'category-item';
        item.innerHTML = `
            <span class="category-name">${category.category}</span>
            <span class="category-count">${category.count}</span>
        `;
        categoryContainer.appendChild(item);
    });
}

async function loadUsers() {
    try {
        const token = localStorage.getItem('authToken');
        // For now, we'll create a mock users list since we don't have a users endpoint
        // In a real implementation, you'd add a /admin/users endpoint
        const users = await fetchAllUsers();
        displayUsers(users);
        document.getElementById('totalUsers').textContent = users.length;
    } catch (error) {
        console.error('Failed to load users:', error);
    }
}

async function fetchAllUsers() {
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch('/admin/users', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            return await response.json();
        } else {
            console.error('Failed to fetch users');
            return [];
        }
    } catch (error) {
        console.error('Failed to fetch users:', error);
        return [];
    }
}

function displayUsers(users) {
    const usersList = document.getElementById('usersList');
    usersList.innerHTML = '';

    if (users.length === 0) {
        usersList.innerHTML = '<div class="empty-state">No users found</div>';
        return;
    }

    users.forEach(user => {
        const userItem = document.createElement('div');
        userItem.className = 'user-item';
        userItem.dataset.email = user.email.toLowerCase();

        userItem.innerHTML = `
            <div class="user-info">
                <div class="user-email">${user.email}</div>
                <div class="user-meta">
                    ${user.full_name} • Joined ${formatDate(user.created_at)}
                </div>
            </div>
            <div class="user-actions">
                <span class="user-badge user-badge--${user.is_admin ? 'admin' : 'user'}">${user.is_admin ? 'Admin' : 'User'}</span>
                <span class="user-badge user-badge--${user.is_active ? 'active' : 'inactive'}">${user.is_active ? 'Active' : 'Inactive'}</span>
                ${!user.is_admin ? `
                    <button class="toggle-button toggle-button--danger" onclick="toggleUserStatus('${user.id}', ${!user.is_active})">
                        ${user.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                ` : ''}
            </div>
        `;
        usersList.appendChild(userItem);
    });
}

function filterUsers(searchTerm) {
    const users = document.querySelectorAll('.user-item');
    const term = searchTerm.toLowerCase();

    users.forEach(userItem => {
        const email = userItem.dataset.email;
        if (email.includes(term)) {
            userItem.style.display = 'flex';
        } else {
            userItem.style.display = 'none';
        }
    });
}

async function toggleUserStatus(userId, newStatus) {
    if (!confirm(`Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} this user?`)) {
        return;
    }

    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`/admin/users/${userId}/status?is_active=${newStatus}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            await loadUsers();
        } else {
            const result = await response.json();
            alert(result.detail || 'Failed to update user status');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = 'auth.html';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}
