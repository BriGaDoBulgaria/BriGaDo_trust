const TRUST_CHANGES_CONFIG = {
    API_BASE_URL: 'http://localhost:8080/api/v1',
    ENDPOINTS: { RECENT: '/trust/changes?limit=5', ALL: '/trust/changes?all=true' },

    // Показват се само последните 5 в таблицата долу
    MOCK_RECENT: [
        { id: 1, kind: "Оценка от работодател", reason: "Положителна месечна оценка", type: "Положителна", change: "+3" },
        { id: 2, kind: "Корекция",              reason: "Грешка в предишна оценка",     type: "Отрицателна", change: "-2" },
        { id: 3, kind: "Месечен бонус",         reason: "Нулево изоставане",            type: "Положителна", change: "+5" },
        { id: 4, kind: "Събитие",               reason: "Участие в обучение",           type: "Положителна", change: "+1" },
        { id: 5, kind: "Забавяне",              reason: "Закъсняло изпращане",          type: "Отрицателна", change: "-1" }
    ]
};

/*
class TrustChangesApiService {
    static async fetchRecent() {
        const r = await fetch(`${TRUST_CHANGES_CONFIG.API_BASE_URL}${TRUST_CHANGES_CONFIG.ENDPOINTS.RECENT}`);
        if (!r.ok) throw new Error(r.status);
        return r.json();
    }
}
*/

class TrustChangesComponent {
    constructor() {
        this.tableBody = document.getElementById('trustChangesTableBody');
        if (this.tableBody) this.init();
        else console.warn('[TrustChanges] Table body не е намерен.');
    }

    init() { this.render(TRUST_CHANGES_CONFIG.MOCK_RECENT); }

    render(rows) {
        if (!rows || !rows.length) {
            this.tableBody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">Няма промени.</td></tr>`;
            return;
        }
        let html = '';
        rows.forEach(r => {
            const typeClass = r.type === 'Положителна' ? 'type-positive'
                            : r.type === 'Отрицателна' ? 'type-negative' : 'type-neutral';
            const valClass  = r.change.trim().startsWith('-') ? 'change-down' : 'change-up';
            html += `
                <tr>
                    <td class="trust-changes-kind">${r.kind}</td>
                    <td class="trust-changes-reason">${r.reason}</td>
                    <td><span class="trust-changes-type ${typeClass}">${r.type}</span></td>
                    <td class="text-end"><span class="trust-change-value ${valClass}">${r.change}</span></td>
                </tr>`;
        });
        this.tableBody.innerHTML = html;
    }
}
// Инстанцията се създава в inline script-а на страницата (виж интеграцията)
