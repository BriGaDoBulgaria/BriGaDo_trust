const REVIEW_EMPLOYEE_CONFIG = {
    // Mock данни – съответстват на списъка със служители (employeesTableComponent.js)
    MOCK_EMPLOYEES: [
        { id: 1, name: "Вяра Костадинова", position: "Складов служител", initial: "В", trustScore: 92 },
        { id: 2, name: "Георги Петров", position: "Касиер", initial: "Г", trustScore: 88 },
        { id: 3, name: "Мария Иванова", position: "Продавач-консултант", initial: "М", trustScore: 75 },
        { id: 4, name: "Иван Димитров", position: "Мениджър", initial: "И", trustScore: 95 },
        { id: 5, name: "Елена Тодорова", position: "Администратор", initial: "Е", trustScore: 60 },
        { id: 6, name: "Николай Стоянов", position: "Техник", initial: "Н", trustScore: 82 }
    ],

    RATING_LABELS: {
        1: "Много лоша",
        2: "Лоша",
        3: "Средна",
        4: "Добра",
        5: "Отлична"
    },

    STORAGE_KEYS: {
        DRAFTS: 'brigado_review_employee_drafts',
        SUBMITTED: 'brigado_review_employee_submitted'
    }
};

class ReviewEmployeeFormComponent {
    constructor() {
        this.form = null;
        this.employeeSelect = null;
        this.employeePreview = null;
        this.reviewType = null;
        this.reviewReason = null;
        this.reviewExplanation = null;
        this.reviewRating = null;
        this.ratingLabel = null;
        this.ratingFeedback = null;
        this.ratingStars = [];
        this.dropZone = null;
        this.fileInput = null;
        this.filesList = null;
        this.saveDraftBtn = null;
        this.submitBtn = null;

        this.attachedFiles = [];
        this.selectedRating = 0;
        this.isInitialized = false;
    }

    init() {
        if (this.isInitialized) return;

        this.form = document.getElementById('reviewEmployeeForm');
        if (!this.form) {
            // Компонентът може още да не е зареден от ComponentLoader – изчакай
            if (!this._observer) {
                this._observer = new MutationObserver(() => {
                    if (document.getElementById('reviewEmployeeForm')) {
                        this._observer.disconnect();
                        this._observer = null;
                        this.init();
                    }
                });
                this._observer.observe(document.body, { childList: true, subtree: true });
                setTimeout(() => {
                    if (this._observer) {
                        this._observer.disconnect();
                        this._observer = null;
                    }
                    if (!this.isInitialized) {
                        console.warn('[ReviewEmployeeForm] Формата не е намерена.');
                    }
                }, 10000);
            }
            return;
        }

        this.employeeSelect = document.getElementById('employeeSelect');
        this.employeePreview = document.getElementById('employeePreview');
        this.reviewType = document.getElementById('reviewType');
        this.reviewReason = document.getElementById('reviewReason');
        this.reviewExplanation = document.getElementById('reviewExplanation');
        this.reviewRating = document.getElementById('reviewRating');
        this.ratingLabel = document.getElementById('ratingLabel');
        this.ratingFeedback = document.getElementById('ratingFeedback');
        this.ratingStars = Array.from(document.querySelectorAll('#ratingSelect .rating-star'));
        this.dropZone = document.getElementById('dropZone');
        this.fileInput = document.getElementById('fileInput');
        this.filesList = document.getElementById('attachedFilesList');
        this.saveDraftBtn = document.getElementById('saveDraftBtn');
        this.submitBtn = document.getElementById('submitReviewBtn');

        this.isInitialized = true;

        this.loadEmployees();
        this.setupEmployeePreview();
        this.setupRating();
        this.setupFileUpload();
        this.setupFormSubmission();

        console.log('[ReviewEmployeeForm] Успешно инициализиран.');
    }

    /* ---------- Служители ---------- */

