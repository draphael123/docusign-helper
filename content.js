// DocuSign Tracker - Content Script
// Runs on DocuSign pages to capture document information

(function() {
  'use strict';

  // Prevent multiple injections
  if (window.docusignTrackerInjected) return;
  window.docusignTrackerInjected = true;

  // State
  let captureButton = null;
  let captureModal = null;

  // Initialize
  function init() {
    createCaptureButton();
    createCaptureModal();
  }

  // Create floating capture button
  function createCaptureButton() {
    captureButton = document.createElement('div');
    captureButton.id = 'ds-tracker-btn';
    captureButton.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>Track</span>
    `;
    captureButton.addEventListener('click', openCaptureModal);
    document.body.appendChild(captureButton);
  }

  // Create capture modal
  function createCaptureModal() {
    captureModal = document.createElement('div');
    captureModal.id = 'ds-tracker-modal';
    captureModal.className = 'ds-tracker-hidden';
    captureModal.innerHTML = `
      <div class="ds-tracker-backdrop"></div>
      <div class="ds-tracker-content">
        <div class="ds-tracker-header">
          <h3>Track Document</h3>
          <button class="ds-tracker-close">&times;</button>
        </div>
        <div class="ds-tracker-body">
          <div class="ds-tracker-field">
            <label>Document Name</label>
            <input type="text" id="ds-tracker-name" placeholder="Enter document name">
          </div>
          <div class="ds-tracker-field">
            <label>Envelope ID</label>
            <input type="text" id="ds-tracker-envelope" placeholder="Auto-detected from URL">
          </div>
          <div class="ds-tracker-field">
            <label>Recipients</label>
            <input type="text" id="ds-tracker-recipients" placeholder="e.g. John Doe, Jane Smith">
          </div>
          <div class="ds-tracker-field">
            <label>Status</label>
            <select id="ds-tracker-status">
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="viewed">Viewed</option>
              <option value="signed">Signed</option>
              <option value="completed">Completed</option>
              <option value="voided">Voided</option>
            </select>
          </div>
          <div class="ds-tracker-field">
            <label>Notes (optional)</label>
            <textarea id="ds-tracker-notes" placeholder="Add any notes..."></textarea>
          </div>
        </div>
        <div class="ds-tracker-footer">
          <button class="ds-tracker-btn-cancel">Cancel</button>
          <button class="ds-tracker-btn-save">Save to Tracker</button>
        </div>
      </div>
    `;

    // Bind modal events
    captureModal.querySelector('.ds-tracker-backdrop').addEventListener('click', closeCaptureModal);
    captureModal.querySelector('.ds-tracker-close').addEventListener('click', closeCaptureModal);
    captureModal.querySelector('.ds-tracker-btn-cancel').addEventListener('click', closeCaptureModal);
    captureModal.querySelector('.ds-tracker-btn-save').addEventListener('click', saveDocument);

    document.body.appendChild(captureModal);
  }

  // Auto-detect document information
  function autoDetect() {
    const info = {
      name: '',
      envelopeId: '',
      recipients: '',
      status: 'sent'
    };

    // Try to extract envelope ID from URL
    const url = window.location.href;
    
    // Common DocuSign URL patterns for envelope ID
    const envelopePatterns = [
      /[?&]envelopeId=([a-f0-9-]+)/i,
      /\/envelopes\/([a-f0-9-]+)/i,
      /\/envelope\/([a-f0-9-]+)/i,
      /[?&]ei=([a-f0-9-]+)/i,
      /\/sign\/([a-f0-9-]+)/i
    ];

    for (const pattern of envelopePatterns) {
      const match = url.match(pattern);
      if (match) {
        info.envelopeId = match[1];
        break;
      }
    }

    // Try to extract document name from page
    const titleSelectors = [
      // DocuSign Signing Experience
      '.envelope-title',
      '[data-qa="envelope-name"]',
      '[data-qa="document-title"]',
      '.document-name',
      '.document-title',
      // DocuSign eSignature web app
      '[data-qa="subject-text"]',
      '.subject-text',
      '.envelope-subject',
      // Manage page
      '[data-qa="envelope-subject"]',
      '.envelope-details h1',
      '.envelope-details h2',
      // Generic title detection
      'h1.title',
      '[class*="envelope"] h1',
      '[class*="document"] h1'
    ];

    for (const selector of titleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        info.name = element.textContent.trim();
        break;
      }
    }

    // Fallback: try page title
    if (!info.name) {
      const pageTitle = document.title;
      // Clean up common DocuSign title patterns
      const cleanTitle = pageTitle
        .replace(/DocuSign/gi, '')
        .replace(/- Sign/gi, '')
        .replace(/\|/g, '')
        .replace(/^\s*[-:]\s*/, '')
        .trim();
      if (cleanTitle && cleanTitle.length > 2) {
        info.name = cleanTitle;
      }
    }

    // Try to detect recipients
    const recipientSelectors = [
      '[data-qa="recipient-name"]',
      '[data-qa="signer-name"]',
      '.recipient-name',
      '.signer-name',
      '.recipient-info',
      '[class*="recipient"] .name',
      '[class*="signer"] .name'
    ];

    const recipients = new Set();
    for (const selector of recipientSelectors) {
      const elements = document.querySelectorAll(selector);
      elements.forEach(el => {
        const name = el.textContent.trim();
        if (name && name.length > 1 && name.length < 100) {
          recipients.add(name);
        }
      });
    }
    if (recipients.size > 0) {
      info.recipients = Array.from(recipients).join(', ');
    }

    // Try to detect status
    const statusSelectors = [
      '[data-qa="envelope-status"]',
      '.envelope-status',
      '.status-badge',
      '[class*="status"]'
    ];

    const statusMap = {
      'draft': 'draft',
      'sent': 'sent',
      'delivered': 'sent',
      'viewed': 'viewed',
      'signed': 'signed',
      'completed': 'completed',
      'complete': 'completed',
      'voided': 'voided',
      'void': 'voided',
      'declined': 'voided'
    };

    for (const selector of statusSelectors) {
      const element = document.querySelector(selector);
      if (element) {
        const text = element.textContent.toLowerCase().trim();
        for (const [key, value] of Object.entries(statusMap)) {
          if (text.includes(key)) {
            info.status = value;
            break;
          }
        }
      }
    }

    return info;
  }

  // Open capture modal
  function openCaptureModal() {
    const info = autoDetect();
    
    document.getElementById('ds-tracker-name').value = info.name;
    document.getElementById('ds-tracker-envelope').value = info.envelopeId;
    document.getElementById('ds-tracker-recipients').value = info.recipients;
    document.getElementById('ds-tracker-status').value = info.status;
    document.getElementById('ds-tracker-notes').value = '';
    
    captureModal.classList.remove('ds-tracker-hidden');
    
    // Focus on name field if empty, otherwise the first empty field
    if (!info.name) {
      document.getElementById('ds-tracker-name').focus();
    } else if (!info.recipients) {
      document.getElementById('ds-tracker-recipients').focus();
    }
  }

  // Close capture modal
  function closeCaptureModal() {
    captureModal.classList.add('ds-tracker-hidden');
  }

  // Save document to storage
  async function saveDocument() {
    const name = document.getElementById('ds-tracker-name').value.trim();
    const envelopeId = document.getElementById('ds-tracker-envelope').value.trim();
    const recipients = document.getElementById('ds-tracker-recipients').value.trim();
    const status = document.getElementById('ds-tracker-status').value;
    const notes = document.getElementById('ds-tracker-notes').value.trim();

    // Validate required field
    if (!name) {
      showNotification('Please enter a document name', 'error');
      document.getElementById('ds-tracker-name').focus();
      return;
    }

    // Create document object
    const document_data = {
      id: generateId(),
      name: name,
      envelopeId: envelopeId,
      recipients: recipients,
      status: status,
      notes: notes,
      dateAdded: new Date().toISOString(),
      lastStatusChange: new Date().toISOString(),
      sourceUrl: window.location.href
    };

    try {
      // Get existing documents
      const result = await chrome.storage.local.get(['documents']);
      const documents = result.documents || [];

      // Check for duplicate envelope ID
      if (envelopeId) {
        const existing = documents.find(d => d.envelopeId === envelopeId);
        if (existing) {
          showNotification('Document with this envelope ID already exists', 'error');
          return;
        }
      }

      // Add new document
      documents.push(document_data);
      await chrome.storage.local.set({ documents: documents });

      closeCaptureModal();
      showNotification('Document saved to tracker!', 'success');
    } catch (error) {
      console.error('DocuSign Tracker: Error saving document', error);
      showNotification('Error saving document', 'error');
    }
  }

  // Generate unique ID
  function generateId() {
    return 'doc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Show notification
  function showNotification(message, type = 'success') {
    // Remove existing notification
    const existing = document.getElementById('ds-tracker-notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.id = 'ds-tracker-notification';
    notification.className = `ds-tracker-notification ds-tracker-notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => notification.classList.add('ds-tracker-notification-visible'), 10);

    // Remove after delay
    setTimeout(() => {
      notification.classList.remove('ds-tracker-notification-visible');
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

