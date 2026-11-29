const MESSAGES_CONFIG = {
    API_BASE_URL: 'http://localhost:8080/api/v1',
    ENDPOINTS: {
        GET_FOLDERS: '/messages/folders',
        GET_MESSAGES: '/messages',
        GET_MESSAGE: '/messages'
    },

    MOCK_MESSAGES: [
        {
            id: 1,
            folder: 'inbox',
            sender: 'HR Отдел - Lidl България',
            email: 'hr@lidl.bg',
            initial: 'L',
            subject: 'Договорът ти е подновен',
            preview: 'Уважаеми служител, вашият договор беше успешно подновен за следващия период...',
            body: '<p>Уважаеми служител,</p><p>Вашият договор беше успешно подновен за следващия период. Моля, проверете документите в секция "Договори".</p><p>С уважение,<br>HR Отдел</p>',
            date: '30.11.2026',
            unread: true
        },
        {
            id: 2,
            folder: 'inbox',
            sender: 'BriGaDo TRUST',
            email: 'noreply@brigado.bg',
            initial: 'B',
            subject: 'Trust Score обновяване',
            preview: 'Вашият Trust Score беше актуализиран. Вижте детайлите в dashboard-а...',
            body: '<p>Здравейте,</p><p>Вашият Trust Score беше актуализиран след последната оценка от работодателя. Вижте детайлите в dashboard-а.</p>',
            date: '29.11.2026',
            unread: true
        },
        {
            id: 3,
            folder: 'inbox',
            sender: 'Контрол по качеството',
            email: 'quality@brigado.bg',
            initial: 'К',
            subject: 'Нова оценка от работодател',
            preview: 'Получихте нова оценка за месец Ноември 2026...',
            body: '<p>Здравейте,</p><p>Получихте нова оценка от работодателя за месец Ноември 2026. Оценката е 4.8/5.</p>',
            date: '28.11.2026',
            unread: true
        },
        {
            id: 4,
            folder: 'inbox',
            sender: 'Системни известия',
            email: 'system@brigado.bg',
            initial: 'С',
            subject: 'Добре дошли в BriGaDo TRUST',
            preview: 'Радваме се да сте част от платформата. Ето как да започнете...',
            body: '<p>Здравейте,</p><p>Радваме се да сте част от BriGaDo TRUST. Ето как да започнете:</p><ul><li>Попълнете профила си</li><li>Свържете се с работодателя</li><li>Следете Trust Score-а си</li></ul>',
            date: '15.10.2026',
            unread: false
        },
        {
            id: 5,
            folder: 'sent',
            sender: 'Вие',
            email: 'vqra.kostadinova@brigado.bg',
            initial: 'В',
            subject: 'Въпрос относно документ',
            preview: 'Здравейте, бих искала да попитам относно...',
            body: '<p>Здравейте,</p><p>Бих искала да попитам относно документите за договора ми.</p>',
            date: '20.11.2026',
            unread: false
        }
    ]
};

class MessagesComponent {
    constructor() {
        this.currentFolder = 'inbox';
        this.currentMessageId = null;
        this.messages = [...MESSAGES_CONFIG.MOCK_MESSAGES];

        this.listBody = document.getElementById('messagesListBody');
        this.viewerContent = document.getElementById('viewerContent');
        this.viewerEmpty = document.querySelector('.viewer-empty-state');

        if (this.listBody) {
            this.init();
        } else {
            console.warn('[MessagesComponent] Елементите не са намерени.');
        }
    }

    init() {
        this.setupFolderListeners();
        this.setupSearchListener();
        this.setupBackButton();
        this.renderMessages();
    }

    setupFolderListeners() {
        document.addEventListener('click', (e) => {
            const folderBtn = e.target.closest('.folder-item');
            if (folderBtn) {
                const folder = folderBtn.getAttribute('data-folder');
                this.switchFolder(folder);
            }
        });
    }

    setupSearchListener() {
        const searchInput = document.getElementById('messagesSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterMessages(e.target.value);
            });
        }
    }

    setupBackButton() {
        const backBtn = document.getElementById('backToListBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                document.getElementById('mainSection').classList.remove('viewer-active');
            });
        }
    }

    switchFolder(folder) {
        this.currentFolder = folder;

        // Update active folder UI
        document.querySelectorAll('.folder-item').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-folder') === folder);
        });

        // Update title
        const folderNames = {
            inbox: 'Входящи',
            sent: 'Изпратени',
            drafts: 'Чернови',
            archive: 'Архив',
            trash: 'Кошче'
        };
        document.getElementById('currentFolderTitle').innerText = folderNames[folder] || folder;

        this.renderMessages();
    }

    filterMessages(query) {
        const filtered = this.messages.filter(m =>
            m.folder === this.currentFolder &&
            (m.subject.toLowerCase().includes(query.toLowerCase()) ||
             m.sender.toLowerCase().includes(query.toLowerCase()))
        );
        this.renderMessagesList(filtered);
    }

    renderMessages() {
        const folderMessages = this.messages.filter(m => m.folder === this.currentFolder);
        document.getElementById('messagesCount').innerText = folderMessages.length;
        this.renderMessagesList(folderMessages);
    }

    renderMessagesList(messages) {
        if (!messages || !messages.length) {
            this.listBody.innerHTML = `
                <div class="text-center py-5 text-muted">
                    <i class="bi bi-inbox" style="font-size: 2rem; opacity: 0.3;"></i>
                    <p class="mt-2 mb-0 small">Няма съобщения в тази папка</p>
                </div>`;
            return;
        }

        let html = '';
        messages.forEach(m => {
            html += `
                <div class="message-row ${m.unread ? 'unread' : ''} ${m.id === this.currentMessageId ? 'active' : ''}"
                     data-message-id="${m.id}">
                    <div class="message-avatar">${m.initial}</div>
                    <div class="message-content">
                        <div class="message-sender">${m.sender}</div>
                        <div class="message-subject">${m.subject}</div>
                        <div class="message-preview">${m.preview}</div>
                    </div>
                    <div class="message-meta">
                        <div class="message-date">${m.date}</div>
                        ${m.unread ? '<span class="message-unread-dot"></span>' : ''}
                    </div>
                </div>`;
        });

        this.listBody.innerHTML = html;

        // Add click listeners to message rows
        this.listBody.querySelectorAll('.message-row').forEach(row => {
            row.addEventListener('click', () => {
                const id = parseInt(row.getAttribute('data-message-id'));
                this.openMessage(id);
            });
        });
    }

    openMessage(id) {
        const message = this.messages.find(m => m.id === id);
        if (!message) return;

        this.currentMessageId = id;

        // Mark as read
        message.unread = false;
        this.renderMessages();

        // Show viewer
        this.viewerEmpty.classList.add('d-none');
        this.viewerContent.classList.remove('d-none');

        // Populate viewer
        document.getElementById('viewerSubject').innerText = message.subject;
        document.getElementById('viewerAvatar').innerText = message.initial;
        document.getElementById('viewerSender').innerText = message.sender;
        document.getElementById('viewerEmail').innerText = message.email;
        document.getElementById('viewerDate').innerText = message.date;
        document.getElementById('viewerBody').innerHTML = message.body;

        // On tablet, show viewer
        if (window.innerWidth <= 1200) {
            document.getElementById('mainSection').classList.add('viewer-active');
        }
    }
}
