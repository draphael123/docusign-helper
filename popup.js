// DocuSign Tracker - Popup Dashboard Logic

class DocuSignTracker {
  constructor() {
    this.documents = [];
    this.settings = { overdueDays: 7 };
    this.currentFilter = 'all';
    this.searchQuery = '';
    this.selectedDocId = null;
    
    this.init();
  }

  async init() {
    await this.loadData();
    await this.loadSettings();
    this.bindEvents();
    this.render();
  }

  // Data Management
  async loadData() {
    const result = await chrome.storage.local.get(['documents']);
    this.documents = result.documents || [];
  }

  async saveData() {
    await chrome.storage.local.set({ documents: this.documents });
  }

  async loadSettings() {
    const result = await chrome.storage.local.get(['settings']);
    this.settings = result.settings || { overdueDays: 7 };
    document.getElementById('overdueDays').value = this.settings.overdueDays;
  }

  async saveSettings() {
    this.settings.overdueDays = parseInt(document.getElementById('overdueDays').value) || 7;
    await chrome.storage.local.set({ settings: this.settings });
    this.showToast('Settings saved', 'success');
    this.render();
  }

  // Event Bindings
  bindEvents() {
    // Search
    document.getElementById('searchInput').addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase();
      this.render();
    });

    // Filter tabs
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.currentFilter = e.target.dataset.filter;
        this.render();
      });
    });

    // Settings panel
    document.getElementById('settingsBtn').addEventListener('click', () => {
      document.getElementById('settingsPanel').classList.toggle('hidden');
      document.getElementById('exportPanel').classList.add('hidden');
    });

    document.getElementById('saveSettings').addEventListener('click', () => {
      this.saveSettings();
      document.getElementById('settingsPanel').classList.add('hidden');
    });

    // Export panel
    document.getElementById('exportBtn').addEventListener('click', () => {
      document.getElementById('exportPanel').classList.toggle('hidden');
      document.getElementById('settingsPanel').classList.add('hidden');
    });

    document.getElementById('exportJSON').addEventListener('click', () => this.exportJSON());
    document.getElementById('exportCSV').addEventListener('click', () => this.exportCSV());

    // Notes modal
    document.getElementById('closeNotesModal').addEventListener('click', () => this.closeNotesModal());
    document.getElementById('cancelNotes').addEventListener('click', () => this.closeNotesModal());
    document.getElementById('saveNotes').addEventListener('click', () => this.saveNotes());
    document.querySelector('#notesModal .modal-backdrop').addEventListener('click', () => this.closeNotesModal());

    // Delete modal
    document.getElementById('closeDeleteModal').addEventListener('click', () => this.closeDeleteModal());
    document.getElementById('cancelDelete').addEventListener('click', () => this.closeDeleteModal());
    document.getElementById('confirmDelete').addEventListener('click', () => this.confirmDelete());
    document.querySelector('#deleteModal .modal-backdrop').addEventListener('click', () => this.closeDeleteModal());
  }

  // Filtering
  getFilteredDocuments() {
    let filtered = [...this.documents];

    // Apply search
    if (this.searchQuery) {
      filtered = filtered.filter(doc => 
        doc.name.toLowerCase().includes(this.searchQuery) ||
        doc.recipients.toLowerCase().includes(this.searchQuery) ||
        (doc.envelopeId && doc.envelopeId.toLowerCase().includes(this.searchQuery))
      );
    }

    // Apply filter
    if (this.currentFilter === 'pending') {
      filtered = filtered.filter(doc => 
        !['completed', 'voided'].includes(doc.status)
      );
    } else if (this.currentFilter === 'completed') {
      filtered = filtered.filter(doc => 
        ['completed', 'voided'].includes(doc.status)
      );
    }

    // Sort by date added (newest first)
    filtered.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));

    return filtered;
  }

  // Calculations
  getDaysWaiting(dateAdded) {
    const added = new Date(dateAdded);
    const now = new Date();
    const diff = Math.floor((now - added) / (1000 * 60 * 60 * 24));
    return diff;
  }

  isOverdue(doc) {
    if (['completed', 'voided'].includes(doc.status)) return false;
    const lastUpdate = doc.lastStatusChange || doc.dateAdded;
    const daysSinceUpdate = Math.floor((new Date() - new Date(lastUpdate)) / (1000 * 60 * 60 * 24));
    return daysSinceUpdate >= this.settings.overdueDays;
  }

  // Stats
  getStats() {
    const total = this.documents.length;
    const pending = this.documents.filter(doc => 
      !['completed', 'voided'].includes(doc.status)
    ).length;
    const overdue = this.documents.filter(doc => this.isOverdue(doc)).length;
    return { total, pending, overdue };
  }

  // Rendering
  render() {
    const filtered = this.getFilteredDocuments();
    const stats = this.getStats();
    const documentList = document.getElementById('documentList');
    const emptyState = document.getElementById('emptyState');
    const noResults = document.getElementById('noResults');

    // Update stats
    document.getElementById('totalCount').textContent = stats.total;
    document.getElementById('pendingCount').textContent = stats.pending;
    document.getElementById('overdueCount').textContent = stats.overdue;

    // Handle empty states
    if (this.documents.length === 0) {
      documentList.classList.add('hidden');
      emptyState.classList.remove('hidden');
      noResults.classList.add('hidden');
      return;
    }

    if (filtered.length === 0) {
      documentList.classList.add('hidden');
      emptyState.classList.add('hidden');
      noResults.classList.remove('hidden');
      return;
    }

    documentList.classList.remove('hidden');
    emptyState.classList.add('hidden');
    noResults.classList.add('hidden');

    // Render documents
    documentList.innerHTML = filtered.map(doc => this.renderDocumentCard(doc)).join('');

    // Bind card events
    this.bindCardEvents();
  }

  renderDocumentCard(doc) {
    const daysWaiting = this.getDaysWaiting(doc.dateAdded);
    const overdue = this.isOverdue(doc);
    const statusClass = `status-${doc.status}`;

    return `
      <div class="document-card ${overdue ? 'overdue' : ''}" data-id="${doc.id}">
        <div class="doc-header">
          <div class="doc-info">
            <div class="doc-name">${this.escapeHtml(doc.name)}</div>
            ${doc.envelopeId ? `<div class="doc-envelope">${this.escapeHtml(doc.envelopeId)}</div>` : ''}
          </div>
          <div class="doc-actions">
            <button class="doc-action-btn notes-btn" data-id="${doc.id}" title="Edit Notes">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13M18.5 2.5C18.8978 2.10217 19.4374 1.87868 20 1.87868C20.5626 1.87868 21.1022 2.10217 21.5 2.5C21.8978 2.89782 22.1213 3.43739 22.1213 4C22.1213 4.56261 21.8978 5.10217 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <button class="doc-action-btn delete" data-id="${doc.id}" title="Delete">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 6H5H21M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
        <div class="doc-details">
          <div class="doc-detail">
            <span class="doc-detail-label">Recipients</span>
            <span class="doc-detail-value">${this.escapeHtml(doc.recipients) || 'Not specified'}</span>
          </div>
          <div class="doc-detail">
            <span class="doc-detail-label">Date Added</span>
            <span class="doc-detail-value">${this.formatDate(doc.dateAdded)}</span>
          </div>
        </div>
        ${doc.notes ? `<div class="doc-notes">${this.escapeHtml(doc.notes)}</div>` : ''}
        <div class="doc-footer">
          <select class="status-select ${statusClass}" data-id="${doc.id}">
            <option value="draft" ${doc.status === 'draft' ? 'selected' : ''}>Draft</option>
            <option value="sent" ${doc.status === 'sent' ? 'selected' : ''}>Sent</option>
            <option value="viewed" ${doc.status === 'viewed' ? 'selected' : ''}>Viewed</option>
            <option value="signed" ${doc.status === 'signed' ? 'selected' : ''}>Signed</option>
            <option value="completed" ${doc.status === 'completed' ? 'selected' : ''}>Completed</option>
            <option value="voided" ${doc.status === 'voided' ? 'selected' : ''}>Voided</option>
          </select>
          <span class="days-waiting ${overdue ? 'overdue' : ''}">${daysWaiting} day${daysWaiting !== 1 ? 's' : ''} waiting</span>
        </div>
      </div>
    `;
  }

  bindCardEvents() {
    // Status change
    document.querySelectorAll('.status-select').forEach(select => {
      select.addEventListener('change', (e) => {
        this.updateStatus(e.target.dataset.id, e.target.value);
      });
    });

    // Notes button
    document.querySelectorAll('.notes-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        this.openNotesModal(id);
      });
    });

    // Delete button
    document.querySelectorAll('.doc-action-btn.delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        this.openDeleteModal(id);
      });
    });
  }

  // Document Operations
  async updateStatus(id, status) {
    const doc = this.documents.find(d => d.id === id);
    if (doc) {
      doc.status = status;
      doc.lastStatusChange = new Date().toISOString();
      await this.saveData();
      this.render();
      this.showToast('Status updated', 'success');
    }
  }

  // Notes Modal
  openNotesModal(id) {
    this.selectedDocId = id;
    const doc = this.documents.find(d => d.id === id);
    document.getElementById('notesTextarea').value = doc?.notes || '';
    document.getElementById('notesModal').classList.remove('hidden');
  }

  closeNotesModal() {
    document.getElementById('notesModal').classList.add('hidden');
    this.selectedDocId = null;
  }

  async saveNotes() {
    const doc = this.documents.find(d => d.id === this.selectedDocId);
    if (doc) {
      doc.notes = document.getElementById('notesTextarea').value.trim();
      await this.saveData();
      this.render();
      this.showToast('Notes saved', 'success');
    }
    this.closeNotesModal();
  }

  // Delete Modal
  openDeleteModal(id) {
    this.selectedDocId = id;
    document.getElementById('deleteModal').classList.remove('hidden');
  }

  closeDeleteModal() {
    document.getElementById('deleteModal').classList.add('hidden');
    this.selectedDocId = null;
  }

  async confirmDelete() {
    this.documents = this.documents.filter(d => d.id !== this.selectedDocId);
    await this.saveData();
    this.render();
    this.showToast('Document deleted', 'success');
    this.closeDeleteModal();
  }

  // Export Functions
  exportJSON() {
    const data = JSON.stringify(this.documents, null, 2);
    this.downloadFile(data, 'docusign-tracker-export.json', 'application/json');
    this.showToast('Exported as JSON', 'success');
  }

  exportCSV() {
    const headers = ['Name', 'Envelope ID', 'Recipients', 'Status', 'Date Added', 'Days Waiting', 'Notes'];
    const rows = this.documents.map(doc => [
      this.escapeCSV(doc.name),
      this.escapeCSV(doc.envelopeId || ''),
      this.escapeCSV(doc.recipients),
      doc.status,
      this.formatDate(doc.dateAdded),
      this.getDaysWaiting(doc.dateAdded),
      this.escapeCSV(doc.notes || '')
    ]);

    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    this.downloadFile(csv, 'docusign-tracker-export.csv', 'text/csv');
    this.showToast('Exported as CSV', 'success');
  }

  downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Utilities
  escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  escapeCSV(str) {
    if (!str) return '';
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  showToast(message, type = 'success') {
    // Remove existing toast
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 2500);
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new DocuSignTracker();
});