    loadEmployees() {
        REVIEW_EMPLOYEE_CONFIG.MOCK_EMPLOYEES.forEach(emp => {
            const option = document.createElement('option');
            option.value = emp.id;
            option.textContent = `${emp.name} – ${emp.position}`;
            this.employeeSelect.appendChild(option);
        });
    }

    setupEmployeePreview() {
        this.employeeSelect.addEventListener('change', () => {
            const emp = this.getSelectedEmployee();
            if (!emp) {
                this.employeePreview.classList.add('d-none');
                return;
            }

            const scoreColor = emp.trustScore >= 90 ? '#16a34a'
                             : emp.trustScore >= 70 ? '#f59e0b'
                             : '#dc2626';

            this.employeePreview.innerHTML = `
                <div class="employee-avatar">${emp.initial}</div>
                <div>
                    <div class="employee-preview-name">${emp.name}</div>
                    <div class="employee-preview-position">${emp.position}</div>
                </div>
                <div class="employee-preview-score" style="color: ${scoreColor}">
                    ${emp.trustScore}
                </div>
            `;
            this.employeePreview.classList.remove('d-none');
        });
    }

    getSelectedEmployee() {
        if (!this.employeeSelect || !this.employeeSelect.value) return null;
        return REVIEW_EMPLOYEE_CONFIG.MOCK_EMPLOYEES.find(
            e => String(e.id) === String(this.employeeSelect.value)
        ) || null;
    }

    /* ---------- Оценка (звезди) ---------- */

    setupRating() {
        this.ratingStars.forEach(star => {
            star.addEventListener('click', () => {
                this.setRating(parseInt(star.dataset.value, 10));
            });

            star.addEventListener('mouseenter', () => {
                this.paintStars(parseInt(star.dataset.value, 10));
            });
        });

        const ratingRow = document.getElementById('ratingSelect');
        if (ratingRow) {
            ratingRow.addEventListener('mouseleave', () => {
                this.paintStars(this.selectedRating);
            });
        }
    }

    setRating(value) {
        this.selectedRating = value;
        this.reviewRating.value = value;
        this.paintStars(value);

        this.ratingLabel.textContent = REVIEW_EMPLOYEE_CONFIG.RATING_LABELS[value] || '';
        this.reviewRating.setCustomValidity('');
        if (this.ratingFeedback) this.ratingFeedback.classList.add('d-none');
    }

    paintStars(value) {
        this.ratingStars.forEach(star => {
            const starValue = parseInt(star.dataset.value, 10);
            star.classList.toggle('active', starValue <= value);
        });
    }

    /* ---------- Файлове ---------- */

