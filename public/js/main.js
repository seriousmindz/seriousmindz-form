// Accordion functionality
document.addEventListener('DOMContentLoaded', () => {
    initializeAccordion();
    initializeHelpBoxes();
    initializeFormValidation();
    setDefaultDate();
});

function initializeAccordion() {
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const sectionId = header.getAttribute('data-section');
            const content = document.getElementById(sectionId);
            const isActive = header.classList.contains('active');
            
            // Toggle active state
            if (isActive) {
                header.classList.remove('active');
                content.classList.remove('active');
            } else {
                header.classList.add('active');
                content.classList.add('active');
            }
        });
    });
}

function initializeHelpBoxes() {
    const helpToggles = document.querySelectorAll('.help-toggle');
    
    helpToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const helpContent = toggle.nextElementSibling;
            const isActive = toggle.classList.contains('active');
            
            // Toggle active state
            if (isActive) {
                toggle.classList.remove('active');
                helpContent.classList.remove('active');
            } else {
                toggle.classList.add('active');
                helpContent.classList.add('active');
            }
        });
    });
}

function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    const signatureDateField = document.getElementById('signatureDate');
    if (signatureDateField && !signatureDateField.value) {
        signatureDateField.value = today;
    }
}

function initializeFormValidation() {
    const form = document.getElementById('onboardingForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Check if form is valid
        if (!form.checkValidity()) {
            // Find first invalid field and scroll to it
            const firstInvalid = form.querySelector(':invalid');
            if (firstInvalid) {
                firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstInvalid.focus();
                
                // Show validation message
                showNotification('Please fill out all required fields marked with *', 'error');
            }
            return;
        }
        
        // Collect form data
        const formData = collectFormData(form);
        
        // Show submitting state
        form.classList.add('submitting');
        const submitButton = form.querySelector('.submit-button');
        const originalButtonText = submitButton.innerHTML;
        submitButton.innerHTML = '<span>Submitting...</span>';
        
        try {
            // Simulate form submission (replace with actual API call)
            await submitFormData(formData);
            
            // Show success message
            showSuccessMessage();
            form.reset();
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
        } catch (error) {
            console.error('Form submission error:', error);
            showNotification('There was an error submitting the form. Please try again.', 'error');
        } finally {
            form.classList.remove('submitting');
            submitButton.innerHTML = originalButtonText;
        }
    });
    
    // Real-time validation feedback
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', () => {
            if (input.value.trim() === '') {
                input.style.borderColor = 'rgba(255, 77, 77, 0.5)';
            } else {
                input.style.borderColor = '';
            }
        });
    });
}

function collectFormData(form) {
    const formData = new FormData(form);
    const data = {};
    
    // Convert FormData to object
    for (let [key, value] of formData.entries()) {
        if (data[key]) {
            // Handle multiple values (checkboxes)
            if (Array.isArray(data[key])) {
                data[key].push(value);
            } else {
                data[key] = [data[key], value];
            }
        } else {
            data[key] = value;
        }
    }
    
    // Add timestamp
    data.submittedAt = new Date().toISOString();
    
    return data;
}

async function submitFormData(data) {
    try {
        // Send to Supabase Edge Function
        const EDGE_FUNCTION_URL = 'https://bedrtidgvdmxvwhdoqnr.supabase.co/functions/v1/send-onboarding-email';
        
        const response = await fetch(EDGE_FUNCTION_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Email sent successfully:', result);
        return result;
        
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
}



function showSuccessMessage() {
    const form = document.getElementById('onboardingForm');
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <h2 style="margin-bottom: 1rem; font-size: 1.5rem; background: linear-gradient(135deg, #00f0ff, #b000ff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
            Submission Successful!
        </h2>
        <p style="color: var(--text-secondary); font-size: 1rem;">
            Thank you for completing the Seriousmindz AI Client Onboarding Checklist. Your information has been received and our team will be in touch shortly.
        </p>
        <p style="margin-top: 1rem; color: var(--text-secondary); font-size: 0.9rem;">
            A copy of your submission has been logged with timestamp: ${new Date().toLocaleString()}
        </p>
    `;
    
    form.parentNode.insertBefore(successDiv, form);
    
    // Close all accordions
    document.querySelectorAll('.accordion-header.active').forEach(header => {
        header.classList.remove('active');
    });
    document.querySelectorAll('.accordion-content.active').forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove success message after 10 seconds
    setTimeout(() => {
        successDiv.remove();
    }, 10000);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? 'rgba(255, 77, 77, 0.9)' : 'rgba(0, 240, 255, 0.9)'};
        color: #fff;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        max-width: 400px;
        animation: slideIn 0.3s ease;
        font-weight: 500;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Conditional field visibility
document.addEventListener('change', (e) => {
    // Show/hide "Other" input fields based on radio selection
    if (e.target.type === 'radio') {
        const name = e.target.name;
        const value = e.target.value;
        
        // Handle registrar "Other" field
        if (name === 'registrar') {
            const otherField = document.getElementById('registrarOther');
            if (value === 'Other') {
                otherField.required = true;
                otherField.parentElement.style.display = 'flex';
            } else {
                otherField.required = false;
                otherField.value = '';
            }
        }
        
        // Handle DNS provider "Other" field
        if (name === 'dnsProvider') {
            const otherField = document.getElementById('dnsProviderOther');
            if (value === 'Other') {
                otherField.parentElement.style.display = 'flex';
            }
        }
    }
});

// Expand all sections button (for testing/debugging)
function expandAllSections() {
    document.querySelectorAll('.accordion-header').forEach(header => {
        header.classList.add('active');
    });
    document.querySelectorAll('.accordion-content').forEach(content => {
        content.classList.add('active');
    });
}

// Collapse all sections
function collapseAllSections() {
    document.querySelectorAll('.accordion-header').forEach(header => {
        header.classList.remove('active');
    });
    document.querySelectorAll('.accordion-content').forEach(content => {
        content.classList.remove('active');
    });
}

// Add smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// Auto-save to localStorage (optional feature)
let autoSaveInterval;
function enableAutoSave() {
    const form = document.getElementById('onboardingForm');
    
    autoSaveInterval = setInterval(() => {
        const formData = collectFormData(form);
        localStorage.setItem('onboarding_autosave', JSON.stringify(formData));
        console.log('Form auto-saved');
    }, 30000); // Save every 30 seconds
}

function loadAutoSave() {
    const saved = localStorage.getItem('onboarding_autosave');
    if (saved) {
        const data = JSON.parse(saved);
        const form = document.getElementById('onboardingForm');
        
        Object.keys(data).forEach(key => {
            const field = form.elements[key];
            if (field) {
                if (field.type === 'radio' || field.type === 'checkbox') {
                    const option = form.querySelector(`input[name="${key}"][value="${data[key]}"]`);
                    if (option) option.checked = true;
                } else {
                    field.value = data[key];
                }
            }
        });
        
        console.log('Auto-saved data restored');
    }
}

// Clear auto-save after successful submission
function clearAutoSave() {
    localStorage.removeItem('onboarding_autosave');
    if (autoSaveInterval) {
        clearInterval(autoSaveInterval);
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + S to save (prevent default and trigger form validation)
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        const form = document.getElementById('onboardingForm');
        if (form) {
            const submitButton = form.querySelector('.submit-button');
            if (submitButton) {
                submitButton.click();
            }
        }
    }
});
