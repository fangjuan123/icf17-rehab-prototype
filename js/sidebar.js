/**
 * 侧边栏与顶部全局交互组件 - 康复管理系统 V2.1 浅色工作台版
 * 统一提供线性 SVG 导航菜单、二级菜单自动展开、站内消息通知与顶栏交互
 */

const NAV_SVG_ICONS = {
    logo: '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="rehabBrandGrad" x1="3" y1="2" x2="29" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#358BFF"/><stop offset="100%" stop-color="#145EE6"/></linearGradient></defs><rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="url(#rehabBrandGrad)"/><rect x="2" y="2" width="28" height="28" rx="7.5" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1"/><path d="M18.85 8.95A7.6 7.6 0 1 0 23.6 15.73" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2.2" stroke-linecap="round"/><rect x="14.6" y="10.8" width="2.8" height="10.4" rx="1.4" fill="#ffffff"/><rect x="10.8" y="14.6" width="10.4" height="2.8" rx="1.4" fill="#ffffff"/><circle cx="22.23" cy="11.64" r="1.95" fill="#ffffff"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    logout: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/></svg>',
    rehab_patients: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M16 11h6"/></svg>',
    schedule_exec: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>',
    patients: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3.5"/><polyline points="16 11 18 13 22 9"/></svg>',
    all_patients: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3.5"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a3.5 3.5 0 0 1 0 6.75"/></svg>',
    assessment_tasks: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>',
    emr_records: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
    prsp_plans: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>',
    schedule: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    therapist_schedule: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
    treatment: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    billing: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="6" y1="15" x2="10" y2="15"/></svg>',
    report: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="3" y1="20" x2="21" y2="20"/></svg>',
    report_personal: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    report_dept: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="1.5"/><line x1="9" y1="7" x2="9.01" y2="7"/><line x1="15" y1="7" x2="15.01" y2="7"/><line x1="9" y1="11" x2="9.01" y2="11"/><line x1="15" y1="11" x2="15.01" y2="11"/><path d="M9 21v-5h6v5"/></svg>',
    report_patient_billing: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l3-2 3 2 3-2 3 2 4-2V2z"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="14" y2="12"/></svg>',
    report_icf: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    basedata: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/></svg>',
    icf_config: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="15" cy="17" r="2"/></svg>',
    emr_templates: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
    treatment_items: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
    treatment_devices: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><line x1="8" y1="20" x2="16" y2="20"/><line x1="12" y1="16" x2="12" y2="20"/></svg>',
    settings: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    roles: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    staff: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="7" r="3.5"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/><path d="M17 11l1.5 1.5L22 9"/></svg>'
};

const menuItems = [
    {
        id: 'dashboard',
        text: '系统概览',
        path: '../pages/dashboard.html'
    },
    {
        id: 'rehab_patients',
        text: '康复患者管理',
        path: '#',
        subMenu: [
            {
                id: 'patients',
                text: '患者管理',
                path: '../pages/patients.html'
            },
            {
                id: 'assessment_tasks',
                text: '康复评估',
                path: '../pages/assessment_tasks.html'
            },
            {
                id: 'emr_records',
                text: '评估文书',
                path: '../pages/emr_records.html'
            },
            {
                id: 'all_patients',
                text: '全部患者查询',
                path: '../pages/all_patients.html'
            }
        ]
    },
    {
        id: 'schedule_exec',
        text: '排班与执行',
        path: '#',
        subMenu: [
            {
                id: 'prsp_plans',
                text: 'PRSP 康复计划',
                path: '../pages/prsp_plans.html'
            },
            {
                id: 'schedule',
                text: '康复任务排班',
                path: '../pages/schedule.html'
            },
            {
                id: 'therapist_schedule',
                text: '治疗师排班查询',
                path: '../pages/therapist_schedule.html'
            },
            {
                id: 'treatment',
                text: '康复任务执行',
                path: '../pages/treatment.html'
            }
        ]
    },
    {
        id: 'report',
        text: '统计报表',
        path: '#',
        subMenu: [
            {
                id: 'billing',
                text: '计费管理',
                path: '../pages/billing.html'
            },
            {
                id: 'report_personal',
                text: '个人工作量统计',
                path: '../pages/report.html?type=personal_workload'
            },
            {
                id: 'report_dept',
                text: '科室工作量统计',
                path: '../pages/report.html?type=dept_workload'
            },
            {
                id: 'report_patient_billing',
                text: '患者任务及计费统计',
                path: '../pages/report.html?type=patient_billing'
            },
            {
                id: 'report_icf',
                text: 'ICF-17 疗效与改善率',
                path: '../pages/report.html?type=icf_analysis'
            }
        ]
    },
    {
        id: 'basedata',
        text: '基础数据管理',
        path: '#',
        subMenu: [
            {
                id: 'icf_config',
                text: 'ICF量表与映射配置',
                path: '../pages/icf_config.html'
            },
            {
                id: 'emr_templates',
                text: '病历与评估模板配置',
                path: '../pages/emr_templates.html'
            },
            {
                id: 'treatment_items',
                text: '治疗项目管理',
                path: '../pages/treatment_items.html'
            },
            {
                id: 'treatment_devices',
                text: '治疗设备管理',
                path: '../pages/treatment_devices.html'
            }
        ]
    },
    {
        id: 'settings',
        text: '系统设置',
        path: '#',
        subMenu: [
            {
                id: 'roles',
                text: '角色管理',
                path: '../pages/roles.html'
            },
            {
                id: 'staff',
                text: '员工管理',
                path: '../pages/staff.html'
            }
        ]
    }
];