    setupFileUpload() {
        if (!this.dropZone || !this.fileInput) return;

        this.dropZone.addEventListener('click', () => this.fileInput.click());

        this.fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
            this.fileInput.value = '';
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.dropZone.classList.add('drag-over');
            });
        });

        ['dragleave', 'drop'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.dropZone.classList.remove('drag-over');
            });
        });

        this.dropZone.addEventListener('drop', (e) => {
            this.handleFiles(e.dataTransfer.files);
        });
    }

    handleFiles(files) {
        Array.from(files).forEach(file => {
            if (file.size > 100 * 1024 * 1024) {
                alert(`Файлът "${file.name}" надвишава 100MB.`);
                return;
            }
            if (!this.attachedFiles.some(f => f.name === file.name && f.size === file.size)) {
                this.attachedFiles.push(file);
            }
        });
        this.renderAttachedFiles();
    }

    renderAttachedFiles() {
        this.filesList.innerHTML = '';

        this.attachedFiles.forEach((file, index) => {
            const sizeKB = Math.round(file.size / 1024);
            const div = document.createElement('div');
            div.className = 'attached-file-item';
            div.innerHTML = `
                <i class="bi bi-paperclip"></i>
                <span>${file.name} (${sizeKB} KB)</span>
                <span class="remove-file" data-index="${index}">
                    <i class="bi bi-x-circle-fill"></i>
                </span>
            `;

            div.querySelector('.remove-file').addEventListener('click', (e) => {
                e.stopPropagation();
                this.attachedFiles.splice(index, 1);
                this.renderAttachedFiles();
            });

            this.filesList.appendChild(div);
        });
    }

    /* ---------- Форма ---------- */

    setupFormSubmission() {
        if (this.saveDraftBtn) {
            this.saveDraftBtn.addEventListener('click', () => this.saveDraft());
        }

        this.form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Ръчна валидация на оценката (скрито поле)
            if (!this.selectedRating) {
                if (this.ratingFeedback) this.ratingFeedback.classList.remove('d-none');
                this.form.classList.add('was-validated');
                return;
            }

            if (!this.form.checkValidity()) {
                this.form.classList.add('was-validated');
                return;
            }

            this.submitReview();
        });
    }

    getFormData() {
        const emp = this.getSelectedEmployee();
        return {
            employeeId: emp ? emp.id : null,
            employeeName: emp ? emp.name : null,
            employeePosition: emp ? emp.position : null,
            type: this.reviewType.value,
            rating: this.selectedRating,
            reason: this.reviewReason.value.trim(),
            explanation: this.reviewExplanation.value.trim(),
            files: this.attachedFiles.map(f => ({ name: f.name, size: f.size })),
            createdAt: new Date().toISOString()
        };
    }

    /* ---------- Локално запазване (без бекенд) ---------- */

    readStorage(key) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    }

    writeStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (err) {
            console.error('[ReviewEmployeeForm] localStorage грешка:', err);
        }
    }

    saveDraft() {
        const data = this.getFormData();
        const drafts = this.readStorage(REVIEW_EMPLOYEE_CONFIG.STORAGE_KEYS.DRAFTS);
        drafts.push({ ...data, id: Date.now() });
        this.writeStorage(REVIEW_EMPLOYEE_CONFIG.STORAGE_KEYS.DRAFTS, drafts);

        this.showToast('Черновата е запазена локално.', 'success');
    }

    submitReview() {
        const data = this.getFormData();
        const submitted = this.readStorage(REVIEW_EMPLOYEE_CONFIG.STORAGE_KEYS.SUBMITTED);
        submitted.push({ ...data, id: Date.now() });
        this.writeStorage(REVIEW_EMPLOYEE_CONFIG.STORAGE_KEYS.SUBMITTED, submitted);

        const originalText = this.submitBtn.innerHTML;
        this.submitBtn.disabled = true;
        this.submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> Изпращане...';

        setTimeout(() => {
            this.submitBtn.disabled = false;
            this.submitBtn.innerHTML = originalText;

            this.resetForm();
            this.showToast('Рецензията е изпратена успешно!', 'success');
        }, 1200);
    }

    resetForm() {
        this.form.reset();
        this.form.classList.remove('was-validated');

        this.selectedRating = 0;
        this.reviewRating.value = '';
        this.paintStars(0);
        this.ratingLabel.textContent = 'Изберете оценка';
        if (this.ratingFeedback) this.ratingFeedback.classList.add('d-none');
        if (this.employeePreview) this.employeePreview.classList.add('d-none');

        this.attachedFiles = [];
        this.renderAttachedFiles();
    }

    /* ---------- Toast нотификация ---------- */

    showToast(message, type = 'success') {
        const existing = document.querySelector('.review-toast');
        if (existing) existing.remove();

        const bgClass = type === 'success' ? 'text-bg-success' : 'text-bg-danger';
        const toast = document.createElement('div');
        toast.className = `review-toast ${bgClass} rounded-3 shadow px-4 py-3 position-fixed`;
        toast.style.cssText = 'bottom: 24px; right: 24px; z-index: 1080;';
        toast.innerHTML = `<i class="bi bi-check-circle me-2"></i>${message}`;

        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
}
