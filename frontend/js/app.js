let clientId = localStorage.getItem('clientId');
if (!clientId) {
    clientId = crypto.randomUUID();
    localStorage.setItem('clientId', clientId);
}

// Check if this is a rescan
const parentSessionId = sessionStorage.getItem('parentSessionId');
if (parentSessionId) {
    const lastCode = sessionStorage.getItem('lastCode');
    const lastLanguage = sessionStorage.getItem('lastLanguage');
    const lastReviewType = sessionStorage.getItem('lastReviewType');
    const lastRequirements = sessionStorage.getItem('lastRequirements');
    const lastScanDate = sessionStorage.getItem('lastScanDate');

    if (lastCode) {
        document.getElementById('code').value = lastCode;
    }
    if (lastLanguage) {
        document.getElementById('language').value = lastLanguage;
    }
    if (lastReviewType) {
        document.getElementById('reviewType').value = lastReviewType;
        // Update the segmented control
        const modeOptions = document.querySelectorAll('.mode-option');
        modeOptions.forEach(option => {
            option.classList.toggle('active', option.dataset.reviewType === lastReviewType);
        });
    }
    if (lastRequirements) {
        document.getElementById('requirements').value = lastRequirements;
    }
    if (lastScanDate) {
        document.getElementById('rescanDate').textContent = lastScanDate;
        document.getElementById('rescanBanner').classList.remove('hidden');
        // Lock language in rescan mode
        document.getElementById('language').disabled = true;
    }
}

const codeInput = document.getElementById('code');
const languageSelect = document.getElementById('language');
const editorLanguage = document.getElementById('editorLanguage');
const charCount = document.getElementById('charCount');
const reviewTypeSelect = document.getElementById('reviewType');
const modeOptions = document.querySelectorAll('.mode-option');
const scanBtn = document.getElementById('scanBtn');
const languageNote = document.getElementById('languageNote');
const dependencies = document.querySelector('.dependencies');

function updateCodeStats() {
    const value = codeInput.value;
    const length = value.length;
    charCount.textContent = `${length.toLocaleString()} / 50,000`;

    // Disable button below 10 characters
    if (length < 10) {
        scanBtn.disabled = true;
    } else {
        scanBtn.disabled = false;
    }
}

function updateEditorLanguage() {
    const lang = languageSelect.value;
    editorLanguage.textContent = lang.toUpperCase();

    // Show language note for JavaScript and HTML
    if (lang === 'javascript' || lang === 'html') {
        languageNote.classList.remove('hidden');
        dependencies.classList.add('hidden');
    } else {
        languageNote.classList.add('hidden');
        dependencies.classList.remove('hidden');
    }
}

function selectReviewType(type) {
    reviewTypeSelect.value = type;
    modeOptions.forEach(option => option.classList.toggle('active', option.dataset.reviewType === type));
}

modeOptions.forEach(option => option.addEventListener('click', () => selectReviewType(option.dataset.reviewType)));
codeInput.addEventListener('input', updateCodeStats);
languageSelect.addEventListener('change', updateEditorLanguage);

document.getElementById('clearBtn').addEventListener('click', () => {
    codeInput.value = '';
    updateCodeStats();
    codeInput.focus();
});

document.getElementById('pasteBtn').addEventListener('click', async () => {
    try {
        const text = await navigator.clipboard.readText();
        codeInput.value = text;
        updateCodeStats();
        codeInput.focus();
    } catch (err) {
        alert('Failed to paste from clipboard. Please paste manually.');
    }
});

document.getElementById('sampleBtn').addEventListener('click', () => {
    const samples = {
        python: "def get_user(user_id):\n    query = f\"SELECT * FROM users WHERE id = {user_id}\"\n    return database.execute(query).fetchone()",
        javascript: "async function getUser(id) {\n  const response = await fetch('/api/users/' + id);\n  return response.json();\n}",
        html: "<main>\n  <img src=\"profile.png\">\n  <button onclick=\"save()\">Save</button>\n</main>"
    };
    codeInput.value = samples[languageSelect.value];
    updateCodeStats();
    codeInput.focus();
});

codeInput.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        if (!scanBtn.disabled) {
            document.getElementById('scanBtn').click();
        }
    }
});

updateCodeStats();
updateEditorLanguage();

document.getElementById('scanBtn').addEventListener('click', async () => {
    const code = document.getElementById('code').value;
    const language = document.getElementById('language').value;
    const reviewType = document.getElementById('reviewType').value;
    const requirements = document.getElementById('requirements').value;

    const errorDiv = document.getElementById('error');
    const loadingDiv = document.getElementById('loading');
    const scanBtn = document.getElementById('scanBtn');

    // Validation
    if (!code.trim()) {
        errorDiv.textContent = 'Paste at least a few lines of code.';
        errorDiv.classList.remove('hidden');
        codeInput.focus();
        return;
    }

    if (code.length < 10) {
        errorDiv.textContent = 'Paste at least a few lines of code.';
        errorDiv.classList.remove('hidden');
        codeInput.focus();
        return;
    }

    if (code.length > 50000) {
        errorDiv.textContent = 'That\'s over 50,000 characters. Try a smaller file.';
        errorDiv.classList.remove('hidden');
        codeInput.focus();
        return;
    }

    if (requirements && requirements.length > 10000) {
        errorDiv.textContent = 'requirements.txt is too long.';
        errorDiv.classList.remove('hidden');
        return;
    }

    errorDiv.classList.add('hidden');
    loadingDiv.classList.remove('hidden');
    scanBtn.disabled = true;

    try {
        const requestBody = {
            code,
            language,
            review_type: reviewType,
            requirements: requirements || undefined
        };

        const currentParentId = sessionStorage.getItem('parentSessionId');
        if (currentParentId) {
            requestBody.parent_session_id = currentParentId;
            sessionStorage.removeItem('parentSessionId');
            sessionStorage.removeItem('lastScanDate');
        }

        const response = await fetch('/scan', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Client-ID': clientId
            },
            body: JSON.stringify(requestBody)
        });

        if (response.ok) {
            const data = await response.json();
            sessionStorage.setItem('currentSession', JSON.stringify(data));
            sessionStorage.setItem('lastCode', code);
            sessionStorage.setItem('lastLanguage', language);
            sessionStorage.setItem('lastReviewType', reviewType);
            sessionStorage.setItem('lastRequirements', requirements || '');
            sessionStorage.setItem('lastScanDate', new Date().toLocaleString());
            window.location.href = 'review.html';
        } else {
            const errorData = await response.json();
            errorDiv.textContent = errorData.detail || 'Scan failed';
            errorDiv.classList.remove('hidden');
        }
    } catch (error) {
        errorDiv.textContent = 'Network error. Please try again.';
        errorDiv.classList.remove('hidden');
    } finally {
        loadingDiv.classList.add('hidden');
        scanBtn.disabled = false;
    }
});
