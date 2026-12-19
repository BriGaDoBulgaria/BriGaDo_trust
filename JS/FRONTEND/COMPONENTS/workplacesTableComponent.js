const WORKPLACES_CONFIG = {
    STORAGE_KEY: 'brigado_workplaces',

    // Mock данни – начален списък, ако няма записани в localStorage
    MOCK_WORKPLACES: [
        {
            id: 1,
            title: "Складов служител",
            department: "Логистика",
            salary: 1200,
            positions: 5,
            openings: 2,
            status: "free",
            notes: "Работа на смени, вдигане на тежести до 20 кг."
        },
        {
            id: 2,
            title: "Касиер",
            department: "Търговия",
            salary: 1150,
            positions: 4,
            openings: 0,
            status: "occupied",
            notes: "Работа с касов апарат и клиенти."
        },
        {
            id: 3,
            title: "Продавач-консултант",
            department: "Търговия",
            salary: 1100,
            positions: 3,
            openings: 1,
            status: "free",
            notes: ""
        },
        {
            id: 4,
            title: "Мениджър магазин",
            department: "Управление",
            salary: 1800,
            positions: 1,
            openings: 0,
            status: "occupied",
            notes: ""
        },
        {
            id: 5,
            title: "Администратор",
            department: "Офис",
            salary: 1300,
            positions: 2,
            openings: 2,
            status: "free",
            notes: ""
        },
        {
            id: 6,
            title: "Техник поддръжка",
            department: "Логистика",
            salary: 1250,
            positions: 2,
            openings: 0,
            status: "inactive",
            notes: "Позицията е временно спряна."
        }
    ]
};

class WorkplacesTableComponent {
    constructor() {
        this.tableBody = null;
        this.countSpan = null;
        this.searchInput = null;
        this.statusFilter = null;
        this.sortBy = null;

        this.workplaces = [];
        this.filteredWorkplaces = [];

        this.modalEl = null;
        this.bsModal = null;
        this.deleteModalEl = null;
        this.bsDeleteModal = null;
        this.pendingDeleteId = null;

        this.isInitialized = false;
        this.observer = null;
    }

    init() {
        if (this.isInitialized) return;

        this.tableBody = document.getElementById('workplacesTableBody');
        if (!this.tableBody) {
            // Компонентът може още да не е зареден от ComponentLoader – изчакай
            if (!this.observer) {
                this.observer = new MutationObserver(() => {
                    if (document.getElementById('workplacesTableBody')) {
                        this.observer.disconnect();
                        this.observer = null;
                        this.init();
                    }
                });
                this.observer.observe(document.body, { childList: true, subtree: true });
                setTimeout(() => {
                    if (this.observer) {
                        this.observer.disconnect();
                        this.observer = null;
                    }
                    if (!this.isInitialized) {
                        console.warn('[WorkplacesTable] Елементите не се появиха.');
                    }
                }, 10000);
            }
            return;
        }

        this.isInitialized = true;

        this.countSpan = document.getElementById('workplacesCount');
        this.searchInput = document.getElementById('workplaceSearchInput');
        this.statusFilter = document.getElementById('workplaceStatusFilter');
        this.sortBy = document.getElementById('workplaceSortBy');

        this.modalEl = document.getElementById('workplaceModal');
        this.deleteModalEl = document.getElementById('deleteWorkplaceModal');
        if (typeof bootstrap !== 'undefined') {
            if (this.modalEl) this.bsModal = new bootstrap.Modal(this.modalEl);
            if (this.deleteModalEl) this.bsDeleteModal = new bootstrap.Modal(this.deleteModalEl);
        }

        this.loadWorkplaces();
        this.setupEventListeners();
        this.filterAndRender();

        console.log('[WorkplacesTable] Успешно инициализиран.');
    }

    /* ---------- Данни (localStorage, без бекенд) ---------- */

