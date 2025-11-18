// ...existing code...
const form = document.getElementById('surveyForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const ageInput = document.getElementById('age');
const consentInput = document.getElementById('consent');
const commentsInput = document.getElementById('comments');
const responsesList = document.getElementById('responsesList');
const downloadBtn = document.getElementById('downloadBtn');
const clearBtn = document.getElementById('clearBtn');

const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const ageError = document.getElementById('ageError');
const consentError = document.getElementById('consentError');

const STORAGE_KEY = 'surveyResponses';

function loadResponses() {
    const raw = localStorage.getItem(STORAGE_KEY);
    try {
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveResponses(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list, null, 2));
}

function renderResponses() {
    const list = loadResponses();
    responsesList.innerHTML = '';
    if (!list.length) {
        responsesList.innerHTML = '<div class="response-item">No responses yet</div>';
        return;
    }
    list.slice().reverse().forEach(r => {
        const el = document.createElement('div');
        el.className = 'response-item';
        el.innerHTML = `
            <strong>${escapeHtml(r.name || 'Anonymous')}</strong>
            <small class="meta">${new Date(r.timestamp).toLocaleString()} — Rating: ${r.rating || 'n/a'}</small>
            <div>${r.comments ? escapeHtml(r.comments) : '<em>No comments</em>'}</div>
            <small class="meta">Topics: ${r.topics.length ? escapeHtml(r.topics.join(', ')) : '—'}</small>
            <small class="meta">Age: ${r.age || '—'} · Email: ${r.email || '—'}</small>
        `;
        responsesList.appendChild(el);
    });
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function validateEmail(value) {
    if (!value) return true; // optional
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(value);
}

function validateForm() {
    let ok = true;
    nameError.textContent = '';
    emailError.textContent = '';
    ageError.textContent = '';
    consentError.textContent = '';

    if (!nameInput.value.trim()) {
        nameError.textContent = 'Name is required.';
        ok = false;
    }

    if (emailInput.value && !validateEmail(emailInput.value)) {
        emailError.textContent = 'Email looks invalid.';
        ok = false;
    }

    if (ageInput.value) {
        const age = Number(ageInput.value);
        if (Number.isNaN(age) || age < 0 || age > 120) {
            ageError.textContent = 'Enter a valid age (0-120).';
            ok = false;
        }
    }

    if (!consentInput.checked) {
        consentError.textContent = 'You must agree to save your response locally.';
        ok = false;
    }

    return ok;
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const topics = Array.from(document.querySelectorAll('.choices input[type="checkbox"]:checked'))
        .map(i => i.value);

    const ratingInput = document.querySelector('input[name="rate"]:checked');
    const response = {
        id: Date.now().toString(36),
        timestamp: Date.now(),
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        age: ageInput.value ? Number(ageInput.value) : null,
        rating: ratingInput ? ratingInput.value : null,
        topics,
        comments: commentsInput.value.trim()
    };

    const list = loadResponses();
    list.push(response);
    saveResponses(list);
    renderResponses();

    // quick feedback and reset non-required fields
    form.reset();
    // preserve default rating (last radio is checked by HTML)
    document.querySelector('input[name="rate"][value="5"]').checked = true;
});

downloadBtn.addEventListener('click', () => {
    const list = loadResponses();
    const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `survey-responses-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
});

clearBtn.addEventListener('click', () => {
    if (!confirm('Clear all saved responses? This cannot be undone.')) return;
    localStorage.removeItem(STORAGE_KEY);
    renderResponses();
});

// initial render
renderResponses();
// ...existing code...