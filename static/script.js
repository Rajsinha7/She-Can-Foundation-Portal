/**
 * SHE CAN FOUNDATION - CONTACT & INTERNSHIP REGISTRATION PORTAL
 * Client-side script containing visual flow, validation, and dashboard logic.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Systems
    initThemeManager();
    initRegistrationForm();
    initAdminDashboard();
});

/* ==========================================================================
   1. THEME MANAGER (Light / Dark Mode Persistence)
   ========================================================================== */
function initThemeManager() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;

    // Check saved theme or system preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Set initial theme
    const currentTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', currentTheme);

    // Toggle button click listener
    themeToggleBtn.addEventListener('click', () => {
        const theme = document.documentElement.getAttribute('data-theme');
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        showToast(
            'Theme Updated', 
            `Switched to ${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)} Mode.`, 
            'success'
        );
    });
}

/* ==========================================================================
   2. TOAST NOTIFICATION SYSTEM
   ========================================================================== */
function showToast(title, message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    // Create Toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'alert');

    // SVG icons based on type
    const checkIcon = `
        <svg class="toast-icon" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
    `;
    const errorIcon = `
        <svg class="toast-icon" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>
    `;
    const icon = type === 'success' ? checkIcon : errorIcon;

    toast.innerHTML = `
        ${icon}
        <div class="toast-body">
            <div class="toast-title">${title}</div>
            <div class="toast-desc">${message}</div>
        </div>
        <button class="toast-close" aria-label="Close alert">
            <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>
    `;

    // Append to container
    container.appendChild(toast);

    // Trigger animation frame for CSS transition
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    // Auto close timer
    const autoCloseTimer = setTimeout(() => {
        closeToast(toast);
    }, 5000);

    // Close button handler
    toast.querySelector('.toast-close').addEventListener('click', () => {
        clearTimeout(autoCloseTimer);
        closeToast(toast);
    });
}

function closeToast(toast) {
    toast.classList.remove('show');
    toast.addEventListener('transitionend', () => {
        toast.remove();
    });
}

/* ==========================================================================
   3. REGISTRATION FORM VALIDATION & AJAX HANDLER
   ========================================================================== */
function initRegistrationForm() {
    const form = document.getElementById('registration-form');
    if (!form) return;

    const fields = ['fullName', 'email', 'phone', 'message'];
    
    // Live validation on blur & input
    fields.forEach(fieldId => {
        const input = document.getElementById(fieldId);
        if (!input) return;

        ['blur', 'input'].forEach(evtType => {
            input.addEventListener(evtType, () => {
                validateField(fieldId, false);
            });
        });
    });

    // Submit handler
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validate all fields
        let isFormValid = true;
        let firstInvalidInput = null;

        fields.forEach(fieldId => {
            const isValid = validateField(fieldId, true);
            if (!isValid) {
                isFormValid = false;
                if (!firstInvalidInput) {
                    firstInvalidInput = document.getElementById(fieldId);
                }
            }
        });

        // Focus first error field if any
        if (!isFormValid) {
            if (firstInvalidInput) firstInvalidInput.focus();
            showToast('Validation Error', 'Please check the registration details you entered.', 'error');
            return;
        }

        // Set Loading State
        const submitBtn = document.getElementById('submit-btn');
        submitBtn.classList.add('is-loading');
        submitBtn.disabled = true;

        // Get payload
        const payload = {
            fullName: document.getElementById('fullName').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            message: document.getElementById('message').value.trim()
        };

        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.status === 201) {
                // Success
                showToast('Success', data.message, 'success');
                form.reset();
                
                // Clear validation rings/errors
                fields.forEach(fieldId => {
                    const group = document.getElementById(`group-${fieldId}`);
                    if (group) group.classList.remove('has-error');
                });
            } else if (response.status === 400 && data.errors) {
                // Server Side Validation Failure
                showToast('Submission Failed', data.message, 'error');
                
                // Highlight server-provided error messages
                Object.keys(data.errors).forEach(fieldId => {
                    const group = document.getElementById(`group-${fieldId}`);
                    const errorEl = document.getElementById(`error-${fieldId}`);
                    if (group && errorEl) {
                        group.classList.add('has-error');
                        errorEl.querySelector('.error-text').textContent = data.errors[fieldId];
                        errorEl.style.display = 'flex';
                    }
                });
            } else {
                // Generic error from server
                showToast('Database Server Error', data.message || 'Something went wrong.', 'error');
            }
        } catch (error) {
            console.error('Submit Error:', error);
            showToast('Network Connection Lost', 'Could not communicate with the registration API. Please check your network connection.', 'error');
        } finally {
            // Remove Loading State
            submitBtn.classList.remove('is-loading');
            submitBtn.disabled = false;
        }
    });
}

