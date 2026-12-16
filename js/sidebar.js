/**
 * 侧边栏与顶部全局交互组件 - 康复管理系统 V2.0 原型
 * 统一提供侧边栏导航、二级菜单自动展开、演示角色身份切换与站内消息通知
 */

const menuItems = [
    {
        id: 'dashboard',
        icon: 'fas fa-tachometer-alt',
        text: '系统概览',
        path: '../pages/dashboard.html'
    },
    {
        id: 'rehab_patients',
        icon: 'fas fa-user-injured',
        text: '康复患者管理',
        path: '#',
        subMenu: [
            {
                id: 'patients',
                icon: 'fas fa-address-book',
                text: '患者管理',
                path: '../pages/patients.html'
            },
            {
                id: 'assessment_tasks',
                icon: 'fas fa-clipboard-check',
                text: '康复评估',
                path: '../pages/assessment_tasks.html'
            },
            {
                id: 'emr_records',
                icon: 'fas fa-file-medical',
                text: '评估文书',
                path: '../pages/emr_records.html'
            },
            {
                id: 'prsp_plans',
                icon: 'fas fa-notes-medical',
                text: 'PRSP 康复计划',
                path: '../pages/prsp_plans.html'
            },
            {
                id: 'schedule',
                icon: 'fas fa-calendar-alt',
                text: '康复任务排班',
                path: '../pages/schedule.html'
            },
            {
                id: 'therapist_schedule',
                icon: 'fas fa-user-clock',
                text: '治疗师排班查询',
                path: '../pages/therapist_schedule.html'
            },
            {
                id: 'treatment',
                icon: 'fas fa-procedures',
                text: '康复任务执行',
                path: '../pages/treatment.html'
            },
            {
                id: 'billing',
                icon: 'fas fa-file-invoice-dollar',
                text: '计费管理',
                path: '../pages/billing.html'
            }
        ]
    },
    {
        id: 'report',
        icon: 'fas fa-chart-bar',
        text: '统计报表',
        path: '#',
        subMenu: [
            {
                id: 'report_personal',
                icon: 'fas fa-user-check',
                text: '个人工作量统计',
                path: '../pages/report.html?type=personal_workload'
            },
            {
                id: 'report_dept',
                icon: 'fas fa-hospital',
                text: '科室工作量统计',
                path: '../pages/report.html?type=dept_workload'
            },
            {
                id: 'report_patient_billing',
                icon: 'fas fa-file-invoice-dollar',
                text: '患者任务及计费统计',
                path: '../pages/report.html?type=patient_billing'
            },
            {
                id: 'report_icf',
                icon: 'fas fa-chart-line',
                text: 'ICF-17 疗效与改善率',
                path: '../pages/report.html?type=icf_analysis'
            }
        ]
    },
    {
        id: 'basedata',
        icon: 'fas fa-database',
        text: '基础数据管理',
        path: '#',
        subMenu: [
            {
                id: 'icf_config',
                icon: 'fas fa-sliders-h',
                text: 'ICF量表与映射配置',
                path: '../pages/icf_config.html'
            },
            {
                id: 'emr_templates',
                icon: 'fas fa-file-signature',
                text: '病历与评估模板配置',
                path: '../pages/emr_templates.html'
            },
            {
                id: 'treatment_items',
                icon: 'fas fa-list-alt',
                text: '治疗项目管理',
                path: '../pages/treatment_items.html'
            },
            {
                id: 'treatment_devices',
                icon: 'fas fa-medkit',
                text: '治疗设备管理',
                path: '../pages/treatment_devices.html'
            }
        ]
    },
    {
        id: 'settings',
        icon: 'fas fa-cog',
        text: '系统设置',
        path: '#',
        subMenu: [
            {
                id: 'roles',
                icon: 'fas fa-user-tag',
                text: '角色管理',
                path: '../pages/roles.html'
            },
            {
                id: 'staff',
                icon: 'fas fa-users-cog',
                text: '员工管理',
                path: '../pages/staff.html'
            }
        ]
    }
];

function initSidebar(currentPageId) {
    createSidebarElement();
    setActivePage(currentPageId);
    bindMenuEvents();
    initUserInfoAndTools();
}

function createSidebarElement() {
    const sidebarContainer = document.querySelector('.sidebar');
    if (!sidebarContainer || sidebarContainer.querySelector('.nav-menu')) {
        return;
    }

    let sidebarHTML = `
        <div class="logo">
            <i class="fas fa-heartbeat"></i>康复管理系统
        </div>
        <ul class="nav-menu">
    `;

    for (let i = 0; i < menuItems.length; i++) {
        const item = menuItems[i];
        sidebarHTML += `
            <li class="nav-item ${item.subMenu ? 'has-submenu' : ''}" data-page="${item.path}" id="menu-${item.id}">
                <i class="${item.icon}"></i>
                <span>${item.text}</span>
                ${item.subMenu ? '<i class="fas fa-angle-down submenu-icon"></i>' : ''}
            </li>
        `;

        if (item.subMenu) {
            sidebarHTML += `<ul class="submenu" id="submenu-${item.id}">`;
            for (let j = 0; j < item.subMenu.length; j++) {
                const subItem = item.subMenu[j];
                sidebarHTML += `
                    <li class="submenu-item" data-page="${subItem.path}" data-parent="${item.id}" id="menu-${subItem.id}">
                        <i class="${subItem.icon}"></i>
                        <span>${subItem.text}</span>
                    </li>
                `;
            }
            sidebarHTML += `</ul>`;
        }
    }

    sidebarHTML += `</ul>`;
    sidebarContainer.innerHTML = sidebarHTML;
}

