
/**
 * ==========================================
 * CONFIGURATION & API INFRASTRUCTURE
 * ==========================================
 */
const PAST_CONTRACTS_CONFIG = {
    // Base URL for your backend API
    API_BASE_URL: 'http://localhost:8080/api/v1',

    // Endpoints
    ENDPOINTS: {
        GET_CONTRACTS: '/contracts/history',
        GET_CONTRACT_DETAILS: '/contracts/details'
    },

    // Mock Data (Used when API is commented out or unavailable)
    MOCK_DATA: [
        {
            id: 1,
            company: "Kaufland България",
            role: "Продавач-консултант",
            startDate: "01.01.2023",
            endDate: "31.12.2023",
            status: "Приключен",
            logoInitial: "K"
        },
        {
            id: 2,
            company: "Lidl България",
            role: "Складов работник",
            startDate: "01.06.2021",
            endDate: "31.12.2022",
            status: "Приключен",
            logoInitial: "L"
        },
        {
            id: 3,
            company: "Billa България",
            role: "Касиер",
            startDate: "15.03.2020",
            endDate: "30.05.2021",
            status: "Приключен",
            logoInitial: "B"
        }
    ]
};

/**
 * ==========================================
 * API SERVICE LAYER (Commented Out)
 * ==========================================
 */
/*
class PastContractsApiService {
    static async fetchContracts() {
        try {
            const response = await fetch(`${PAST_CONTRACTS_CONFIG.API_BASE_URL}${PAST_CONTRACTS_CONFIG.ENDPOINTS.GET_CONTRACTS}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error("API Fetch Failed:", error);
            return null;
        }
    }

    static async fetchContractDetails(contractId) {
        try {
            const response = await fetch(`${PAST_CONTRACTS_CONFIG.API_BASE_URL}${PAST_CONTRACTS_CONFIG.ENDPOINTS.GET_CONTRACT_DETAILS}/${contractId}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error("API Fetch Details Failed:", error);
            return null;
        }
    }
}
*/

/**
 * ==========================================
 * COMPONENT LOGIC
 * ==========================================
 */

 class PastContractsModalComponent {
     constructor() {
         this.container = document.getElementById('pastContractsListContainer');
         this.modalElement = document.getElementById('pastContractsModal');

         if (this.modalElement && typeof bootstrap !== 'undefined') {
             this.bsModal = new bootstrap.Modal(this.modalElement);
         }

         this.init();
     }

     init() {
         this.setupGlobalEventListeners();
         // Не зареждаме данни веднага, защото модалът е скрит.
         // Данните ще се заредят, когато потребителят натисне "Детайли".
     }

     /**
      * Свързва бутоните от картата с този модал чрез Event Delegation
      */
     setupGlobalEventListeners() {
         document.addEventListener('click', (e) => {
             // Проверяваме дали кликнатият елемент ИЛИ някой от родителите му е бутонът
             const btn = e.target.closest('.past-contract-btn');

             if (btn) {
                 const contractId = btn.getAttribute('data-contract-id');
                 if (contractId) {
                     this.handleDetailClick(parseInt(contractId));
                 }
             }
         });
     }

     /**
      * Основна логика при клик на "Детайли"
      */
     handleDetailClick(id) {
         console.log(`Отваряне на детайли за договор ID: ${id}`);

         // 1. Отваряме модала
         if (this.bsModal) {
             this.bsModal.show();
         }

         // 2. Зареждаме конкретните данни за този договор
         this.loadContractDetails(id);
     }

     loadContractDetails(id) {
         this.renderLoading();

         // --- MOCK DATA LOGIC ---
         setTimeout(() => {
             const contract = PAST_CONTRACTS_CONFIG.MOCK_DATA.find(c => c.id === id);

             if (contract) {
                 // Тук може да рендерираш по-детайлна информация в модала
                 // За момента просто показваме списъка, но вече знаем кой ID е избран
                 this.renderList(PAST_CONTRACTS_CONFIG.MOCK_DATA);

                 // ОПЦИОНАЛНО: Може да промениш заглавието на модала според договора
                 const titleEl = document.getElementById('pastContractsModalLabel');
                 if(titleEl) titleEl.innerText = `Детайли: ${contract.company}`;
             } else {
                 this.renderError();
             }
         }, 300);

         /*
         // --- REAL API LOGIC ---
         PastContractsApiService.fetchContractDetails(id).then(data => {
              if (data) this.renderDetails(data);
              else this.renderError();
         });
         */
     }

     renderList(contracts) {
         // ... същият код за рендиране на списъка както преди ...
         if (!contracts || contracts.length === 0) {
             this.container.innerHTML = `<div class="text-center text-muted py-4">Няма намерени минали договори.</div>`;
             return;
         }

         let html = '';
         contracts.forEach(contract => {
             const logoUrl = `https://placehold.co/40x40/154d29/ffffff?text=${contract.logoInitial}`;
             html += `
                 <div class="past-contract-item-card">
                     <div class="past-contract-logo-box">
                         <img src="${logoUrl}" alt="${contract.company}">
                     </div>
                     <div class="past-contract-info-col">
                         <div class="past-contract-company-name">${contract.company}</div>
                         <div class="past-contract-role">${contract.role}</div>
                         <div class="past-contract-period-text">Период: ${contract.startDate} - ${contract.endDate}</div>
                     </div>
                     <div class="past-contract-status-badge">${contract.status}</div>
                     <!-- В модала може би не искаш отново бутон "Детайли", а просто текст или друг action -->
                 </div>
             `;
         });
         this.container.innerHTML = html;
     }

     renderLoading() {
         this.container.innerHTML = `<div class="text-center py-5"><div class="spinner-border text-success" role="status"></div></div>`;
     }

     renderError() {
         this.container.innerHTML = `<div class="alert alert-danger m-0">Възникна грешка при зареждането.</div>`;
     }

     open() {
         if (this.bsModal) this.bsModal.show();
     }
 }
