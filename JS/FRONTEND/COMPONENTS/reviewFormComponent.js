const REVIEW_FORM_CONFIG = {
    API_BASE_URL: 'http://localhost:8080/api/v1',
    ENDPOINTS: {
        GET_EMPLOYERS: '/user/employers',
        SAVE_DRAFT: '/reviews/draft',
        SUBMIT: '/reviews'
    },

    // Mock данни за работодатели
    MOCK_EMPLOYERS: [
        { id: 1, name: "Lidl България", logo: "L" },
        { id: 2, name: "Kaufland България", logo: "K" },
        { id: 3, name: "Billa България", logo: "B" },
        { id: 4, name: "Fantastico", logo: "F" }
    ]
};

class ReviewFormComponent {
    constructor() {
        this.form = document.getElementById('reviewForm');
        this.employerSelect = document.getElementById('employerSelect');
        this.dropZone = document.getElementById('dropZone');
        this.fileInput = document.getElementById('fileInput');
        this.filesList = document.getElementById('attachedFilesList');

        this.attachedFiles = []; // Масив за съхранение на File обекти

        if (this.form) {
            this.init();
        } else {
            console.warn('[ReviewForm] Формата не е намерена.');
        }
    }

    init() {
        this.loadEmployers();
        this.setupFileUpload();
        this.setupFormSubmission();
    }

    /**
     * Зарежда работодателите в dropdown-а
     */
    loadEmployers() {
        // --- MOCK DATA ---
        const employers = REVIEW_FORM_CONFIG.MOCK_EMPLOYERS;

        employers.forEach(emp => {
            const option = document.createElement('option');
            option.value = emp.id;
            option.textContent = emp.name;
            this.employerSelect.appendChild(option);
        });

        /*
        // --- REAL API ---
        fetch(`${REVIEW_FORM_CONFIG.API_BASE_URL}${REVIEW_FORM_CONFIG.ENDPOINTS.GET_EMPLOYERS}`)
            .then(res => res.json())
            .then(data => {
                data.forEach(emp => {
                    const option = document.createElement('option');
                    option.value = emp.id;
                    option.textContent = emp.name;
                    this.employerSelect.appendChild(option);
                });
            })
            .catch(err => console.error("Error loading employers:", err));
        */
    }

    /**
     * Настройка на Drag & Drop и File Input
     */
    setupFileUpload() {
        // Клик върху зоната отваря file picker
        this.dropZone.addEventListener('click', () => this.fileInput.click());

        // Избор на файлове чрез input
        this.fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
            this.fileInput.value = ''; // Reset input
        });

        // Drag events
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
            const files = e.dataTransfer.files;
            this.handleFiles(files);
        });
    }

    /**
     * Обработка на избраните файлове
     */
    handleFiles(files) {
        Array.from(files).forEach(file => {
            // Валидация на размер (100MB)
            if (file.size > 100 * 1024 * 1024) {
                alert(`Файлът "${file.name}" надвишава 100MB.`);
                return;
            }
            // Проверка за дубликати
            if (!this.attachedFiles.some(f => f.name === file.name && f.size === file.size)) {
                this.attachedFiles.push(file);
            }
        });
        this.renderAttachedFiles();
    }

    /**
     * Рендиране на списъка с прикачени файлове
     */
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

            // Премахване на файл
            div.querySelector('.remove-file').addEventListener('click', (e) => {
                e.stopPropagation(); // Предотвратява отварянето на file picker
                this.attachedFiles.splice(index, 1);
                this.renderAttachedFiles();
            });

            this.filesList.appendChild(div);
        });
    }

    /**
     * Обработка на изпращането на формата
     */
    setupFormSubmission() {
        // Бутон "Запази чернова"
        document.getElementById('saveDraftBtn').addEventListener('click', () => {
            this.saveDraft();
        });

        // Submit на формата
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();

            if (!this.form.checkValidity()) {
                e.stopPropagation();
                this.form.classList.add('was-validated');
                return;
            }

            this.submitReview();
        });
    }

    /**
     * Събиране на данните от формата
     */
    getFormData() {
        return {
            employerId: this.employerSelect.value,
            type: document.getElementById('reviewType').value,
            reason: document.getElementById('reviewReason').value,
            explanation: document.getElementById('reviewExplanation').value,
            files: this.attachedFiles // В реална среда ще качиш файловете отделно
        };
    }

    saveDraft() {
        const data = this.getFormData();
        console.log("Saving draft:", data);

        // TODO: API call to save draft
        alert("Черновата е запазена успешно!");
    }

    submitReview() {
        const data = this.getFormData();
        console.log("Submitting review:", data);

        // TODO: API call to submit review + upload files

        // Визуална обратна връзка
        const btn = document.getElementById('submitReviewBtn');
        const originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> Изпращане...';

        setTimeout(() => {
            btn.disabled = false;
            btn.innerHTML = originalText;
            alert("Рецензията е изпратена успешно!");
            this.form.reset();
            this.attachedFiles = [];
            this.renderAttachedFiles();
            this.form.classList.remove('was-validated');
        }, 1500);
    }
}