function setActivePage(pageId) {
    document.querySelectorAll('.nav-item, .submenu-item').forEach(function(item) {
        item.classList.remove('active');
    });

    const activeItem = document.getElementById('menu-' + pageId);
    if (activeItem) {
        activeItem.classList.add('active');
        const parentId = activeItem.getAttribute('data-parent');
        if (parentId) {
            const parentNav = document.getElementById('menu-' + parentId);
            const submenu = document.getElementById('submenu-' + parentId);
            if (parentNav) parentNav.classList.add('expanded');
            if (submenu) submenu.classList.add('active');
        }
    }
}

function bindMenuEvents() {
    document.querySelectorAll('.nav-item').forEach(function(item) {
        item.addEventListener('click', function(e) {
            if (this.classList.contains('has-submenu')) {
                e.preventDefault();
                const submenuId = 'submenu-' + this.id.replace('menu-', '');
                const submenu = document.getElementById(submenuId);
                if (submenu) {
                    submenu.classList.toggle('active');
                    this.classList.toggle('expanded');
                }
            } else {
                const targetPage = this.getAttribute('data-page');
                if (targetPage && targetPage !== '#') {
                    window.location.href = targetPage;
                }
            }
        });
    });

    document.querySelectorAll('.submenu-item').forEach(function(item) {
        item.addEventListener('click', function() {
            const targetPage = this.getAttribute('data-page');
            if (targetPage && targetPage !== '#') {
                window.location.href = targetPage;
            }
        });
    });
}

function initUserInfoAndTools() {
    const userInfoContainer = document.querySelector('.user-info');
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const logoutBtn = document.getElementById('logoutBtn');

    if (window.RehabStore && userInfoContainer) {
        const actor = window.RehabStore.getCurrentActor();

        if (userName) {
            userName.textContent = actor.name;
        }
        if (userAvatar) {
            userAvatar.textContent = actor.name ? actor.name.charAt(0) : 'U';
        }

        // 注入站内消息铃铛与抽屉
        if (!document.getElementById('notifyTrigger')) {
            const notifications = window.RehabStore.getNotificationsForActor(actor.id);
            const unreadCount = notifications.filter(function(n) { return !n.read; }).length;

            const bell = document.createElement('div');
            bell.id = 'notifyTrigger';
            bell.className = 'notify-trigger';
            bell.title = '消息提醒';
            bell.innerHTML = `<i class="fas fa-bell"></i>${unreadCount > 0 ? `<span class="notify-badge" id="notifyBadge">${unreadCount}</span>` : ''}`;
            userInfoContainer.insertBefore(bell, userAvatar);

            const panel = document.createElement('div');
            panel.id = 'notifyPanel';
            panel.className = 'notify-panel';
            panel.innerHTML = `
                <div class="notify-panel-header">
                    <span>消息提醒</span>
                    <button type="button" class="row-btn" id="markAllReadBtn">全部已读</button>
                </div>
                <div class="notify-panel-body" id="notifyListBody"></div>
            `;
            document.body.appendChild(panel);

            function renderNotifyList() {
                const list = window.RehabStore.getNotificationsForActor(actor.id);
                const unread = list.filter(function(n) { return !n.read; }).length;
                const badgeEl = document.getElementById('notifyBadge');
                if (unread > 0) {
                    if (badgeEl) {
                        badgeEl.textContent = unread;
                    } else {
                        bell.innerHTML = `<i class="fas fa-bell"></i><span class="notify-badge" id="notifyBadge">${unread}</span>`;
                    }
                } else if (badgeEl) {
                    badgeEl.remove();
                }

                const bodyEl = document.getElementById('notifyListBody');
                if (list.length === 0) {
                    bodyEl.innerHTML = '<div class="notify-empty">暂无消息提醒</div>';
                    return;
                }
                bodyEl.innerHTML = list.map(function(n) {
                    return `
                        <div class="notify-item${n.read ? '' : ' is-unread'}" data-nid="${n.id}" data-link="${window.RehabStore.escapeHtml(n.link || '')}">
                            <div class="notify-item-title">
                                <span>${window.RehabStore.escapeHtml(n.title)}</span>
                                <span class="notify-item-time">${window.RehabStore.escapeHtml(n.createdAt)}</span>
                            </div>
                            <div class="notify-item-content">${window.RehabStore.escapeHtml(n.content)}</div>
                        </div>
                    `;
                }).join('');
            }

            renderNotifyList();

            bell.addEventListener('click', function(e) {
                e.stopPropagation();
                renderNotifyList();
                panel.classList.toggle('is-open');
            });

            document.getElementById('markAllReadBtn').addEventListener('click', function(e) {
                e.stopPropagation();
                window.RehabStore.markAllNotificationsRead(actor.id);
                renderNotifyList();
            });

            document.getElementById('notifyListBody').addEventListener('click', function(e) {
                const item = e.target.closest('.notify-item');
                if (!item) return;
                const nid = item.getAttribute('data-nid');
                const link = item.getAttribute('data-link');
                window.RehabStore.markNotificationRead(nid);
                renderNotifyList();
                if (link) {
                    window.location.href = link;
                }
            });

            document.addEventListener('click', function(e) {
                if (!e.target.closest('#notifyPanel') && !e.target.closest('#notifyTrigger')) {
                    panel.classList.remove('is-open');
                }
            });
        }
    } else {
        const userData = localStorage.getItem('rehab_system_user')
            ? JSON.parse(localStorage.getItem('rehab_system_user'))
            : { name: '管理员', token: 'mock-token' };
        if (userName) userName.textContent = userData.name || '管理员';
        if (userAvatar) userAvatar.textContent = (userData.name || '管').charAt(0);
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('确定要退出登录吗？')) {
                localStorage.removeItem('rehab_system_user');
                window.location.href = '../index.html';
            }
        });
    }
}

window.initSidebar = initSidebar;
window.setActivePage = setActivePage;
