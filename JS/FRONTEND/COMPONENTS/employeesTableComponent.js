const EMPLOYEES_TABLE_CONFIG = {
    API_BASE_URL: 'http://localhost:8080/api/v1',
    ENDPOINTS: {
        GET_EMPLOYEES: '/employer/employees'
    },

    MOCK_EMPLOYEES: [
        {
            id: 1,
            name: "Вяра Костадинова",
            position: "Складов служител",
            initial: "В",
            salary: 1200,
            startDate: "01.04.2025",
            status: "active",
            trustScore: 92
        },
        {
            id: 2,
            name: "Георги Петров",
            position: "Касиер",
            initial: "Г",
            salary: 1150,
            startDate: "15.03.2024",
            status: "active",
            trustScore: 88
        },
        {
            id: 3,
            name: "Мария Иванова",
            position: "Продавач-консултант",
            initial: "М",
            salary: 1100,
            startDate: "10.01.2023",
            status: "inactive",
            trustScore: 75
        },
        {
            id: 4,
            name: "Иван Димитров",
            position: "Мениджър",
            initial: "И",
            salary: 1800,
            startDate: "05.06.2022",
            status: "active",
            trustScore: 95
        },
        {
            id: 5,
            name: "Елена Тодорова",
            position: "Администратор",
            initial: "Е",
            salary: 1300,
            startDate: "20.09.2023",
            status: "terminated",
            trustScore: 60
        },
        {
            id: 6,
            name: "Николай Стоянов",
            position: "Техник",
            initial: "Н",
            salary: 1250,
            startDate: "12.11.2024",
            status: "active",
            trustScore: 82
        }
    ]
};

class EmployeesTableComponent {
    constructor() {
        this.tableBody = null;
        this.countSpan = null;
        this.searchInput = null;
        this.statusFilter = null;
        this.sortBy = null;
        this.observer = null;
        this.isInitialized = false;

        this.employees = [...EMPLOYEES_TABLE_CONFIG.MOCK_EMPLOYEES];
        this.filteredEmployees = [...this.employees];
    }

    init() {
        // Опитай се да намериш елементите
        this.tableBody = document.getElementById('employeesTableBody');
        this.countSpan = document.getElementById('employeesCount');
        this.searchInput = document.getElementById('employeeSearchInput');
        this.statusFilter = document.getElementById('statusFilter');
        this.sortBy = document.getElementById('sortBy');

        if (this.tableBody && !this.isInitialized) {
            this.isInitialized = true;
            this.setupEventListeners();
            this.renderTable();
            console.log('[EmployeesTable] Успешно инициализиран.');

            // Спри наблюдението ако съществува
            if (this.observer) {
                this.observer.disconnect();
            }
        } else if (!this.tableBody && !this.isInitialized) {
            console.warn('[EmployeesTable] Елементите не са намерени. Наблюдавам DOM-а...');
            this.watchForElements();
        }
    }

    watchForElements() {
        // Наблюдавай за промени в DOM-а
        this.observer = new MutationObserver((mutations, obs) => {
            this.tableBody = document.getElementById('employeesTableBody');

            if (this.tableBody) {
                console.log('[EmployeesTable] Елементите се появиха в DOM-а. Инициализирам...');
                obs.disconnect();
                this.init(); // Опитай отново
            }
        });

        // Наблюдавай цялото тяло на документа
        this.observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Безопасност: спри след 10 секунди ако нищо не се появи
        setTimeout(() => {
            if (!this.isInitialized && this.observer) {
                console.error('[EmployeesTable] Timeout: Елементите не се появиха за 10 секунди.');
                this.observer.disconnect();
            }
        }, 10000);
    }

    setupEventListeners() {
        if (!this.searchInput || !this.statusFilter || !this.sortBy) {
            console.error('[EmployeesTable] Някои елементи за event listeners липсват.');
            return;
        }

        this.searchInput.addEventListener('input', () => {
            this.filterAndRender();
        });

        this.statusFilter.addEventListener('change', () => {
            this.filterAndRender();
        });

        this.sortBy.addEventListener('change', () => {
            this.filterAndRender();
        });
    }

    filterAndRender() {
        const searchQuery = this.searchInput.value.toLowerCase();
        const statusFilter = this.statusFilter.value;
        const sortBy = this.sortBy.value;

        this.filteredEmployees = this.employees.filter(emp => {
            const matchesSearch = emp.name.toLowerCase().includes(searchQuery) ||
                                 emp.position.toLowerCase().includes(searchQuery);
            const matchesStatus = statusFilter === 'all' || emp.status === statusFilter;
            return matchesSearch && matchesStatus;
        });

        this.filteredEmployees.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'salary':
                    return b.salary - a.salary;
                case 'trustScore':
                    return b.trustScore - a.trustScore;
                case 'startDate':
                    return new Date(b.startDate.split('.').reverse().join('-')) -
                           new Date(a.startDate.split('.').reverse().join('-'));
                default:
                    return 0;
            }
        });

        this.renderTable();
    }

    renderTable() {
        if (!this.tableBody) {
            console.error('[EmployeesTable] tableBody е null, не мога да рендерирам.');
            return;
        }

        if (!this.filteredEmployees || !this.filteredEmployees.length) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center py-5 text-muted">
                        <i class="bi bi-people" style="font-size: 2rem; opacity: 0.3;"></i>
                        <p class="mt-2 mb-0 small">Няма намерени служители</p>
                    </td>
                </tr>`;
            if (this.countSpan) this.countSpan.innerText = "0";
            return;
        }

        let html = '';
        this.filteredEmployees.forEach(emp => {
            const statusClass = `status-${emp.status}`;
            const statusText = emp.status === 'active' ? 'Активен'
                             : emp.status === 'inactive' ? 'Неактивен'
                             : 'Прекратен';

            const trustScoreColor = emp.trustScore >= 90 ? '#16a34a'
                                   : emp.trustScore >= 70 ? '#f59e0b'
                                   : '#dc2626';

            html += `
                <tr>
                    <td>
                        <div class="employee-cell">
                            <div class="employee-avatar">${emp.initial}</div>
                            <div class="employee-info">
                                <div class="employee-name">${emp.name}</div>
                                <div class="employee-position">${emp.position}</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <span class="salary-text">${emp.salary} лв.</span>
                    </td>
                    <td>${emp.startDate}</td>
                    <td>
                        <span class="status-chip ${statusClass}">${statusText}</span>
                    </td>
                    <td class="text-end">
                        <div class="trust-score">
                            <span class="trust-score-value" style="color: ${trustScoreColor}">${emp.trustScore}</span>
                            <div class="trust-score-bar">
                                <div class="trust-score-fill" style="width: ${emp.trustScore}%; background: ${trustScoreColor}"></div>
                            </div>
                        </div>
                    </td>
                </tr>`;
        });

        this.tableBody.innerHTML = html;
        if (this.countSpan) this.countSpan.innerText = this.filteredEmployees.length;
    }
}