function validateField(fieldId, forceShowError = false) {
    const input = document.getElementById(fieldId);
    const group = document.getElementById(`group-${fieldId}`);
    const errorEl = document.getElementById(`error-${fieldId}`);
    if (!input || !group || !errorEl) return true;

    const val = input.value.trim();
    let isValid = true;
    let errorMessage = '';

    // Field checking logic
    if (fieldId === 'fullName') {
        if (!val) {
            isValid = false;
            errorMessage = 'Full name is required.';
        } else if (val.length < 2) {
            isValid = false;
            errorMessage = 'Full name must contain at least 2 characters.';
        } else if (val.length > 100) {
            isValid = false;
            errorMessage = 'Full name cannot exceed 100 characters.';
        }
    } else if (fieldId === 'email') {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!val) {
            isValid = false;
            errorMessage = 'Email address is required.';
        } else if (!emailRegex.test(val)) {
            isValid = false;
            errorMessage = 'Please enter a valid email address.';
        }
    } else if (fieldId === 'phone') {
        const phoneRegex = /^\+?[\d\s\-()]{7,25}$/;
        const digitCount = (val.match(/\d/g) || []).length;
        if (!val) {
            isValid = false;
            errorMessage = 'Phone number is required.';
        } else if (!phoneRegex.test(val) || digitCount < 7) {
            isValid = false;
            errorMessage = 'Please enter a valid phone number (at least 7 digits).';
        }
    } else if (fieldId === 'message') {
        if (!val) {
            isValid = false;
            errorMessage = 'Internship goals details are required.';
        } else if (val.length < 10) {
            isValid = false;
            errorMessage = 'Please elaborate further (at least 10 characters).';
        } else if (val.length > 1000) {
            isValid = false;
            errorMessage = 'Message cannot exceed 1000 characters.';
        }
    }

    // Toggle error visuals
    if (!isValid) {
        // Highlight on blur or forced submit check
        if (forceShowError || document.activeElement !== input) {
            group.classList.add('has-error');
            errorEl.querySelector('.error-text').textContent = errorMessage;
            errorEl.style.display = 'flex';
        }
    } else {
        group.classList.remove('has-error');
        errorEl.style.display = 'none';
    }

    return isValid;
}

/* ==========================================================================
   4. ADMIN DASHBOARD CONTROL (API Fetching, Rendering & Live Debounced Search)
   ========================================================================== */
function initAdminDashboard() {
    const tbody = document.getElementById('submissions-body');
    if (!tbody) return; // Not on admin page

    const searchInput = document.getElementById('search-input');
    
    // Initial fetch of applications
    fetchSubmissions('');

    // Set up debounced search listeners
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            const query = e.target.value.trim();
            fetchSubmissions(query);
        }, 300));
    }
}

async function fetchSubmissions(query = '') {
    const loadingState = document.getElementById('table-loading');
    const emptyState = document.getElementById('table-empty');
    const tableWrapper = document.getElementById('table-wrapper');
    const tbody = document.getElementById('submissions-body');
    const countBadge = document.getElementById('applications-count');

    // UI state while loading
    if (loadingState) loadingState.style.display = 'block';
    if (emptyState) emptyState.style.display = 'none';
    if (tableWrapper) tableWrapper.style.display = 'none';

    try {
        const url = `/api/submissions?search=${encodeURIComponent(query)}`;
        const response = await fetch(url);
        const data = await response.json();

        if (response.ok && data.success) {
            // Update counter count
            if (countBadge) countBadge.textContent = data.count;
            
            // Clear prior rows
            if (tbody) tbody.innerHTML = '';

            if (data.count === 0) {
                if (loadingState) loadingState.style.display = 'none';
                if (emptyState) emptyState.style.display = 'block';
            } else {
                // Populate rows
                data.submissions.forEach(submission => {
                    const row = document.createElement('tr');
                    
                    // Format Applied Date nicely
                    const formattedDate = formatTimestamp(submission.timestamp);
                    
                    row.innerHTML = `
                        <td class="td-name">${escapeHTML(submission.fullName)}</td>
                        <td>
                            <div style="font-weight: 500;">${escapeHTML(submission.email)}</div>
                            <div style="color: var(--text-muted); font-size: 0.85rem; margin-top: 0.2rem;">${escapeHTML(submission.phone)}</div>
                        </td>
                        <td class="td-msg">${escapeHTML(submission.message)}</td>
                        <td class="td-timestamp">${formattedDate}</td>
                    `;
                    tbody.appendChild(row);
                });

                if (loadingState) loadingState.style.display = 'none';
                if (tableWrapper) tableWrapper.style.display = 'block';
            }
        } else {
            showToast('Fetch Failed', data.message || 'Could not fetch data rows.', 'error');
            if (loadingState) loadingState.style.display = 'none';
            if (emptyState) emptyState.style.display = 'block';
        }
    } catch (error) {
        console.error('Fetch submissions error:', error);
        showToast('Connection Error', 'Failed to communicate with submissions API.', 'error');
        if (loadingState) loadingState.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
    }
}

/* --- UTILITY FUNCTIONS --- */

/**
 * Debounce function to limit execution rate of continuous calls (like typing in input fields).
 */
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

/**
 * Simple HTML sanitizer to block potential XSS injection payloads in table contents.
 */
function escapeHTML(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/**
 * Format SQLite default ISO timestamp into an easily readable local datetime text.
 */
function formatTimestamp(isoString) {
    try {
        // SQLite sends timestamp like YYYY-MM-DD HH:MM:SS in UTC. 
        // JS Date parsing needs proper ISO format or simple replace to prevent invalid date on Safari.
        const t = isoString.split(/[- :]/);
        // SQLite uses 1-indexed month, Date constructor uses 0-indexed month
        const d = new Date(Date.UTC(t[0], t[1] - 1, t[2], t[3], t[4], t[5]));
        
        return d.toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    } catch (e) {
        return isoString; // fallback to raw string in case of parse issues
    }
}
