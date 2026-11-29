const TRUST_OVERLAY_CONFIG = {
    API_BASE_URL: 'http://localhost:8080/api/v1',
    ENDPOINTS: { ALL: '/trust/changes?all=true' },

    MOCK_ALL: [
        { date: "01.08.2025", kind: "Оценка от работодател", reason: "Положителна месечна оценка", type: "Положителна", change: "+3" },
        { date: "15.07.2025", kind: "Месечен бонус",         reason: "Нулево изоставане",           type: "Положителна", change: "+5" },
        { date: "02.07.2025", kind: "Корекция",              reason: "Грешка в предишна оценка",    type: "Отрицателна", change: "-2" },
        { date: "20.06.2025", kind: "Събитие",               reason: "Участие в обучение",          type: "Положителна", change: "+1" },
        { date: "05.06.2025", kind: "Забавяне",              reason: "Закъсняло изпращане",         type: "Отрицателна", change: "-1" },
        { date: "12.05.2025", kind: "Промоция",              reason: "Повишение в длъжност",        type: "Положителна", change: "+4" },
        { date: "28.04.2025", kind: "Неутрален запис",       reason: "Административна промяна",     type: "Неутрална",   change: "0" }
    ]
};

/*
class TrustOverlayApiService {
    static async fetchAll() {
        const r = await fetch(`${TRUST_OVERLAY_CONFIG.API_BASE_URL}${TRUST_OVERLAY_CONFIG.ENDPOINTS.ALL}`);
        if (!r.ok) throw new Error(r.status);
        return r.json();
    }
}
*/

class TrustChangesOverlayComponent {
    constructor() {
        this.overlay = document.getElementById('trustChangesOverlay');
        this.body    = document.getElementById('trustChangesOverlayBody');
        if (!this.overlay || !this.body) {
            console.warn('[TrustOverlay] Елементите не са намерени.');
            return;
        }
        this.init();
    }

    init() {
        this.setupTriggers();
        this.render(TRUST_OVERLAY_CONFIG.MOCK_ALL);
    }

    /* Event delegation – работи за всеки бутон с data-overlay="trust-changes",
       независимо дали е в sidebar-а или в картата, и независимо от реда на зареждане. */
    setupTriggers() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('[data-overlay="trust-changes"]')) this.open();
            if (e.target.closest('[data-overlay-close="trust-changes"]')) this.close();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.overlay.classList.contains('is-open')) this.close();
        });
    }

    open() {
        this.overlay.classList.add('is-open');
        this.overlay.setAttribute('aria-hidden', 'false');
        document.body.classList.add('tco-lock');
    }

    close() {
        this.overlay.classList.remove('is-open');
        this.overlay.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('tco-lock');
    }

    render(rows) {
        if (!rows || !rows.length) {
            this.body.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">Няма промени.</td></tr>`;
            return;
        }
        let html = '';
        rows.forEach(r => {
            const typeClass = r.type === 'Положителна' ? 'type-positive'
                            : r.type === 'Отрицателна' ? 'type-negative' : 'type-neutral';
            const valClass  = r.change.trim().startsWith('-') ? 'change-down' : 'change-up';
            html += `
                <tr>
                    <td class="text-muted">${r.date}</td>
                    <td class="trust-changes-kind">${r.kind}</td>
                    <td class="trust-changes-reason">${r.reason}</td>
                    <td><span class="trust-changes-type ${typeClass}">${r.type}</span></td>
                    <td class="text-end"><span class="trust-change-value ${valClass}">${r.change}</span></td>
                </tr>`;
        });
        this.body.innerHTML = html;
    }
}
