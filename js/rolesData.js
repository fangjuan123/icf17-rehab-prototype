/**
 * 角色管理共享数据与本地存储工具（兼容 RehabStore V2.0 专业组与职级）
 */
(function(window) {
    const ROLE_STORAGE_KEY = 'rehab_system_roles';
    const ROLE_FLASH_KEY = 'rehab_system_role_flash';

    const PERMISSION_GROUPS = [
        {
            id: 'patient_assessment',
            name: '患者与 ICF-17 评估',
            permissions: [
                { id: 'patient_view', name: '查看患者档案' },
                { id: 'patient_include', name: '纳入康复管理' },
                { id: 'assessment_create', name: '发起评估任务' },
                { id: 'assessment_fill', name: '填报ICF-17评估' },
                { id: 'assessment_assign', name: '评估工单指派' },
                { id: 'assessment_delay', name: '入院评估延期' }
            ]
        },
        {
            id: 'prsp_dispatch',
            name: 'PRSP 计划与派单',
            permissions: [
                { id: 'prsp_view', name: '查看治疗项目/PRSP' },
                { id: 'prsp_edit', name: '完善PRSP实施内容' },
                { id: 'prsp_adjust', name: '人工增删PRSP项目' },
                { id: 'dispatch_view', name: '查看派单任务' },
                { id: 'dispatch_create', name: '派发治疗项目任务' }
            ]
        },
        {
            id: 'execution_billing',
            name: '治疗执行与内部计费',
            permissions: [
                { id: 'execution_view', name: '查看执行记录' },
                { id: 'execution_do', name: '接单与执行打卡' },
                { id: 'billing_view', name: '查看计费台账' },
                { id: 'billing_void', name: '计费作废冲销' }
            ]
        },
        {
            id: 'report_system',
            name: '统计报表与系统配置',
            permissions: [
                { id: 'report_view', name: '统计报表与改善率' },
                { id: 'icf_config', name: 'ICF量表与映射配置' },
                { id: 'base_data', name: '治疗项目/设备字典' },
                { id: 'admin_role', name: '角色管理' },
                { id: 'admin_user', name: '员工管理' }
            ]
        }
    ];

    const DEFAULT_ROLES = [
        { id: 1, code: 'admin', name: '系统管理员', group: 'admin', level: 9, description: '系统管理员，负责工单指派、入院评估延期、ICF配置及权限维护。', permissions: ['patient_view', 'patient_include', 'assessment_assign', 'assessment_delay', 'prsp_view', 'dispatch_view', 'execution_view', 'billing_view', 'billing_void', 'report_view', 'icf_config', 'base_data', 'admin_role', 'admin_user'] },
        { id: 2, code: 'chief_doctor', name: '科主任（上级医师）', group: 'doctor', level: 2, description: '康复科上级医师，可发起评估、修改下级医生填报内容并调整PRSP项目。', permissions: ['patient_view', 'patient_include', 'assessment_create', 'assessment_fill', 'prsp_view', 'prsp_adjust', 'dispatch_view', 'execution_view', 'report_view'] },
        { id: 3, code: 'doctor', name: '主管医生', group: 'doctor', level: 1, description: '负责纳入患者、入院72小时内发起评估任务并填报医生组条目。', permissions: ['patient_view', 'patient_include', 'assessment_create', 'assessment_fill', 'prsp_view', 'prsp_adjust', 'dispatch_view', 'execution_view', 'report_view'] },
        { id: 4, code: 'head_therapist', name: '治疗师长', group: 'therapist', level: 2, description: '负责治疗师组评估、修改下级治疗师记录、调整PRSP及向治疗师派单。', permissions: ['patient_view', 'assessment_fill', 'prsp_view', 'prsp_edit', 'prsp_adjust', 'dispatch_view', 'dispatch_create', 'execution_view', 'execution_do', 'billing_view', 'billing_void', 'report_view'] },
        { id: 5, code: 'therapist', name: '治疗师', group: 'therapist', level: 1, description: '接收评估与治疗派单任务，补充PRSP具体实施内容并执行打卡。', permissions: ['patient_view', 'assessment_fill', 'prsp_view', 'prsp_edit', 'dispatch_view', 'execution_view', 'execution_do', 'billing_view'] },
        { id: 6, code: 'head_nurse', name: '护士长', group: 'nurse', level: 2, description: '负责护理组评估并可修改本组护士填报内容、查看治疗项目与报表。', permissions: ['patient_view', 'assessment_fill', 'prsp_view', 'dispatch_view', 'execution_view', 'report_view'] },
        { id: 7, code: 'nurse', name: '护士', group: 'nurse', level: 1, description: '接收评估任务，填报护理组评估条目并查看患者治疗项目。', permissions: ['patient_view', 'assessment_fill', 'prsp_view', 'dispatch_view', 'execution_view'] }
    ];

    function normalizeRole(item, fallbackId) {
        return {
            id: Number(item.id) || fallbackId,
            code: item.code || '',
            name: item.name || '',
            group: item.group || 'therapist',
            level: Number(item.level) || 1,
            description: item.description || '',
            permissions: Array.isArray(item.permissions) ? item.permissions.slice() : []
        };
    }

    function loadRoles() {
        try {
            const cached = localStorage.getItem(ROLE_STORAGE_KEY);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    return parsed.map(function(item, idx) {
                        return normalizeRole(item, idx + 1);
                    });
                }
            }
        } catch (err) {
            console.error('读取角色数据失败', err);
        }
        const initial = DEFAULT_ROLES.map(function(item, idx) {
            return normalizeRole(item, idx + 1);
        });
        localStorage.setItem(ROLE_STORAGE_KEY, JSON.stringify(initial));
        return initial;
    }

    function saveRoles(list) {
        localStorage.setItem(ROLE_STORAGE_KEY, JSON.stringify(list));
    }

    function getRoleById(id) {
        const numericId = Number(id);
        return loadRoles().find(function(role) {
            return role.id === numericId;
        }) || null;
    }

    function setRoleFlashMessage(message, type) {
        try {
            sessionStorage.setItem(ROLE_FLASH_KEY, JSON.stringify({
                message: message,
                type: type || 'success'
            }));
        } catch (err) {
            console.error('写入提示消息失败', err);
        }
    }

    function consumeRoleFlashMessage() {
        try {
            const raw = sessionStorage.getItem(ROLE_FLASH_KEY);
            if (!raw) return null;
            sessionStorage.removeItem(ROLE_FLASH_KEY);
            return JSON.parse(raw);
        } catch (err) {
            return null;
        }
    }

    window.RolesStore = {
        PERMISSION_GROUPS: PERMISSION_GROUPS,
        loadRoles: loadRoles,
        saveRoles: saveRoles,
        getRoleById: getRoleById,
        setFlashMessage: setRoleFlashMessage,
        consumeFlashMessage: consumeRoleFlashMessage
    };
})(window);
