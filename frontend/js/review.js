const clientId = localStorage.getItem('clientId');
let sessionData = null;
let activeFilters = {
    severity: [],
    status: 'all',
    search: ''
};
let currentFinding = null;
let conversationHistory = [];
let messagesRemaining = 5;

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

async function loadSessionById(sessionId) {
    try {
        const response = await fetch(`/session/${sessionId}`, {
            headers: {
                'X-Client-ID': clientId
            }
        });

        if (response.ok) {
            sessionData = await response.json();
            sessionData.session_id = sessionData.id;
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

    // Ask AI button
    const askAiBtn = document.createElement('button');
    askAiBtn.className = 'ask-ai-button';
    askAiBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        Ask AI
    `;
    askAiBtn.addEventListener('click', () => openChat(finding, index));
    card.appendChild(askAiBtn);

    return card;
}

function updateProgress() {
    const resolvedCount = sessionData.findings.filter(f => f.status === 'resolved').length;
    document.getElementById('progressText').textContent = `${resolvedCount} of ${sessionData.findings.length} resolved`;
}

function renderReview() {
    if (!sessionData) return;

    document.getElementById('score').textContent = sessionData.overall_score;
    document.getElementById('grade').textContent = sessionData.grade;
    document.getElementById('totalFindings').textContent = sessionData.findings.length;
    // /session does not return ai_status
    document.getElementById('aiStatus').textContent = sessionData.ai_status || '—';

    updateProgress();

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

    filteredFindings.forEach(finding => {
        const originalIndex = sessionData.findings.indexOf(finding);
        findingsList.appendChild(createFindingCard(finding, originalIndex));
    });
}

async function updateStatus(index, status) {
    const finding = sessionData.findings[index];
    const itemId = finding.id;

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
            sessionStorage.setItem('currentSession', JSON.stringify(sessionData));
            updateProgress();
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
    renderReview();
    setupFilters();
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

    // Chat panel event listeners
    document.getElementById('closeChatBtn').addEventListener('click', closeChat);
    document.getElementById('sendChatBtn').addEventListener('click', sendMessage);
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Quick question buttons
    document.querySelectorAll('.quick-question-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const question = btn.dataset.question;
            document.getElementById('chatInput').value = question;
            sendMessage();
        });
    });
}

function openChat(finding, index) {
    currentFinding = finding;
    currentFinding.index = index;
    conversationHistory = [];

    document.getElementById('chatFindingTitle').textContent = finding.title;
    document.getElementById('chatPanel').classList.remove('hidden');

    // Reset chat messages
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = `
        <div class="chat-message chat-message--ai">
            <div class="chat-message-content">
                <p>Hi! I'm here to help you understand this finding. Ask me anything about the issue, or try one of these quick questions:</p>
            </div>
        </div>
        <div id="quickQuestions" class="quick-questions">
            <button class="quick-question-btn" data-question="Why is this a security issue?">Why is this a security issue?</button>
            <button class="quick-question-btn" data-question="Can you explain the fix in simpler terms?">Explain the fix simply</button>
            <button class="quick-question-btn" data-question="What happens if I don't fix this?">What if I don't fix it?</button>
            <button class="quick-question-btn" data-question="Show me an example of the correct code">Show correct code example</button>
        </div>
    `;

    // Re-attach quick question listeners
    document.querySelectorAll('.quick-question-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const question = btn.dataset.question;
            document.getElementById('chatInput').value = question;
            sendMessage();
        });
    });

    // Reset message counter
    document.getElementById('messagesRemaining').textContent = messagesRemaining;
}

function closeChat() {
    document.getElementById('chatPanel').classList.add('hidden');
    currentFinding = null;
    conversationHistory = [];
}

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();

    if (!message || !currentFinding || messagesRemaining <= 0) {
        return;
    }

    // Add user message to UI
    addMessageToUI(message, 'user');
    conversationHistory.push({ role: 'user', content: message });
    input.value = '';

    // Disable input while loading
    input.disabled = true;
    document.getElementById('sendChatBtn').disabled = true;

    // Add skeleton loader
    const skeletonId = addSkeletonLoader();

    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Client-ID': clientId
            },
            body: JSON.stringify({
                session_id: sessionData.session_id,
                finding_id: currentFinding.id,
                message: message,
                conversation_history: conversationHistory
            })
        });

        // Remove skeleton loader
        removeSkeletonLoader(skeletonId);

        if (response.ok) {
            const data = await response.json();
            addMessageToUI(data.response, 'ai');
            conversationHistory.push({ role: 'assistant', content: data.response });
            messagesRemaining = data.remaining_messages;
            document.getElementById('messagesRemaining').textContent = messagesRemaining;

            // Hide quick questions after first message
            const quickQuestions = document.getElementById('quickQuestions');
            if (quickQuestions) {
                quickQuestions.remove();
            }
        } else {
            const error = await response.json();
            addMessageToUI(`Error: ${error.detail || 'Failed to get response'}`, 'ai');
        }
    } catch (error) {
        removeSkeletonLoader(skeletonId);
        addMessageToUI('Error: Failed to connect to server', 'ai');
    } finally {
        input.disabled = false;
        document.getElementById('sendChatBtn').disabled = false;
        input.focus();
    }
}

function addSkeletonLoader() {
    const chatMessages = document.getElementById('chatMessages');
    const skeletonId = 'skeleton-' + Date.now();

    const skeletonDiv = document.createElement('div');
    skeletonDiv.id = skeletonId;
    skeletonDiv.className = 'chat-skeleton';

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'chat-skeleton-bubble';

    // Add random skeleton lines
    const lines = [
        { class: 'long' },
        { class: 'medium' },
        { class: 'short' },
        { class: 'medium' }
    ];

    lines.forEach(line => {
        const lineDiv = document.createElement('div');
        lineDiv.className = `chat-skeleton-line ${line.class}`;
        bubbleDiv.appendChild(lineDiv);
    });

    skeletonDiv.appendChild(bubbleDiv);
    chatMessages.appendChild(skeletonDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return skeletonId;
}

function removeSkeletonLoader(skeletonId) {
    const skeleton = document.getElementById(skeletonId);
    if (skeleton) {
        skeleton.remove();
    }
}

function addMessageToUI(message, type) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message chat-message--${type}`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'chat-message-content';

    // Handle multi-line messages
    const paragraphs = message.split('\n').filter(p => p.trim());
    paragraphs.forEach(p => {
        const pElement = document.createElement('p');
        pElement.textContent = p;
        contentDiv.appendChild(pElement);
    });

    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}