    loadWorkplaces() {
        try {
            const raw = localStorage.getItem(WORKPLACES_CONFIG.STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    this.workplaces = parsed;
                    return;
                }
            }
        } catch (err) {
            console.error('[WorkplacesTable] Грешка при четене от localStorage:', err);
        }
        // Ако няма записани данни – използвай mock началните
        this.workplaces = JSON.parse(JSON.stringify(WORKPLACES_CONFIG.MOCK_WORKPLACES));
        this.persist();
    }

    persist() {
        try {
            localStorage.setItem(WORKPLACES_CONFIG.STORAGE_KEY, JSON.stringify(this.workplaces));
        } catch (err) {
            console.error('[WorkplacesTable] Грешка при запис в localStorage:', err);
        }
    }

    nextId() {
        return this.workplaces.reduce((max, w) => Math.max(max, Number(w.id) || 0), 0) + 1;
    }

    /* ---------- Event Listeners ---------- */

    setupEventListeners() {
        this.searchInput.addEventListener('input', () => this.filterAndRender());
        this.statusFilter.addEventListener('change', () => this.filterAndRender());
        this.sortBy.addEventListener('change', () => this.filterAndRender());

        // Добавяне
        document.getElementById('addWorkplaceBtn').addEventListener('click', () => {
            this.openModal();
        });

        // Запазване от модала
        const form = document.getElementById('workplaceForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSave();
        });

        // Бутони действия (делегиране)
        this.tableBody.addEventListener('click', (e) => {
            const editBtn = e.target.closest('[data-action="edit"]');
            if (editBtn) {
                this.openModal(parseInt(editBtn.dataset.id, 10));
                return;
            }
            const deleteBtn = e.target.closest('[data-action="delete"]');
            if (deleteBtn) {
                this.openDeleteConfirm(parseInt(deleteBtn.dataset.id, 10));
            }
        });

        // Потвърждение за изтриване
        document.getElementById('confirmDeleteWorkplaceBtn').addEventListener('click', () => {
            if (this.pendingDeleteId != null) {
                this.deleteWorkplace(this.pendingDeleteId);
                this.pendingDeleteId = null;
                if (this.bsDeleteModal) this.bsDeleteModal.hide();
            }
        });

        // При затваряне на delete модала – изчисти pending id
        if (this.deleteModalEl) {
            this.deleteModalEl.addEventListener('hidden.bs.modal', () => {
                this.pendingDeleteId = null;
            });
        }
    }

    /* ---------- Филтриране / сортиране ---------- */

    filterAndRender() {
        const query = (this.searchInput.value || '').toLowerCase().trim();
        const status = this.statusFilter.value;
        const sortBy = this.sortBy.value;

        this.filteredWorkplaces = this.workplaces.filter(w => {
            const matchesQuery = (w.title || '').toLowerCase().includes(query) ||
                                 (w.department || '').toLowerCase().includes(query);
            const matchesStatus = status === 'all' || w.status === status;
            return matchesQuery && matchesStatus;
        });

        this.filteredWorkplaces.sort((a, b) => {
            switch (sortBy) {
                case 'title':
                    return (a.title || '').localeCompare(b.title || '', 'bg');
                case 'department':
                    return (a.department || '').localeCompare(b.department || '', 'bg');
                case 'salary':
                    return (b.salary || 0) - (a.salary || 0);
                case 'openings':
                    return (b.openings || 0) - (a.openings || 0);
                default:
                    return 0;
            }
        });

        this.renderTable();
    }

    /* ---------- Рендиране ---------- */

    getStatusLabel(status) {
        return status === 'free' ? 'Свободно'
             : status === 'occupied' ? 'Заето'
             : 'Неактивно';
    }

    renderTable() {
        if (!this.filteredWorkplaces.length) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-5 text-muted">
                        <i class="bi bi-briefcase" style="font-size: 2rem; opacity: 0.3;"></i>
                        <p class="mt-2 mb-0 small">Няма намерени работни места</p>
                    </td>
                </tr>`;
            if (this.countSpan) this.countSpan.innerText = "0";
            return;
        }

        let html = '';
        this.filteredWorkplaces.forEach(w => {
            html += `
                <tr>
                    <td>
                        <div class="workplace-title">${this.escapeHtml(w.title)}</div>
                        <div class="workplace-department">${this.escapeHtml(w.department || '—')}</div>
                    </td>
                    <td>${this.escapeHtml(w.department || '—')}</td>
                    <td><span class="workplace-salary">${w.salary} лв.</span></td>
                    <td>
                        <span class="workplace-openings">
                            <span class="workplace-openings-badge ${w.openings > 0 ? 'has-openings' : 'full'}">${w.openings}</span>
                            <span>/ ${w.positions}</span>
                        </span>
                    </td>
                    <td>
                        <span class="status-chip status-${w.status}">${this.getStatusLabel(w.status)}</span>
                    </td>
                    <td class="text-end">
                        <div class="workplace-actions">
                            <button type="button" class="workplace-action-btn" data-action="edit" data-id="${w.id}" title="Редактирай">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button type="button" class="workplace-action-btn delete" data-action="delete" data-id="${w.id}" title="Премахни">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>`;
        });

        this.tableBody.innerHTML = html;
        if (this.countSpan) this.countSpan.innerText = this.filteredWorkplaces.length;
    }

    /* ---------- Модал: добавяне / редакция ---------- */

    openModal(id = null) {
        const form = document.getElementById('workplaceForm');
        form.classList.remove('was-validated');

        const titleEl = document.getElementById('workplaceModalLabel');
        const idField = document.getElementById('workplaceId');
        const title = document.getElementById('workplaceTitle');
        const department = document.getElementById('workplaceDepartment');
        const salary = document.getElementById('workplaceSalary');
        const positions = document.getElementById('workplacePositions');
        const openings = document.getElementById('workplaceOpenings');
        const status = document.getElementById('workplaceStatus');
        const notes = document.getElementById('workplaceNotes');

        if (id != null) {
            const w = this.workplaces.find(x => x.id === id);
            if (!w) return;
            titleEl.textContent = 'Редактирай работно място';
            idField.value = w.id;
            title.value = w.title || '';
            department.value = w.department || '';
            salary.value = w.salary ?? '';
            positions.value = w.positions ?? 1;
            openings.value = w.openings ?? 0;
            status.value = w.status || 'free';
            notes.value = w.notes || '';
        } else {
            titleEl.textContent = 'Добави работно място';
            idField.value = '';
            title.value = '';
            department.value = '';
            salary.value = '';
            positions.value = 1;
            openings.value = 1;
            status.value = 'free';
            notes.value = '';
        }

        if (this.bsModal) this.bsModal.show();
    }

    handleSave() {
        const form = document.getElementById('workplaceForm');
        const id = document.getElementById('workplaceId').value;
        const title = document.getElementById('workplaceTitle').value.trim();
        const department = document.getElementById('workplaceDepartment').value.trim();
        const salaryRaw = document.getElementById('workplaceSalary').value;
        const positionsRaw = document.getElementById('workplacePositions').value;
        const openingsRaw = document.getElementById('workplaceOpenings').value;
        const status = document.getElementById('workplaceStatus').value;
        const notes = document.getElementById('workplaceNotes').value.trim();

        const salary = Number(salaryRaw);
        const positions = parseInt(positionsRaw, 10);
        const openings = openingsRaw === '' ? 0 : parseInt(openingsRaw, 10);

        // Ръчна проверка за бройки: свободни не може > общо
        const openingsInput = document.getElementById('workplaceOpenings');
        if (!Number.isNaN(positions) && !Number.isNaN(openings) && openings > positions) {
            openingsInput.setCustomValidity('Свободните бройки не може да са повече от общите.');
            form.classList.add('was-validated');
            openingsInput.reportValidity();
            return;
        }
        openingsInput.setCustomValidity('');

        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        // Ако сме редактирали и позицията е неактивна – свободните се нулират
        const finalOpenings = status === 'inactive' ? 0 : openings;

        if (id) {
            const w = this.workplaces.find(x => x.id === parseInt(id, 10));
            if (w) {
                Object.assign(w, {
                    title,
                    department,
                    salary: Number.isFinite(salary) ? salary : 0,
                    positions,
                    openings: finalOpenings,
                    status,
                    notes
                });
            }
        } else {
            this.workplaces.push({
                id: this.nextId(),
                title,
                department,
                salary: Number.isFinite(salary) ? salary : 0,
                positions,
                openings: finalOpenings,
                status,
                notes
            });
        }

        this.persist();
        this.filterAndRender();

        if (this.bsModal) this.bsModal.hide();
        this.showToast(id ? 'Работното място е обновено.' : 'Работното място е добавено.');
    }

    /* ---------- Изтриване ---------- */

    openDeleteConfirm(id) {
        const w = this.workplaces.find(x => x.id === id);
        if (!w) return;
        this.pendingDeleteId = id;

        const textEl = document.getElementById('deleteWorkplaceText');
        if (textEl) {
            textEl.textContent = `Сигурни ли сте, че искате да премахнете „${w.title}“?`;
        }
        if (this.bsDeleteModal) this.bsDeleteModal.show();
    }

    deleteWorkplace(id) {
        this.workplaces = this.workplaces.filter(w => w.id !== id);
        this.persist();
        this.filterAndRender();
        this.showToast('Работното място е премахнато.');
    }

    /* ---------- Помощни ---------- */

    escapeHtml(str) {
        if (str == null) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    showToast(message, type = 'success') {
        const existing = document.querySelector('.workplaces-toast');
        if (existing) existing.remove();

        const bgClass = type === 'success' ? 'text-bg-success' : 'text-bg-danger';
        const toast = document.createElement('div');
        toast.className = `workplaces-toast ${bgClass} rounded-3 shadow px-4 py-3 position-fixed`;
        toast.style.cssText = 'bottom: 24px; right: 24px; z-index: 1080;';
        toast.innerHTML = `<i class="bi bi-check-circle me-2"></i>${message}`;

        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
}
