class ComponentLoader {
    static async load(selector, componentPath) {
        const element = document.querySelector(selector);

        // Ако елементът не съществува, пропусни
        if (!element) {
            console.info(`[ComponentLoader] ${selector} не е намерен - пропускам`);
            return;
        }

        try {
            const response = await fetch(componentPath);

            // Ако файлът не съществува (404 или друг статус), пропусни
            if (!response.ok) {
                console.error(`[ComponentLoader] ${componentPath} не съществува (${response.status}) - пропускам`);
                return;
            }

            const html = await response.text();
            element.innerHTML = html;
            console.log(`[ComponentLoader] Успешно зареден: ${selector} <- ${componentPath}`);
        } catch (error) {
            console.error(`[ComponentLoader] Грешка при ${componentPath}:`, error);
        }
    }

    static async loadAll(components) {
        // Филтрирай само тези, които имат съществуващ placeholder
        const validComponents = components.filter(c => document.querySelector(c.selector));

        if (validComponents.length === 0) {
            console.warn('[ComponentLoader] Няма валидни placeholder елементи.');
            return;
        }

        const promises = validComponents.map(c => this.load(c.selector, c.path));
        await Promise.all(promises);
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    await ComponentLoader.loadAll([
        { selector: '#navbar-placeholder', path: '/HTML/COMPONENTS/navbar.html' },
        { selector: '#mainPageText-placeholder', path: '/HTML/COMPONENTS/mainPageText.html' },
        { selector: '#mainPageTrustScore-placeholder', path: '/HTML/COMPONENTS/mainPageTrustScore.html' },
        { selector: '#mainPageFeatureRow-placeholder', path: '/HTML/COMPONENTS/mainPageFeatureRow.html' },
        { selector: '#mainPageStatRow-placeholder', path: '/HTML/COMPONENTS/mainPageStatRow.html' },

        // Navbar for signed in users
        { selector: '#navbar-registered-placeholder', path: '/HTML/COMPONENTS/navbar-registered.html' },
        { selector: '#sidebarEmployee-placeholder', path: '/HTML/COMPONENTS/sidebarEmployee.html' },

        // Dashboard components
        { selector: '#dashboard-trustScore-placeholder', path: '/HTML/COMPONENTS/DASH/trustScoreModule.html' },
        { selector: '#monthlyStatus-placeholder', path: '/HTML/COMPONENTS/DASH/monthlyStatus.html' },
        { selector: '#trustScoreChart-placeholder', path: '/HTML/COMPONENTS/DASH/trustScoreChart.html' },
        { selector: '#criteriaScores-placeholder', path: '/HTML/COMPONENTS/DASH/criteriaScores.html' },
        { selector: '#currentEmployer-placeholder', path: '/HTML/COMPONENTS/DASH/currentEmployer.html' },
        { selector: '#recentRatings-placeholder', path: '/HTML/COMPONENTS/DASH/recentRatings.html' },
        { selector: '#tipsRow-placeholder', path: '/HTML/COMPONENTS/DASH/tipsRow.html' },

        // НОВ КОМПОНЕНТ: Минали договори
        { selector: '#pastContracts-placeholder', path: '/HTML/COMPONENTS/DASH/pastContracts.html' },
      { selector: '#pastContractsModal-placeholder', path: '/HTML/COMPONENTS/DASH/pastContractsModal.html' },
      { selector: '#pastContractsList-placeholder', path: '/HTML/COMPONENTS/DASH/pastContractsList.html' },


        // FAQ
      { selector: '#faq-placeholder', path: '/HTML/COMPONENTS/faqComponent.html' },

      //Съобщения
      { selector: '#messagesFolders-placeholder', path: '/HTML/COMPONENTS/MESSAGES/messagesFolders.html' },
      { selector: '#messagesList-placeholder', path: '/HTML/COMPONENTS/MESSAGES/messagesList.html' },
      { selector: '#messageViewer-placeholder', path: '/HTML/COMPONENTS/MESSAGES/messageViewer.html' },

      // Формуляр рецензии
      { selector: '#reviewForm-placeholder', path: '/HTML/COMPONENTS/FORMS/reviewForm.html' },
      { selector: '#reviewEmployeeForm-placeholder', path: '/HTML/COMPONENTS/FORMS/reviewEmployeeForm.html' },

      // Работодателска секция
      { selector: '#employerDashboard-placeholder', path: '/HTML/COMPONENTS/EMPLOYER/employerDashboard.html' },
      { selector: '#employeesTable-placeholder', path: '/HTML/COMPONENTS/EMPLOYER/employeesTable.html' },
      { selector: '#workplacesTable-placeholder', path: '/HTML/COMPONENTS/EMPLOYER/workplacesTable.html' },
      { selector: '#sidebarEmployer-placeholder', path: '/HTML/COMPONENTS/sidebarEmployer.html' },


        // Регистрация
      { selector: '#regselection-placeholder', path: '/HTML/COMPONENTS/registerSelectionPage.html' },
      { selector: '#trustScoreChanges-placeholder', path: '/HTML/COMPONENTS/DASH/trustScoreChanges.html' },
      { selector: '#trustScoreChangesOverlay-placeholder', path: '/HTML/COMPONENTS/DASH/trustScoreChangesOverlay.html' }
    ]);

    // 2. СЕГА HTML-ът е наличен, затова инициализираме JS логиката
    if (typeof PastContractsModalComponent !== 'undefined') {
        window.PastContractsModal = new PastContractsModalComponent();
        console.log('[PastContractsModal] Успешно инициализиран след зареждане на компонентите.');
    }

    // ОПЦИОНАЛНО: Автоматично свързване на бутона от картата с модала
        // Тъй като HTML-ът се зарежда асинхронно, това трябва да стане СЛЕД loadAll
        setTimeout(() => {
            const viewBtn = document.querySelector('#pastContracts-placeholder .btn-view-contracts');
            // Увери се, че бутонът в pastContracts.html има този клас или ID

            if (viewBtn && window.PastContractsModal) {
                viewBtn.addEventListener('click', () => {
                    window.PastContractsModal.open();
                });
            }
        }, 100); // Малък таймаут, за да сме сигурни, че DOM-ът е готов
});
