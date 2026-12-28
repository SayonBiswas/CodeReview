const clientId = localStorage.getItem('clientId');
let sessionData = null;

// Check for session in URL parameter first, then sessionStorage
const urlParams = new URLSearchParams(window.location.search);
const sessionId = urlParams.get('session');

if (sessionId) {
    // Load session from API using session ID
    loadSessionById(sessionId);
} else {
    sessionData = JSON.parse(sessionStorage.getItem('currentSession'));
    if (!sessionData) {
        window.location.href = 'index.html';
    } else {
        initializeReview();
    }
}

let itemIds = {};
let activeFilters = {
    severity: [],
    status: 'all',
    search: ''
};

async function loadSessionById(sessionId) {
    try {
        const response = await fetch(`/session/${sessionId}`, {
            headers: {
                'X-Client-ID': clientId
            }
        });

        if (response.ok) {
            sessionData = await response.json();
            sessionStorage.setItem('currentSession', JSON.stringify(sessionData));
            initializeReview();
        } else {
            showError('This review doesn\'t exist or belongs to another browser.');
        }
    } catch (error) {
        showError('Failed to load review. Please try again.');
    }
}

function showError(message) {
    const findingsList = document.getElementById('findingsList');
    findingsList.textContent = message;
    findingsList.className = 'empty-state';
}

async function loadSessionDetails() {
    if (!sessionData) return;

    try {
        const response = await fetch(`/session/${sessionData.session_id}`, {
            headers: {
                'X-Client-ID': clientId
            }
        });

        if (response.ok) {
            const data = await response.json();
            data.findings.forEach(f => {
                itemIds[`${f.category}_${f.title}`] = f.id;
            });
        }
    } catch (error) {
        console.error('Failed to load session details');
    }
}

function createSeverityBadge(severity) {
    const badge = document.createElement('span');
    badge.className = `severity-badge severity-badge--${severity.toLowerCase()}`;
    badge.textContent = severity;
    return badge;
}

function createFindingCard(finding, index) {
    const card = document.createElement('div');
    card.className = 'finding-card';
    card.dataset.index = index;

    // Header
    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'flex-start';
    header.style.marginBottom = '8px';

    const severityBadge = createSeverityBadge(finding.severity);
    header.appendChild(severityBadge);

    const lineSpan = document.createElement('span');
    lineSpan.style.color = 'var(--on-surface-variant)';
    lineSpan.style.fontSize = '13px';
    lineSpan.textContent = `Line ${finding.line_no || 'N/A'}`;
    header.appendChild(lineSpan);

    card.appendChild(header);

    // Title
    const title = document.createElement('h3');
    title.textContent = finding.title;
    card.appendChild(title);

    // Description
    const desc = document.createElement('p');
    desc.style.color = 'var(--on-surface-variant)';
    desc.style.fontSize = '14px';
    desc.style.marginBottom = '8px';
    desc.textContent = finding.description;
    card.appendChild(desc);

    // Fix
    const fixLabel = document.createElement('p');
    fixLabel.style.color = 'var(--on-surface-variant)';
    fixLabel.style.fontSize = '14px';
    fixLabel.style.marginBottom = '8px';
    const fixStrong = document.createElement('strong');
    fixStrong.textContent = 'Fix: ';
    fixLabel.appendChild(fixStrong);
    fixLabel.appendChild(document.createTextNode(finding.fix));
    card.appendChild(fixLabel);

    // AI Explanation
    if (finding.ai_explanation) {
        const aiBox = document.createElement('div');
        aiBox.className = 'ai-explanation';
        const aiTitle = document.createElement('strong');
        aiTitle.textContent = 'AI Explanation:';
        aiBox.appendChild(aiTitle);
        const aiText = document.createElement('p');
        aiText.style.margin = '8px 0 0 0';
        aiText.textContent = finding.ai_explanation;
        aiBox.appendChild(aiText);
        card.appendChild(aiBox);
    }

    // Fix Code
    if (finding.fix_code) {
        const fixBox = document.createElement('div');
        fixBox.className = 'fix-code';
        const fixTitle = document.createElement('strong');
        fixTitle.textContent = 'Code Fix:';
        fixBox.appendChild(fixTitle);
        const pre = document.createElement('pre');
        pre.style.color = 'var(--on-code)';
        pre.style.fontSize = '13px';
        pre.style.lineHeight = '1.65';
        pre.style.overflowX = 'auto';
        pre.style.margin = '0';
        const code = document.createElement('code');
        code.textContent = finding.fix_code;
        pre.appendChild(code);
        fixBox.appendChild(pre);
        card.appendChild(fixBox);
    }

    // Status select
    const statusDiv = document.createElement('div');
    statusDiv.style.marginTop = '12px';
    const statusSelect = document.createElement('select');
    statusSelect.className = 'status-select';
    statusSelect.setAttribute('aria-label', `Status for ${finding.title}`);

    const statuses = [
        { value: 'open', label: 'Open' },
        { value: 'acknowledged', label: 'Acknowledged' },
        { value: 'in_progress', label: 'In Progress' },
        { value: 'resolved', label: 'Resolved' },
        { value: 'ignored', label: 'Ignored' }
    ];

    statuses.forEach(status => {
        const option = document.createElement('option');
        option.value = status.value;
        option.textContent = status.label;
        if (finding.status === status.value) {
            option.selected = true;
        }
        statusSelect.appendChild(option);
    });

    statusSelect.addEventListener('change', () => updateStatus(index, statusSelect.value));
    statusDiv.appendChild(statusSelect);
    card.appendChild(statusDiv);

    return card;
}

