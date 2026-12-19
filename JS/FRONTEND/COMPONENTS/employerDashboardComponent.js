const EMPLOYER_DASHBOARD_CONFIG = {
    COMPANY_NAME: '„Бригадо Трейд“ ООД',

    WORKPLACES_STORAGE_KEY: 'brigado_workplaces',

    MOCK_WORKPLACES: [
        { id: 1, title: "Складов служител", department: "Логистика", salary: 1200, positions: 5, openings: 2, status: "free" },
        { id: 2, title: "Касиер", department: "Търговия", salary: 1150, positions: 4, openings: 0, status: "occupied" },
        { id: 3, title: "Продавач-консултант", department: "Търговия", salary: 1100, positions: 3, openings: 1, status: "free" },
        { id: 4, title: "Мениджър магазин", department: "Управление", salary: 1800, positions: 1, openings: 0, status: "occupied" },
        { id: 5, title: "Администратор", department: "Офис", salary: 1300, positions: 2, openings: 2, status: "free" },
        { id: 6, title: "Техник поддръжка", department: "Логистика", salary: 1250, positions: 2, openings: 0, status: "inactive" }
    ],

    MOCK_EMPLOYEES: [
        { id: 1, name: "Вяра Костадинова", position: "Складов служител", initial: "В", status: "active" },
        { id: 2, name: "Георги Петров", position: "Касиер", initial: "Г", status: "active" },
        { id: 3, name: "Мария Иванова", position: "Продавач-консултант", initial: "М", status: "inactive" },
        { id: 4, name: "Иван Димитров", position: "Мениджър", initial: "И", status: "active" },
        { id: 5, name: "Елена Тодорова", position: "Администратор", initial: "Е", status: "terminated" },
        { id: 6, name: "Николай Стоянов", position: "Техник", initial: "Н", status: "active" }
    ],

    MOCK_REVIEWS: [
        { id: 1, employeeName: "Вяра Костадинова", initial: "В", type: "positive", reason: "Отлична работа по инвентаризацията", rating: 5, date: "12.12.2026" },
        { id: 2, employeeName: "Георги Петров", initial: "Г", type: "correction", reason: "Закъснения в три смени", rating: 3, date: "10.12.2026" },
        { id: 3, employeeName: "Николай Стоянов", initial: "Н", type: "positive", reason: "Бърза реакция при авария", rating: 5, date: "08.12.2026" },
        { id: 4, employeeName: "Мария Иванова", initial: "М", type: "suggestion", reason: "Предложение за обмяна на смени", rating: 4, date: "05.12.2026" },
        { id: 5, employeeName: "Иван Димитров", initial: "И", type: "negative", reason: "Липса на обратна връзка към екипа", rating: 2, date: "02.12.2026" }
    ],

    // Trust Score история (за графика)
    TRUST_SCORE_HISTORY: [
        { label: 'Сеп', value: 74 },
        { label: 'Окт', value: 76 },
        { label: 'Ное', value: 79 },
        { label: 'Дек', value: 81 },
        { label: 'Яну', value: 83 },
        { label: 'Фев', value: 85 },
        { label: 'Мар', value: 82 },
        { label: 'Апр', value: 84 },
        { label: 'Май', value: 86 },
        { label: 'Юни', value: 88 },
        { label: 'Юли', value: 90 },
        { label: 'Авг', value: 91 }
    ],

    WORKPLACE_STATUS_LABELS: { free: 'Свободно', occupied: 'Заето', inactive: 'Неактивно' },
    EMPLOYEE_STATUS_LABELS: { active: 'Активен', inactive: 'Неактивен', terminated: 'Прекратен' },
    REVIEW_TYPE_LABELS: {
        positive: 'Положителна',
        negative: 'Негативна',
        correction: 'Корекция',
        suggestion: 'Предложение'
    }
};

class EmployerDashboardComponent {
    constructor() {
        this.isInitialized = false;
        this.observer = null;
        this.chart = null;

        this.workplaces = [];
        this.employees = [];
        this.reviews = [];
        this.trustScore = 91;
    }

    init() {
        if (this.isInitialized) return;

        if (!document.getElementById('empStatGrid')) {
            // Компонентът може още да не е зареден от ComponentLoader – изчакай
            if (!this.observer) {
                this.observer = new MutationObserver(() => {
                    if (document.getElementById('empStatGrid')) {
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
                        console.warn('[EmployerDashboard] Елементите не се появиха.');
                    }
                }, 10000);
            }
            return;
        }

        this.isInitialized = true;

        this.loadData();
        this.renderHeader();
        this.renderStats();
        this.renderRecentReviews();
        this.renderWorkplaceStatuses();
        this.renderEmployeeStatuses();
        this.renderChart();

        console.log('[EmployerDashboard] Успешно инициализиран.');
    }

