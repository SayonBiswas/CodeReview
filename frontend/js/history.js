async function loadHistory() {
    const clientId = localStorage.getItem('clientId');
    const patternsList = document.getElementById('patternsList');

    if (!clientId) {
        patternsList.textContent = 'No history yet. Complete a review and your patterns will appear here.';
        patternsList.className = 'empty-state';
        return;
    }

    try {
        const response = await fetch('/history', {
            headers: {
                'X-Client-ID': clientId
            }
        });

        if (response.ok) {
            const data = await response.json();
            renderPatterns(data.patterns);
        } else {
            patternsList.textContent = 'We couldn\'t load your review history. Please try again.';
            patternsList.className = 'empty-state';
        }
    } catch (error) {
        patternsList.textContent = 'We couldn\'t load your review history. Please check your connection.';
        patternsList.className = 'empty-state';
    }
}

function renderPatterns(patterns) {
    const container = document.getElementById('patternsList');

    console.log('Patterns received:', patterns);

    if (!patterns || patterns.length === 0) {
        container.textContent = 'No recurring patterns found yet — nice work. Keep reviewing to build your learning trail.';
        container.className = 'empty-state';
        return;
    }

    container.innerHTML = '';
    container.className = '';

    patterns.forEach((pattern, index) => {
        console.log(`Rendering pattern ${index}:`, pattern);

        const article = document.createElement('article');
        article.className = 'pattern-card';

        // Header with title and count
        const header = document.createElement('div');
        header.style.display = 'flex';
        header.style.justifyContent = 'space-between';
        header.style.alignItems = 'center';
        header.style.gap = '16px';
        header.style.marginBottom = '12px';

        const leftDiv = document.createElement('div');
        const title = document.createElement('h3');
        title.style.fontWeight = '700';
        title.style.fontSize = '18px';
        title.style.margin = '0 0 4px 0';
        title.textContent = pattern.title || pattern.pattern_type;
        leftDiv.appendChild(title);

        const meta = document.createElement('p');
        meta.style.color = 'var(--on-surface-variant)';
        meta.style.fontSize = '13px';
        meta.style.margin = '0';
        const lastSeen = new Date(pattern.last_seen).toLocaleString();
        meta.textContent = `${pattern.language} · Last seen ${lastSeen}`;
        leftDiv.appendChild(meta);

        header.appendChild(leftDiv);

        const rightDiv = document.createElement('div');
        rightDiv.style.textAlign = 'right';

        const count = document.createElement('div');
        count.style.fontSize = '24px';
        count.style.fontWeight = '700';
        count.style.color = 'var(--primary)';
        count.textContent = pattern.occurrence_count;
        rightDiv.appendChild(count);

        const label = document.createElement('div');
        label.style.color = 'var(--on-surface-variant)';
        label.style.fontSize = '13px';
        label.textContent = 'occurrences';
        rightDiv.appendChild(label);

        header.appendChild(rightDiv);
        article.appendChild(header);

        // Description
        if (pattern.description) {
            const descDiv = document.createElement('div');
            descDiv.style.marginBottom = '12px';
            descDiv.style.padding = '12px';
            descDiv.style.background = 'var(--surface-low)';
            descDiv.style.borderRadius = '8px';
            descDiv.style.borderLeft = '4px solid var(--primary)';

            const descLabel = document.createElement('strong');
            descLabel.style.display = 'block';
            descLabel.style.marginBottom = '4px';
            descLabel.style.color = 'var(--on-surface)';
            descLabel.textContent = 'Description:';
            descDiv.appendChild(descLabel);

            const descText = document.createElement('p');
            descText.style.margin = '0';
            descText.style.color = 'var(--on-surface-variant)';
            descText.style.fontSize = '14px';
            descText.textContent = pattern.description;
            descDiv.appendChild(descText);

            article.appendChild(descDiv);
        }

        // Fix
        if (pattern.fix) {
            const fixDiv = document.createElement('div');
            fixDiv.style.padding = '12px';
            fixDiv.style.background = 'var(--secondary-container)';
            fixDiv.style.borderRadius = '8px';
            fixDiv.style.borderLeft = '4px solid var(--secondary)';

            const fixLabel = document.createElement('strong');
            fixLabel.style.display = 'block';
            fixLabel.style.marginBottom = '4px';
            fixLabel.style.color = 'var(--on-secondary-container)';
            fixLabel.textContent = 'Suggested fix:';
            fixDiv.appendChild(fixLabel);

            const fixText = document.createElement('p');
            fixText.style.margin = '0';
            fixText.style.color = 'var(--on-secondary-container)';
            fixText.style.fontSize = '14px';
            fixText.textContent = pattern.fix;
            fixDiv.appendChild(fixText);

            article.appendChild(fixDiv);
        }

        container.appendChild(article);
    });
}

document.addEventListener('DOMContentLoaded', loadHistory);