function getNavIconSvg(id) {
    return NAV_SVG_ICONS[id] || NAV_SVG_ICONS.dashboard;
}

function initSidebar(currentPageId) {
    createSidebarElement();
    setActivePage(currentPageId);
    bindMenuEvents();
    upgradeHeaderChrome();
    initUserInfoAndTools();
}

function createSidebarElement() {
    const sidebarContainer = document.querySelector('.sidebar');
    if (!sidebarContainer || sidebarContainer.querySelector('.nav-menu')) {
        return;
    }

    let sidebarHTML = `
        <div class="logo" id="sidebarLogo">
            <span class="logo-mark">${NAV_SVG_ICONS.logo}</span>
            <span class="logo-text">康复管理系统</span>
        </div>
        <ul class="nav-menu">
    `;

    for (let i = 0; i < menuItems.length; i++) {
        const item = menuItems[i];
        sidebarHTML += `
            <li class="nav-item ${item.subMenu ? 'has-submenu' : ''}" data-page="${item.path}" id="menu-${item.id}">
                <span class="nav-icon">${getNavIconSvg(item.id)}</span>
                <span class="nav-label">${item.text}</span>
                ${item.subMenu ? `<span class="submenu-icon">${NAV_SVG_ICONS.chevron}</span>` : ''}
            </li>
        `;

        if (item.subMenu) {
            sidebarHTML += `<ul class="submenu" id="submenu-${item.id}">`;
            for (let j = 0; j < item.subMenu.length; j++) {
                const subItem = item.subMenu[j];
                sidebarHTML += `
                    <li class="submenu-item" data-page="${subItem.path}" data-parent="${item.id}" id="menu-${subItem.id}">
                        <span class="nav-icon">${getNavIconSvg(subItem.id)}</span>
                        <span class="nav-label">${subItem.text}</span>
                    </li>
                `;
            }
            sidebarHTML += `</ul>`;
        }
    }

    sidebarHTML += `</ul>`;
    sidebarContainer.innerHTML = sidebarHTML;
}

function upgradeHeaderChrome() {
    const homeIcon = document.querySelector('.header .breadcrumb > i.fa-home');
    if (homeIcon) {
        const iconSpan = document.createElement('span');
        iconSpan.className = 'breadcrumb-home-icon';
        iconSpan.innerHTML = NAV_SVG_ICONS.home;
        homeIcon.replaceWith(iconSpan);
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn && !logoutBtn.querySelector('svg')) {
        logoutBtn.title = '退出登录';
        logoutBtn.innerHTML = NAV_SVG_ICONS.logout;
    }
}

function setActivePage(pageId) {
    document.querySelectorAll('.nav-item, .submenu-item').forEach(function(item) {
        item.classList.remove('active');
        item.classList.remove('is-parent-active');
    });

    const activeItem = document.getElementById('menu-' + pageId);
    if (activeItem) {
        activeItem.classList.add('active');
        const parentId = activeItem.getAttribute('data-parent');
        if (parentId) {
            const parentNav = document.getElementById('menu-' + parentId);
            const submenu = document.getElementById('submenu-' + parentId);
            if (parentNav) {
                parentNav.classList.add('expanded');
                parentNav.classList.add('is-parent-active');
            }
            if (submenu) submenu.classList.add('active');
        }
    }
}

function bindMenuEvents() {
    const logoEl = document.getElementById('sidebarLogo');
    if (logoEl) {
        logoEl.addEventListener('click', function() {
            window.location.href = '../pages/dashboard.html';
        });
    }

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
            bell.innerHTML = `${NAV_SVG_ICONS.bell}${unreadCount > 0 ? `<span class="notify-badge" id="notifyBadge">${unreadCount}</span>` : ''}`;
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
                        bell.innerHTML = `${NAV_SVG_ICONS.bell}<span class="notify-badge" id="notifyBadge">${unread}</span>`;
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