    /* ---------- Данни ---------- */

    loadData() {
        // Работни места – от localStorage (ако са създадени през WORKPLACES.html), иначе mock
        let workplaces = null;
        try {
            const raw = localStorage.getItem(EMPLOYER_DASHBOARD_CONFIG.WORKPLACES_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) workplaces = parsed;
            }
        } catch (err) {
            console.error('[EmployerDashboard] Грешка при четене на работни места:', err);
        }
        this.workplaces = workplaces || EMPLOYER_DASHBOARD_CONFIG.MOCK_WORKPLACES;

        this.employees = EMPLOYER_DASHBOARD_CONFIG.MOCK_EMPLOYEES;
        this.reviews = EMPLOYER_DASHBOARD_CONFIG.MOCK_REVIEWS;
        this.trustScore = EMPLOYER_DASHBOARD_CONFIG.TRUST_SCORE_HISTORY.slice(-1)[0].value;
    }

    /* ---------- Header ---------- */

    renderHeader() {
        const greeting = document.getElementById('empDashGreeting');
        if (greeting) greeting.textContent = `Здравейте, ${EMPLOYER_DASHBOARD_CONFIG.COMPANY_NAME}`;

        const dateEl = document.getElementById('empDashDate');
        if (dateEl) {
            const now = new Date();
            const dateStr = now.toLocaleDateString('bg-BG', {
                day: 'numeric', month: 'long', year: 'numeric'
            });
            dateEl.textContent = `Днес е ${dateStr}`;
        }
    }

    /* ---------- Статистики ---------- */

    renderStats() {
        const totalEmployees = this.employees.length;
        const activeEmployees = this.employees.filter(e => e.status === 'active').length;

        const totalWorkplaces = this.workplaces.length;
        const inactiveWorkplaces = this.workplaces.filter(w => w.status === 'inactive').length;
        const activeWorkplaces = totalWorkplaces - inactiveWorkplaces;

        const totalOpenings = this.workplaces
            .filter(w => w.status !== 'inactive')
            .reduce((sum, w) => sum + (Number(w.openings) || 0), 0);
        const totalPositions = this.workplaces
            .filter(w => w.status !== 'inactive')
            .reduce((sum, w) => sum + (Number(w.positions) || 0), 0);

        this.setText('statEmployees', totalEmployees);
        this.setText('statEmployeesSub', `${activeEmployees} активни`);

        this.setText('statWorkplaces', totalWorkplaces);
        this.setText('statWorkplacesSub', `${activeWorkplaces} активни · ${inactiveWorkplaces} неактивни`);

        this.setText('statOpenings', totalOpenings);
        this.setText('statOpeningsSub', `от общо ${totalPositions} позиции`);

        this.setText('statScore', this.trustScore);
        const scoreLabel = this.trustScore >= 90 ? 'Отличен'
                         : this.trustScore >= 75 ? 'Добър'
                         : this.trustScore >= 60 ? 'Среден'
                         : 'Нисък';
        const scoreBadge = document.getElementById('empScoreBadge');
        if (scoreBadge) scoreBadge.textContent = `${this.trustScore} / 100 – ${scoreLabel}`;
        const desc = this.getScoreDescription(this.trustScore);
        this.setText('statScoreSub', desc);
    }

    getScoreDescription(score) {
        if (score >= 90) return 'Отличен рейтинг';
        if (score >= 75) return 'Добър рейтинг';
        if (score >= 60) return 'Среден рейтинг';
        return 'Нисък рейтинг';
    }

    /* ---------- Последни рецензии ---------- */

    renderRecentReviews() {
        const container = document.getElementById('empRecentReviews');
        if (!container) return;

        if (!this.reviews.length) {
            container.innerHTML = `<div class="text-center text-muted py-4 small">Все още няма рецензии.</div>`;
            return;
        }

        let html = '';
        this.reviews.forEach(r => {
            const typeLabel = EMPLOYER_DASHBOARD_CONFIG.REVIEW_TYPE_LABELS[r.type] || r.type;
            const stars = '★'.repeat(r.rating) + '☆'.repeat(Math.max(0, 5 - r.rating));

            html += `
                <div class="emp-review-item">
                    <div class="emp-review-avatar">${this.escapeHtml(r.initial)}</div>
                    <div class="emp-review-body">
                        <div class="emp-review-top">
                            <span class="emp-review-name">${this.escapeHtml(r.employeeName)}</span>
                            <span class="emp-review-date">${this.escapeHtml(r.date)}</span>
                        </div>
                        <div class="emp-review-reason">${this.escapeHtml(r.reason)}</div>
                        <span class="emp-review-type type-${this.escapeHtml(r.type)}">${this.escapeHtml(typeLabel)}</span>
                        <div class="emp-review-stars">${stars}</div>
                    </div>
                </div>`;
        });

        container.innerHTML = html;
    }

    /* ---------- Работни места по статус ---------- */

    renderWorkplaceStatuses() {
        const container = document.getElementById('empWorkplaceStatusList');
        if (!container) return;

        const total = this.workplaces.length;
        const counts = { free: 0, occupied: 0, inactive: 0 };
        this.workplaces.forEach(w => { if (counts[w.status] != null) counts[w.status]++; });

        container.innerHTML = this.renderStatusRows(
            ['free', 'occupied', 'inactive'],
            counts,
            total,
            EMPLOYER_DASHBOARD_CONFIG.WORKPLACE_STATUS_LABELS
        );
    }

    /* ---------- Служители по статус ---------- */

    renderEmployeeStatuses() {
        const container = document.getElementById('empEmployeeStatusList');
        if (!container) return;

        const total = this.employees.length;
        const counts = { active: 0, inactive: 0, terminated: 0 };
        this.employees.forEach(e => { if (counts[e.status] != null) counts[e.status]++; });

        container.innerHTML = this.renderStatusRows(
            ['active', 'inactive', 'terminated'],
            counts,
            total,
            EMPLOYER_DASHBOARD_CONFIG.EMPLOYEE_STATUS_LABELS
        );
    }

    renderStatusRows(statuses, counts, total, labels) {
        return statuses.map(status => {
            const count = counts[status] || 0;
            const percent = total > 0 ? Math.round((count / total) * 100) : 0;
            return `
                <div class="emp-status-item">
                    <div class="emp-status-row">
                        <span class="emp-status-badge ${status}">${this.escapeHtml(labels[status])}</span>
                        <span class="emp-status-row-label">
                            ${count} от ${total} (${percent}%)
                        </span>
                        <span class="emp-status-row-count">${count}</span>
                    </div>
                    <div class="emp-status-bar">
                        <div class="emp-status-bar-fill ${status}" style="width: ${percent}%"></div>
                    </div>
                </div>`;
        }).join('');
    }

    /* ---------- График (Chart.js) ---------- */

    renderChart() {
        const canvas = document.getElementById('EmployerTrustScoreChart');
        if (!canvas || typeof Chart === 'undefined') return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (this.chart) this.chart.destroy();

        const history = EMPLOYER_DASHBOARD_CONFIG.TRUST_SCORE_HISTORY;
        const labels = history.map(h => h.label);
        const values = history.map(h => h.value);

        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Trust Score',
                    data: values,
                    borderColor: '#154d29',
                    backgroundColor: 'rgba(21, 77, 41, 0.08)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#154d29',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { top: 20 } },
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 60,
                        max: 100,
                        ticks: {
                            stepSize: 10,
                            color: '#adb5bd',
                            font: { size: 11 }
                        },
                        grid: { color: 'rgba(0, 0, 0, 0.05)' },
                        border: { display: false }
                    },
                    x: {
                        grid: { display: false },
                        ticks: {
                            color: '#495057',
                            font: { size: 11, weight: '500' }
                        },
                        border: { display: false }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#154d29',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        padding: 10,
                        cornerRadius: 8,
                        displayColors: false,
                        callbacks: {
                            label: (context) => 'Trust Score: ' + context.parsed.y + ' pts'
                        }
                    }
                }
            },
            plugins: [{
                id: 'valueLabels',
                afterDatasetsDraw(chart) {
                    const { ctx: c } = chart;
                    c.save();
                    c.font = 'bold 11px sans-serif';
                    c.fillStyle = '#154d29';
                    c.textAlign = 'center';
                    c.textBaseline = 'bottom';
                    chart.data.datasets.forEach((dataset, i) => {
                        chart.getDatasetMeta(i).data.forEach((point, idx) => {
                            c.fillText(dataset.data[idx], point.x, point.y - 8);
                        });
                    });
                    c.restore();
                }
            }]
        });
    }

    /* ---------- Помощни ---------- */

    setText(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    escapeHtml(str) {
        if (str == null) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
}

// Инициализация след зареждане на компонента
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof EmployerDashboardComponent !== 'undefined') {
            window.EmployerDashboard = new EmployerDashboardComponent();
            window.EmployerDashboard.init();
        }
    }, 100);
});
