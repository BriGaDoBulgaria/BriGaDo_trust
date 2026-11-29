// JS/FRONTEND/COMPONENTS/pastContractsList.js

const PAST_LIST_CONFIG = {
    // MOCK DATA - Заменете с API call в бъдеще
    MOCK_CONTRACTS: [
        {
            id: 1,
            company: "Kaufland България",
            initial: "K",
            start: "01.01.2023",
            end: "31.12.2023",
            salary: "1200 лв.",
            status: "Приключен",
            rating: 4.5
        },
        {
            id: 2,
            company: "Lidl България",
            initial: "L",
            start: "01.06.2021",
            end: "31.12.2022",
            salary: "1150 лв.",
            status: "Приключен",
            rating: 3.0
        },
        {
            id: 3,
            company: "Billa България",
            initial: "B",
            start: "15.03.2020",
            end: "30.05.2021",
            salary: "980 лв.",
            status: "Приключен",
            rating: 5.0
        },
        {
            id: 4,
            company: "Fantastico",
            initial: "F",
            start: "10.01.2019",
            end: "28.02.2020",
            salary: "950 лв.",
            status: "Приключен",
            rating: 2.5
        }
    ]
};

class PastContractsListComponent {
    constructor() {
        this.tableBody = document.getElementById('pastContractsTableBody');
        this.countSpan = document.getElementById('totalPastContractsCount');

        if (this.tableBody) {
            this.init();
        } else {
            console.warn('[PastContractsList] Table body element not found.');
        }
    }

    init() {
        this.renderData(PAST_LIST_CONFIG.MOCK_CONTRACTS);
    }

    /**
     * Генерира HTML за звездите (пълни и празни)
     */
    generateStars(rating) {
        let starsHtml = '';
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        // Пълни звезди
        for (let i = 0; i < fullStars; i++) {
            starsHtml += '<i class="bi bi-star-fill"></i>';
        }

        // Половин звезда (ако има такава логика, иначе просто пълна или празна)
        if (hasHalfStar) {
            starsHtml += '<i class="bi bi-star-half"></i>';
        }

        // Празни звезди
        for (let i = 0; i < emptyStars; i++) {
            starsHtml += '<i class="bi bi-star star-empty"></i>';
        }

        return `<div class="star-rating" title="${rating}/5">${starsHtml}</div>`;
    }

    renderData(contracts) {
        if (!contracts || contracts.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-4 text-muted">
                        Няма налична история на договорите.
                    </td>
                </tr>`;
            this.countSpan.innerText = "0";
            return;
        }

        let html = '';
        contracts.forEach(c => {
            // Определяне на клас за статуса (за бъдеща употреба)
            const statusClass = c.status === 'Активен' ? 'status-active' : 'status-completed';

            html += `
                <tr>
                    <td class="ps-3">
                        <div class="company-cell-wrapper">
                            <div class="company-logo-mini">${c.initial}</div>
                            <div class="company-name-text">${c.company}</div>
                        </div>
                    </td>
                    <td>${c.start}</td>
                    <td>${c.end}</td>
                    <td class="salary-text">${c.salary}</td>
                    <td><span class="status-badge-row ${statusClass}">${c.status}</span></td>
                    <td class="pe-3 text-end">
                        ${this.generateStars(c.rating)}
                    </td>
                </tr>
            `;
        });

        this.tableBody.innerHTML = html;
        this.countSpan.innerText = contracts.length;
    }
}