function renderReview() {
    if (!sessionData) return;

    document.getElementById('score').textContent = sessionData.overall_score;
    document.getElementById('grade').textContent = sessionData.grade;
    document.getElementById('totalFindings').textContent = sessionData.findings.length;
    document.getElementById('aiStatus').textContent = sessionData.ai_status;

    // Update progress
    const resolvedCount = sessionData.findings.filter(f => f.status === 'resolved').length;
    document.getElementById('progressText').textContent = `${resolvedCount} of ${sessionData.findings.length} resolved`;

    if (sessionData.comparison) {
        document.getElementById('comparison').classList.remove('hidden');
        document.getElementById('resolvedCount').textContent = sessionData.comparison.resolved.length;
        document.getElementById('stillOpenCount').textContent = sessionData.comparison.still_open.length;
        document.getElementById('newCount').textContent = sessionData.comparison.new.length;
    }

    renderFilteredFindings();
}

function filterFindings(findings) {
    return findings.filter(finding => {
        // Severity filter
        if (activeFilters.severity.length > 0 && !activeFilters.severity.includes(finding.severity)) {
            return false;
        }

        // Status filter
        if (activeFilters.status !== 'all' && finding.status !== activeFilters.status) {
            return false;
        }

        // Search filter
        if (activeFilters.search) {
            const searchLower = activeFilters.search.toLowerCase();
            const titleMatch = finding.title.toLowerCase().includes(searchLower);
            const descMatch = finding.description.toLowerCase().includes(searchLower);
            const categoryMatch = finding.category.toLowerCase().includes(searchLower);
            if (!titleMatch && !descMatch && !categoryMatch) {
                return false;
            }
        }

        return true;
    });
}

function renderFilteredFindings() {
    const findingsList = document.getElementById('findingsList');
    findingsList.innerHTML = '';

    const filteredFindings = filterFindings(sessionData.findings);

    if (filteredFindings.length === 0) {
        findingsList.textContent = 'No findings match your filters.';
        findingsList.className = 'empty-state';
        return;
    }

    findingsList.className = '';

    filteredFindings.forEach((finding, index) => {
        const originalIndex = sessionData.findings.indexOf(finding);
        const card = createFindingCard(finding, originalIndex);
        findingsList.appendChild(card);
    });
}

async function updateStatus(index, status) {
    const finding = sessionData.findings[index];
    const key = `${finding.category}_${finding.title}`;
    const itemId = itemIds[key];

    if (!itemId) {
        alert('Unable to update status - item ID not found');
        return;
    }

    try {
        const response = await fetch(`/issue/${itemId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'X-Client-ID': clientId
            },
            body: JSON.stringify({ status })
        });

        if (!response.ok) {
            alert('Failed to update status');
        } else {
            finding.status = status;
            // Update progress
            const resolvedCount = sessionData.findings.filter(f => f.status === 'resolved').length;
            document.getElementById('progressText').textContent = `${resolvedCount} of ${sessionData.findings.length} resolved`;
            // Re-render if status filter is active
            if (activeFilters.status !== 'all') {
                renderFilteredFindings();
            }
        }
    } catch (error) {
        alert('Error updating status');
    }
}

document.getElementById('downloadPdf').addEventListener('click', async () => {
    if (!sessionData) return;

    try {
        const response = await fetch(`/report/${sessionData.session_id}/pdf`, {
            headers: {
                'X-Client-ID': clientId
            }
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `report_${sessionData.session_id}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } else {
            alert('Failed to download PDF');
        }
    } catch (error) {
        alert('Error downloading PDF');
    }
});

document.getElementById('rescanBtn').addEventListener('click', () => {
    if (!sessionData) return;
    sessionStorage.setItem('parentSessionId', sessionData.session_id);
    window.location.href = 'index.html';
});

function initializeReview() {
    loadSessionDetails().then(() => {
        renderReview();
        setupFilters();
    });
}

function setupFilters() {
    // Severity filter buttons
    const severityButtons = document.querySelectorAll('[data-filter-severity]');
    severityButtons.forEach(button => {
        // Start with all buttons at 50% opacity (unselected)
        button.style.opacity = '0.5';

        button.addEventListener('click', () => {
            const severity = button.dataset.filterSeverity;
            const index = activeFilters.severity.indexOf(severity);

            if (index > -1) {
                activeFilters.severity.splice(index, 1);
                button.style.opacity = '0.5';
            } else {
                activeFilters.severity.push(severity);
                button.style.opacity = '1';
            }

            renderFilteredFindings();
        });
    });

    // Status filter
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', (e) => {
            activeFilters.status = e.target.value;
            renderFilteredFindings();
        });
    }

    // Search filter
    const searchFilter = document.getElementById('searchFilter');
    if (searchFilter) {
        searchFilter.addEventListener('input', (e) => {
            activeFilters.search = e.target.value;
            renderFilteredFindings();
        });
    }
}
