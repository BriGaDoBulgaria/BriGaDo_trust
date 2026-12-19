/**
 * Определя ролята на потребителя и зарежда съответния sidebar.
 *
 * Ролята се пази в localStorage под ключ "brigado_role":
 *   - "employee"  (по подразбиране)
 *   - "employer"
 *   - "agency"
 */
const RoleHelper = {
    STORAGE_KEY: 'brigado_role',

    SIDEBARS: {
        employee: '/HTML/COMPONENTS/sidebarEmployee.html',
        employer: '/HTML/COMPONENTS/sidebarEmployer.html',
        agency: '/HTML/COMPONENTS/sidebarAgency.html'
    },

    getRole() {
        try {
            const role = localStorage.getItem(RoleHelper.STORAGE_KEY);
            if (role && RoleHelper.SIDEBARS[role]) return role;
        } catch (err) {
            console.error('[RoleHelper] Грешка при четене на ролята:', err);
        }
        return 'employee';
    },

    setRole(role) {
        if (!RoleHelper.SIDEBARS[role]) return;
        try {
            localStorage.setItem(RoleHelper.STORAGE_KEY, role);
        } catch (err) {
            console.error('[RoleHelper] Грешка при запис на ролята:', err);
        }
    },

    getSidebarPath() {
        return RoleHelper.SIDEBARS[RoleHelper.getRole()];
    },

    /**
     * Зарежда подходящия sidebar в контейнера #sidebar-placeholder.
     * Извиква се при DOMContentLoaded на общите страници (COMMON/).
     */
    loadSidebar(selector = '#sidebar-placeholder') {
        const placeholder = document.querySelector(selector);
        if (!placeholder) return;

        const path = RoleHelper.getSidebarPath();
        fetch(path)
            .then(res => {
                if (!res.ok) throw new Error(`${res.status}`);
                return res.text();
            })
            .then(html => {
                placeholder.innerHTML = html;
                // Маркирай текущия раздел в sidebar-а като активен
                RoleHelper.markActiveSidebarItem();
            })
            .catch(err => {
                console.error(`[RoleHelper] Неуспешно зареждане на sidebar (${path}):`, err);
            });
    },

    /**
     * Намира линка в sidebar-а, който съвпада с текущия URL, и го маркира като активен.
     */
    markActiveSidebarItem() {
        const currentPath = window.location.pathname;

        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.classList.remove('active');
            const link = item.querySelector('.sidebar-link');
            if (link && link.getAttribute('href') === currentPath) {
                item.classList.add('active');
            }
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // Ако страницата има общ #sidebar-placeholder, зареди съответния sidebar
    if (document.getElementById('sidebar-placeholder')) {
        RoleHelper.loadSidebar();
    }
});
