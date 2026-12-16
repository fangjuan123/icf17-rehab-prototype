/**
 * 康复管理系统一期原型 - 统一前端数据存储与业务规则底座
 * 纯前端演示数据层（localStorage），供各原型页面共享联动
 */
(function(window) {
    const STORE_VERSION = 'v2_20261216_p24';
    const KEYS = {
        VERSION: 'rehab_v2_version',
        CURRENT_USER: 'rehab_v2_current_user',
        ROLES: 'rehab_system_roles',
        STAFF: 'rehab_system_staff',
        TREATMENT_ITEMS: 'rehab_v2_treatment_items',
        DEVICES: 'rehab_v2_devices',
        ICF_ITEMS: 'rehab_v2_icf_items',
        ICF_MAPPINGS: 'rehab_v2_icf_mappings',
        ICF_SETTINGS: 'rehab_v2_icf_settings',
        HIS_PATIENTS: 'rehab_v2_his_patients',
        REHAB_PATIENTS: 'rehab_v2_rehab_patients',
        ASSESSMENT_TASKS: 'rehab_v2_assessment_tasks',
        ICF_ASSESSMENTS: 'rehab_v2_icf_assessments',
        SPECIAL_ASSESSMENTS: 'rehab_v2_special_assessments',
        PRSP_PLANS: 'rehab_v2_prsp_plans',
        DISPATCH_ORDERS: 'rehab_v2_dispatch_orders',
        REHAB_TASKS: 'rehab_v2_rehab_tasks',
        EXECUTION_RECORDS: 'rehab_v2_execution_records',
        BILLING_LEDGER: 'rehab_v2_billing_ledger',
        NOTIFICATIONS: 'rehab_v2_notifications'
    };

    const GROUP_LABELS = {
        doctor: '医生组',
        therapist: '治疗师组',
        nurse: '护理组',
        admin: '管理组'
    };

    const LEVEL_LABELS = {
        1: '普通',
        2: '上级/主管',
        9: '管理员'
    };

    const TIMEPOINT_LABELS = {
        initial: '初评',
        middle: '中评',
        final: '末评'
    };

    const MANAGE_STATUS_LABELS = {
        managed: '在管',
        exited: '已退出'
    };

    const EXEC_SOURCE_LABELS = {
        mobile_scan: '扫码执行',
        pc: 'PC端执行'
    };

    const PATIENT_EXIT_REASONS = [
        '康复结案出院',
        '转科/转院',
        '患者主动退出',
        '病情变化暂停康复',
        '其他'
    ];

    const FREQUENCY_OPTIONS = [
        '每日1次',
        '每日2次',
        '隔日1次',
        '每周3次',
        '每周5次',
        '每周1次'
    ];

    const SCHEDULE_MODE_LABELS = {
        exclusive: '一对一独占',
        batch: '一对多班次'
    };

    const SHIFT_LABELS = {
        morning: '上午班（08:00-12:00）',
        afternoon: '下午班（14:00-17:30）'
    };

    const SHIFT_SHORT_LABELS = {
        morning: '上午班',
        afternoon: '下午班'
    };

    const EXCLUSIVE_TIME_SLOTS = [
        { value: '08:00-08:30', startTime: '08:00', endTime: '08:30', shift: 'morning' },
        { value: '08:30-09:00', startTime: '08:30', endTime: '09:00', shift: 'morning' },
        { value: '09:00-09:30', startTime: '09:00', endTime: '09:30', shift: 'morning' },
        { value: '09:30-10:00', startTime: '09:30', endTime: '10:00', shift: 'morning' },
        { value: '10:00-10:30', startTime: '10:00', endTime: '10:30', shift: 'morning' },
        { value: '10:30-11:00', startTime: '10:30', endTime: '11:00', shift: 'morning' },
        { value: '11:00-11:30', startTime: '11:00', endTime: '11:30', shift: 'morning' },
        { value: '11:30-12:00', startTime: '11:30', endTime: '12:00', shift: 'morning' },
        { value: '14:00-14:30', startTime: '14:00', endTime: '14:30', shift: 'afternoon' },
        { value: '14:30-15:00', startTime: '14:30', endTime: '15:00', shift: 'afternoon' },
        { value: '15:00-15:30', startTime: '15:00', endTime: '15:30', shift: 'afternoon' },
        { value: '15:30-16:00', startTime: '15:30', endTime: '16:00', shift: 'afternoon' },
        { value: '16:00-16:30', startTime: '16:00', endTime: '16:30', shift: 'afternoon' },
        { value: '16:30-17:00', startTime: '16:30', endTime: '17:00', shift: 'afternoon' },
        { value: '17:00-17:30', startTime: '17:00', endTime: '17:30', shift: 'afternoon' }
    ];

    const DEFAULT_QUALIFIER_CRITERIA = {
        0: '0分（无问题）：完全正常，无功能障碍（障碍程度 0%~4%）。',
        1: '1分（轻度问题）：轻微异常，偶有困难，可独立完成（障碍程度 5%~24%）。',
        2: '2分（中度问题）：明显受限，部分环节需要辅助或代偿（障碍程度 25%~49%）。',
        3: '3分（重度问题）：严重受损，大部分依赖他人协助或辅具（障碍程度 50%~94%）。',
        4: '4分（完全问题）：功能完全丧失，完全依赖他人（障碍程度 95%~100%）。'
    };

    const DEFAULT_ROLES = [
        {
            id: 1, code: 'admin', name: '系统管理员', group: 'admin', level: 9,
            description: '系统管理员，负责工单指派、入院评估延期、ICF配置及权限维护。',
            permissions: [
                'patient_view', 'patient_include', 'assessment_assign', 'assessment_delay',
                'prsp_view', 'dispatch_view', 'execution_view', 'billing_view', 'billing_void',
                'report_view', 'icf_config', 'base_data', 'admin_role', 'admin_user'
            ]
        },
        {
            id: 2, code: 'chief_doctor', name: '科主任（上级医师）', group: 'doctor', level: 2,
            description: '康复科上级医师，可发起评估、修改下级医生填报内容并调整PRSP项目。',
            permissions: [
                'patient_view', 'patient_include', 'assessment_create', 'assessment_fill',
                'prsp_view', 'prsp_adjust', 'dispatch_view', 'execution_view', 'report_view'
            ]
        },
        {
            id: 3, code: 'doctor', name: '主管医生', group: 'doctor', level: 1,
            description: '负责纳入患者、入院72小时内发起评估任务并填报医生组条目。',
            permissions: [
                'patient_view', 'patient_include', 'assessment_create', 'assessment_fill',
                'prsp_view', 'prsp_adjust', 'dispatch_view', 'execution_view', 'report_view'
            ]
        },
        {
            id: 4, code: 'head_therapist', name: '治疗师长', group: 'therapist', level: 2,
            description: '负责治疗师组评估、修改下级治疗师记录、调整PRSP及向治疗师派单。',
            permissions: [
                'patient_view', 'assessment_fill', 'prsp_view', 'prsp_edit', 'prsp_adjust',
                'dispatch_view', 'dispatch_create', 'execution_view', 'execution_do',
                'billing_view', 'billing_void', 'report_view'
            ]
        },
        {
            id: 5, code: 'therapist', name: '治疗师', group: 'therapist', level: 1,
            description: '接收评估与治疗派单任务，补充PRSP具体实施内容并执行打卡。',
            permissions: [
                'patient_view', 'assessment_fill', 'prsp_view', 'prsp_edit',
                'dispatch_view', 'execution_view', 'execution_do', 'billing_view'
            ]
        },
        {
            id: 6, code: 'head_nurse', name: '护士长', group: 'nurse', level: 2,
            description: '负责护理组评估并可修改本组护士填报内容、查看治疗项目与报表。',
            permissions: [
                'patient_view', 'assessment_fill', 'prsp_view', 'dispatch_view', 'execution_view', 'report_view'
            ]
        },
        {
            id: 7, code: 'nurse', name: '护士', group: 'nurse', level: 1,
            description: '接收评估任务，填报护理组评估条目并查看患者治疗项目。',
            permissions: [
                'patient_view', 'assessment_fill', 'prsp_view', 'dispatch_view', 'execution_view'
            ]
        }
    ];

    const DEFAULT_STAFF = [
        { id: 1, name: '张主任', code: 'KF001', roles: ['chief_doctor'], department: '康复部', phone: '13800138001', status: 'active', hireDate: '2020-03-01', idCard: '320102197805120011', medicalInsuranceCode: 'YB-D001', practiceCertCode: 'ZY-11032001', signature: '' },
        { id: 2, name: '李医生', code: 'KF002', roles: ['doctor'], department: '康复部', phone: '13800138002', status: 'active', hireDate: '2022-07-15', idCard: '320102198810030022', medicalInsuranceCode: 'YB-D002', practiceCertCode: 'ZY-11032002', signature: '' },
        { id: 3, name: '王师长', code: 'KF003', roles: ['head_therapist'], department: '康复部', phone: '13800138003', status: 'active', hireDate: '2019-09-01', idCard: '320102198501200033', medicalInsuranceCode: 'YB-T001', practiceCertCode: 'ZY-21032001', signature: '' },
        { id: 4, name: '周治疗师', code: 'KF004', roles: ['therapist'], department: '康复部', phone: '13800138004', status: 'active', hireDate: '2023-04-10', idCard: '320102199306180044', medicalInsuranceCode: 'YB-T002', practiceCertCode: 'ZY-21032002', signature: '' },
        { id: 5, name: '郑治疗师', code: 'KF005', roles: ['therapist'], department: '康复部', phone: '13800138005', status: 'active', hireDate: '2024-01-08', idCard: '320102199509220055', medicalInsuranceCode: 'YB-T003', practiceCertCode: 'ZY-21032003', signature: '' },
        { id: 6, name: '赵护长', code: 'KF006', roles: ['head_nurse'], department: '护理部', phone: '13800138006', status: 'active', hireDate: '2020-06-01', idCard: '320102198603110066', medicalInsuranceCode: 'YB-N001', practiceCertCode: 'ZY-31032001', signature: '' },
        { id: 7, name: '吴护士', code: 'KF007', roles: ['nurse'], department: '护理部', phone: '13800138007', status: 'active', hireDate: '2023-08-01', idCard: '320102199612050077', medicalInsuranceCode: 'YB-N002', practiceCertCode: 'ZY-31032002', signature: '' },
        { id: 8, name: '陈管理员', code: 'KF008', roles: ['admin'], department: '行政部', phone: '13800138008', status: 'active', hireDate: '2021-01-15', idCard: '', medicalInsuranceCode: '', practiceCertCode: '', signature: '' }
    ];

    const DEFAULT_TREATMENT_ITEMS = [
        { id: 'TI001', code: 'PT-YD01', name: '运动功能训练', shortName: '运动', category: '运动治疗', scheduleMode: 'exclusive', billingUnit: '次', duration: 30, price: 80, defaultFrequency: '每日1次', equipmentType: '运动训练设备', hisItemCode: 'HIS-340100001', medicareCode: '34010000100', status: 'active', description: '针对肌力、平衡与躯干控制的综合运动功能训练。' },
        { id: 'TI002', code: 'PT-GJ01', name: '关节松动训练', shortName: '松动', category: '物理治疗', scheduleMode: 'exclusive', billingUnit: '次', duration: 30, price: 60, defaultFrequency: '隔日1次', equipmentType: '关节康复设备', hisItemCode: 'HIS-340100002', medicareCode: '34010000200', status: 'active', description: '改善关节活动度、缓解关节挛缩与粘连。' },
        { id: 'TI003', code: 'PT-BX01', name: '步行功能训练', shortName: '步行', category: '运动治疗', scheduleMode: 'exclusive', billingUnit: '次', duration: 30, price: 90, defaultFrequency: '每日1次', equipmentType: '减重步态设备', hisItemCode: 'HIS-340100003', medicareCode: '34010000300', status: 'active', description: '立位平衡、重心转移及步态矫正训练。' },
        { id: 'TI004', code: 'OT-RC01', name: '作业治疗（ADL训练）', shortName: '作业', category: '作业治疗', scheduleMode: 'exclusive', billingUnit: '次', duration: 40, price: 100, defaultFrequency: '每日1次', equipmentType: '作业训练设备', hisItemCode: 'HIS-340100004', medicareCode: '34010000400', status: 'active', description: '穿脱衣、盥洗、如厕与日常事务独立性训练。' },
        { id: 'TI005', code: 'PT-WL01', name: '中频脉冲电治疗', shortName: '中频', category: '物理因子', scheduleMode: 'batch', billingUnit: '次', duration: 20, price: 50, defaultFrequency: '每日1次', equipmentType: '电疗设备', hisItemCode: 'HIS-340100005', medicareCode: '34010000500', status: 'active', description: '缓解局部疼痛与肌肉痉挛，促进血液循环。' },
        { id: 'TI006', code: 'RN-PN01', name: '膀胱功能康复训练', shortName: '膀胱', category: '专科护理', scheduleMode: 'exclusive', billingUnit: '次', duration: 25, price: 70, defaultFrequency: '每日2次', equipmentType: '生物反馈仪', hisItemCode: 'HIS-340100006', medicareCode: '34010000600', status: 'active', description: '间歇导尿指导、盆底肌训练及排尿节律重建。' },
        { id: 'TI007', code: 'ST-TY01', name: '吞咽功能障碍训练', shortName: '吞咽', category: '言语吞咽', scheduleMode: 'exclusive', billingUnit: '次', duration: 30, price: 85, defaultFrequency: '每日1次', equipmentType: '吞咽电刺激仪', hisItemCode: 'HIS-340100007', medicareCode: '34010000700', status: 'active', description: '口颜面肌群训练、吞咽反射促进及进食代偿指导。' },
        { id: 'TI008', code: 'PS-XL01', name: '心理与睡眠康复干预', shortName: '心理', category: '心理治疗', scheduleMode: 'exclusive', billingUnit: '次', duration: 30, price: 65, defaultFrequency: '每周3次', equipmentType: '无专用设备', hisItemCode: 'HIS-340100008', medicareCode: '34010000800', status: 'active', description: '情绪疏导、睡眠行为认知干预及社交适应训练。' },
        { id: 'TI009', code: 'TCM-TN01', name: '中医推拿治疗', shortName: '推拿', category: '中医理疗', scheduleMode: 'exclusive', billingUnit: '次', duration: 30, price: 90, defaultFrequency: '每日1次', equipmentType: '无专用设备', hisItemCode: 'HIS-340100009', medicareCode: '34010000900', status: 'active', description: '一对一手法推拿松解软组织、缓解疼痛与肢体僵硬。' },
        { id: 'TI010', code: 'TCM-ZJ01', name: '针灸治疗', shortName: '针灸', category: '中医理疗', scheduleMode: 'batch', billingUnit: '次', duration: 30, price: 75, defaultFrequency: '每日1次', equipmentType: '无专用设备', hisItemCode: 'HIS-340100010', medicareCode: '34010001000', status: 'active', description: '针刺留针治疗，支持同一班次多床位并行接诊。' }
    ];

    const DEFAULT_DEVICES = [
        { id: 'DEV001', code: 'YD-001', name: '电动起立床 1号', category: '运动训练设备', room: 'PT治疗室A', status: 'available' },
        { id: 'DEV002', code: 'YD-002', name: '上下肢主被动训练仪', category: '运动训练设备', room: 'PT治疗室A', status: 'available' },
        { id: 'DEV003', code: 'GJ-001', name: '下肢关节持续被动活动仪(CPM)', category: '关节康复设备', room: 'PT治疗室B', status: 'available' },
        { id: 'DEV004', code: 'BX-001', name: '天轨减重步态训练系统', category: '减重步态设备', room: '步态训练区', status: 'available' },
        { id: 'DEV005', code: 'OT-001', name: '多功能作业训练工作台', category: '作业训练设备', room: 'OT治疗室', status: 'available' },
        { id: 'DEV006', code: 'DL-001', name: '电脑中频治疗仪 1号', category: '电疗设备', room: '理疗室', status: 'available' },
        { id: 'DEV007', code: 'DL-002', name: '电脑中频治疗仪 2号', category: '电疗设备', room: '理疗室', status: 'maintenance' },
        { id: 'DEV008', code: 'SW-001', name: '盆底生物反馈治疗仪', category: '生物反馈仪', room: '专科治疗室', status: 'available' },
        { id: 'DEV009', code: 'TY-001', name: '吞咽神经肌肉电刺激仪', category: '吞咽电刺激仪', room: 'ST治疗室', status: 'available' }
    ];

    const DEFAULT_ICF_ITEMS = [
        { code: 'b130', name: '精气神', domain: '身体功能', roleGroup: 'doctor', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'b134', name: '睡眠功能', domain: '身体功能', roleGroup: 'doctor', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'b152', name: '情感功能', domain: '身体功能', roleGroup: 'doctor', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'b280', name: '痛感', domain: '身体功能', roleGroup: 'doctor', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'b455', name: '运动耐受功能', domain: '身体功能', roleGroup: 'therapist', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'b620', name: '排尿', domain: '身体功能', roleGroup: 'nurse', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'b710', name: '关节活动功能', domain: '身体功能', roleGroup: 'therapist', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'b730', name: '肌肉力量功能', domain: '身体功能', roleGroup: 'therapist', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'd230', name: '执行日常事务', domain: '一般任务和要求', roleGroup: 'therapist', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'd410', name: '改变身体基本姿势', domain: '活动', roleGroup: 'therapist', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'd450', name: '步行', domain: '活动', roleGroup: 'therapist', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'd465', name: '利用设备到处移动', domain: '活动', roleGroup: 'therapist', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'd510', name: '盥洗自身', domain: '个人自理', roleGroup: 'nurse', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'd530', name: '如厕', domain: '个人自理', roleGroup: 'nurse', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'd540', name: '穿脱', domain: '个人自理', roleGroup: 'nurse', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'd550', name: '吃', domain: '个人自理', roleGroup: 'nurse', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) },
        { code: 'd710', name: '基本人际交往', domain: '人际交往和人际关系', roleGroup: 'nurse', weight: 1, enabled: true, criteria: Object.assign({}, DEFAULT_QUALIFIER_CRITERIA) }
    ];

    const MAPPING_OPERATOR_LABELS = {
        eq: '=',
        gt: '>',
        gte: '≥',
        lt: '<',
        lte: '≤'
    };

    const MAPPING_OPERATOR_OPTIONS = [
        { value: 'gte', symbol: '≥', label: '≥ 大于等于' },
        { value: 'gt', symbol: '>', label: '> 大于' },
        { value: 'eq', symbol: '=', label: '= 等于' },
        { value: 'lt', symbol: '<', label: '< 小于' },
        { value: 'lte', symbol: '≤', label: '≤ 小于等于' }
    ];

    function buildDefaultMappings() {
        const rules = [
            { itemCode: 'b130', operator: 'gte', score: 2, treatmentItemIds: ['TI008'] },
            { itemCode: 'b134', operator: 'gte', score: 1, treatmentItemIds: ['TI008'] },
            { itemCode: 'b152', operator: 'gte', score: 1, treatmentItemIds: ['TI008'] },
            { itemCode: 'b280', operator: 'gte', score: 1, treatmentItemIds: ['TI005'] },
            { itemCode: 'b455', operator: 'gte', score: 1, treatmentItemIds: ['TI001'] },
            { itemCode: 'b620', operator: 'gte', score: 1, treatmentItemIds: ['TI006'] },
            { itemCode: 'b710', operator: 'gte', score: 1, treatmentItemIds: ['TI002', 'TI001'] },
            { itemCode: 'b730', operator: 'gte', score: 1, treatmentItemIds: ['TI001'] },
            { itemCode: 'd230', operator: 'gte', score: 1, treatmentItemIds: ['TI004'] },
            { itemCode: 'd410', operator: 'gte', score: 1, treatmentItemIds: ['TI001'] },
            { itemCode: 'd450', operator: 'gte', score: 1, treatmentItemIds: ['TI003', 'TI001'] },
            { itemCode: 'd465', operator: 'gte', score: 1, treatmentItemIds: ['TI003'] },
            { itemCode: 'd510', operator: 'gte', score: 1, treatmentItemIds: ['TI004'] },
            { itemCode: 'd530', operator: 'gte', score: 1, treatmentItemIds: ['TI004'] },
            { itemCode: 'd540', operator: 'gte', score: 1, treatmentItemIds: ['TI004'] },
            { itemCode: 'd550', operator: 'gte', score: 1, treatmentItemIds: ['TI007'] },
            { itemCode: 'd710', operator: 'gte', score: 2, treatmentItemIds: ['TI008'] }
        ];
        return rules.map(function(r, idx) {
            return {
                id: 'MAP' + String(idx + 1).padStart(3, '0'),
                itemCode: r.itemCode,
                operator: r.operator,
                score: r.score,
                treatmentItemIds: r.treatmentItemIds.slice(),
                enabled: true
            };
        });
    }

    const DEFAULT_ICF_SETTINGS = {
        warnHours: 48,
        lockHours: 72,
        defaultShowCriteria: true,
        timepointMode: 'short' // short: 初评/中评/末评
    };

    const nowMs = Date.now();
    const hoursAgo = function(h) {
        const d = new Date(nowMs - h * 3600 * 1000);
        const pad = function(n) { return String(n).padStart(2, '0'); };
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    };
    const daysOffset = function(days) {
        const d = new Date(nowMs + days * 24 * 3600 * 1000);
        const pad = function(n) { return String(n).padStart(2, '0'); };
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    };

    const DEFAULT_ADMISSION_DEPTS = [
        '康复医学科',
        '神经内科',
        '神经外科',
        '骨科',
        '心肺康复科',
        '重症医学科',
        '老年医学科'
    ];

    const DEFAULT_ADMISSION_WARDS = [
        '康复一病区',
        '康复二病区',
        '神经一病区',
        '神经二病区',
        '骨科一病区',
        '神外一病区'
    ];

    const DEFAULT_HIS_PATIENTS = [
        { hisPatientId: 'HIS-P1001', visitType: '住院', visitNo: '10100009', inpatientNo: '10100009', admissionCount: 2, name: '钱大明', gender: '男', age: 64, phone: '13911002201', idCard: '320102196203151234', deptName: '神经内科', wardName: '神经二病区', bedNo: '205床', admissionTime: hoursAgo(12), mainDiagnosis: '脑梗死恢复期（右侧肢体偏瘫）', admissionDoctor: '张主任', bedDoctor: '李医生', attendingDoctor: '李医生', insuranceType: '职工医保', totalFee: 14280.50, inHospitalStatus: '在院', included: false },
        { hisPatientId: 'HIS-P1002', visitType: '住院', visitNo: '10100007', inpatientNo: '10100007', admissionCount: 1, name: '孙丽华', gender: '女', age: 58, phone: '13911002202', idCard: '320102196809214321', deptName: '骨科', wardName: '骨科一病区', bedNo: '108床', admissionTime: hoursAgo(26), mainDiagnosis: '右膝关节置换术后', admissionDoctor: '张主任', bedDoctor: '张主任', attendingDoctor: '张主任', insuranceType: '居民医保', totalFee: 26540.00, inHospitalStatus: '在院', included: false },
        { hisPatientId: 'HIS-P1004', visitType: '住院', visitNo: '10100008', inpatientNo: '10100008', admissionCount: 1, name: '胡建军', gender: '男', age: 71, phone: '13911002204', idCard: '320102195511088765', deptName: '神经外科', wardName: '神外一病区', bedNo: '302床', admissionTime: hoursAgo(18), mainDiagnosis: '颅脑外伤术后功能障碍', admissionDoctor: '张主任', bedDoctor: '李医生', attendingDoctor: '张主任', insuranceType: '职工医保', totalFee: 31820.40, inHospitalStatus: '在院', included: false },
        { hisPatientId: 'HIS-P1006', visitType: '住院', visitNo: '10100010', inpatientNo: '10100010', admissionCount: 3, name: '马国强', gender: '男', age: 67, phone: '13911002206', idCard: '320102195902196543', deptName: '心肺康复科', wardName: '康复一病区', bedNo: '112床', admissionTime: hoursAgo(9), mainDiagnosis: '慢性阻塞性肺疾病稳定期', admissionDoctor: '张主任', bedDoctor: '李医生', attendingDoctor: '张主任', insuranceType: '职工医保', totalFee: 9850.00, inHospitalStatus: '在院', included: false },
        { hisPatientId: 'HIS-P1007', visitType: '住院', visitNo: '10100006', inpatientNo: '10100006', admissionCount: 1, name: '张淑兰', gender: '女', age: 63, phone: '13911002207', idCard: '320102196305147890', deptName: '老年医学科', wardName: '康复二病区', bedNo: '218床', admissionTime: hoursAgo(216), mainDiagnosis: '髋关节置换术后康复期', admissionDoctor: '张主任', bedDoctor: '李医生', attendingDoctor: '李医生', insuranceType: '居民医保', totalFee: 16320.00, inHospitalStatus: '已出院', included: false }
    ];

    const DEFAULT_REHAB_PATIENTS = [
        {
            id: 'RP005', source: 'HIS', hisPatientId: 'HIS-P0905', visitType: '住院', visitNo: '10100005',
            inpatientNo: '10100005', admissionCount: 1,
            name: '赵文博', gender: '男', age: 53, phone: '13812345605', idCard: '320102197305115055',
            deptName: '神经内科', wardName: '神经一病区', bedNo: '203床', admissionTime: hoursAgo(6),
            includedAt: hoursAgo(5), mainDiagnosis: '急性脑梗死恢复期（左上肢肌力减退）',
            admissionDoctor: '张主任', bedDoctor: '李医生', attendingDoctor: '李医生',
            insuranceType: '职工医保', totalFee: 7420.00, inHospitalStatus: '在院', gcsScore: '15', acuteDischargeTime: '',
            manageStatus: 'managed', exitedAt: '', exitReason: '', exitRemark: '', exitedBy: ''
        },
        {
            id: 'RP006', source: 'HIS', hisPatientId: 'HIS-P0906', visitType: '住院', visitNo: '10100004',
            inpatientNo: '10100004', admissionCount: 1,
            name: '吴海涛', gender: '男', age: 49, phone: '13812345606', idCard: '320102197709086066',
            deptName: '骨科', wardName: '骨科一病区', bedNo: '115床', admissionTime: hoursAgo(26),
            includedAt: hoursAgo(25), mainDiagnosis: '右踝关节骨折内固定术后活动受限',
            admissionDoctor: '张主任', bedDoctor: '李医生', attendingDoctor: '李医生',
            insuranceType: '职工医保', totalFee: 10960.00, inHospitalStatus: '在院', gcsScore: '15', acuteDischargeTime: '',
            manageStatus: 'managed', exitedAt: '', exitReason: '', exitRemark: '', exitedBy: ''
        },
        {
            id: 'RP002', source: 'HIS', hisPatientId: 'HIS-P0902', visitType: '住院', visitNo: '10100003',
            inpatientNo: '10100003', admissionCount: 1,
            name: '李秀芬', gender: '女', age: 56, phone: '13812345602', idCard: '320102197006222022',
            deptName: '骨科', wardName: '骨科一病区', bedNo: '106床', admissionTime: hoursAgo(54),
            includedAt: hoursAgo(52), mainDiagnosis: '股骨颈骨折人工髋关节置换术后',
            admissionDoctor: '张主任', bedDoctor: '李医生', attendingDoctor: '李医生',
            insuranceType: '职工医保', totalFee: 12480.00, inHospitalStatus: '在院', gcsScore: '15', acuteDischargeTime: '',
            manageStatus: 'managed', exitedAt: '', exitReason: '', exitRemark: '', exitedBy: ''
        },
        {
            id: 'RP003', source: 'HIS', hisPatientId: 'HIS-P0903', visitType: '住院', visitNo: '10100002',
            inpatientNo: '10100002', admissionCount: 3,
            name: '陈明德', gender: '男', age: 69, phone: '13812345603', idCard: '320102195708103033',
            deptName: '神经内科', wardName: '神经一病区', bedNo: '209床', admissionTime: hoursAgo(80),
            includedAt: hoursAgo(78), mainDiagnosis: '脑出血恢复期伴吞咽障碍',
            admissionDoctor: '张主任', bedDoctor: '张主任', attendingDoctor: '张主任',
            insuranceType: '居民医保', totalFee: 24310.80, inHospitalStatus: '在院', gcsScore: '13', acuteDischargeTime: daysOffset(-6),
            manageStatus: 'managed', exitedAt: '', exitReason: '', exitRemark: '', exitedBy: ''
        },
        {
            id: 'RP001', source: 'HIS', hisPatientId: 'HIS-P0901', visitType: '住院', visitNo: '10100001',
            inpatientNo: '10100001', admissionCount: 2,
            name: '王建国', gender: '男', age: 62, phone: '13812345601', idCard: '320102196401151011',
            deptName: '康复医学科', wardName: '康复一病区', bedNo: '101床', admissionTime: hoursAgo(240),
            includedAt: hoursAgo(236), mainDiagnosis: '脑卒中恢复期（左侧偏瘫）',
            admissionDoctor: '张主任', bedDoctor: '李医生', attendingDoctor: '李医生',
            insuranceType: '职工医保', totalFee: 18640.50, inHospitalStatus: '在院', gcsScore: '15', acuteDischargeTime: daysOffset(-12),
            manageStatus: 'managed', exitedAt: '', exitReason: '', exitRemark: '', exitedBy: ''
        },
        {
            id: 'RP007', source: 'HIS', hisPatientId: 'HIS-P0907', visitType: '住院', visitNo: '10100000',
            inpatientNo: '10100000', admissionCount: 2,
            name: '刘梅芳', gender: '女', age: 65, phone: '13812345607', idCard: '320102196111037077',
            deptName: '心肺康复科', wardName: '康复二病区', bedNo: '202床', admissionTime: hoursAgo(360),
            includedAt: hoursAgo(356), mainDiagnosis: '冠心病支架植入术后心肺功能康复',
            admissionDoctor: '张主任', bedDoctor: '李医生', attendingDoctor: '李医生',
            insuranceType: '居民医保', totalFee: 15290.00, inHospitalStatus: '已出院', gcsScore: '15', acuteDischargeTime: daysOffset(-18),
            manageStatus: 'exited', exitedAt: hoursAgo(24), exitReason: '康复结案出院', exitRemark: '心肺康复疗程完成，办理出院结案', exitedBy: '张主任'
        },
        {
            id: 'RP008', source: 'HIS', hisPatientId: 'HIS-P0908', visitType: '住院', visitNo: '10099999',
            inpatientNo: '10099999', admissionCount: 1,
            name: '林建华', gender: '男', age: 58, phone: '13812345608', idCard: '320102196804198088',
            deptName: '骨科', wardName: '骨科一病区', bedNo: '109床', admissionTime: hoursAgo(312),
            includedAt: hoursAgo(308), mainDiagnosis: '腰椎间盘突出术后下肢功能障碍',
            admissionDoctor: '张主任', bedDoctor: '李医生', attendingDoctor: '李医生',
            insuranceType: '职工医保', totalFee: 13820.00, inHospitalStatus: '已出院', gcsScore: '15', acuteDischargeTime: daysOffset(-15),
            manageStatus: 'exited', exitedAt: hoursAgo(48), exitReason: '转科/转院', exitRemark: '转至上级医院继续专科治疗', exitedBy: '李医生'
        }
    ];

    const DEFAULT_ASSESSMENT_TASKS = [
        {
            id: 'AT001', patientId: 'RP001', timepoint: 'initial', status: 'submitted',
            wardName: '康复一病区', createdBy: 2, createdByName: '李医生', createdAt: hoursAgo(235),
            deadlineAt: hoursAgo(168), delayDays: 0, delayReason: '',
            assignees: { doctor: 2, therapist: 4, nurse: 7 },
            acceptedBy: [2, 4, 7], assessmentId: 'AS001'
        },
        {
            id: 'AT002', patientId: 'RP001', timepoint: 'middle', status: 'submitted',
            wardName: '康复一病区', createdBy: 2, createdByName: '李医生', createdAt: hoursAgo(48),
            deadlineAt: hoursAgo(-24), delayDays: 0, delayReason: '',
            assignees: { doctor: 2, therapist: 4, nurse: 7 },
            acceptedBy: [2, 4, 7], assessmentId: 'AS002'
        },
        {
            id: 'AT003', patientId: 'RP002', timepoint: 'initial', status: 'in_progress',
            wardName: '骨科一病区', createdBy: 2, createdByName: '李医生', createdAt: hoursAgo(50),
            deadlineAt: hoursAgo(-18), delayDays: 0, delayReason: '',
            assignees: { doctor: 2, therapist: 4, nurse: 7 },
            acceptedBy: [2, 4], assessmentId: 'AS003'
        },
        {
            id: 'AT004', patientId: 'RP003', timepoint: 'initial', status: 'locked',
            wardName: '神经一病区', createdBy: 1, createdByName: '张主任', createdAt: hoursAgo(76),
            deadlineAt: hoursAgo(8), delayDays: 0, delayReason: '',
            assignees: { doctor: 1, therapist: 5, nurse: 7 },
            acceptedBy: [1], assessmentId: 'AS004'
        },
        {
            id: 'AT006', patientId: 'RP006', timepoint: 'initial', status: 'in_progress',
            wardName: '骨科一病区', createdBy: 2, createdByName: '李医生', createdAt: hoursAgo(24),
            deadlineAt: hoursAgo(-46), delayDays: 0, delayReason: '',
            assignees: { doctor: 2, therapist: 4, nurse: 7 },
            acceptedBy: [2, 4], assessmentId: 'AS006'
        },
        {
            id: 'AT007', patientId: 'RP007', timepoint: 'initial', status: 'submitted',
            wardName: '康复二病区', createdBy: 1, createdByName: '张主任', createdAt: hoursAgo(354),
            deadlineAt: hoursAgo(288), delayDays: 0, delayReason: '',
            assignees: { doctor: 1, therapist: 5, nurse: 7 },
            acceptedBy: [1, 5, 7], assessmentId: 'AS007'
        },
        {
            id: 'AT008', patientId: 'RP005', timepoint: 'initial', status: 'pending',
            wardName: '神经一病区', createdBy: 2, createdByName: '李医生', createdAt: hoursAgo(5),
            deadlineAt: hoursAgo(-66), delayDays: 0, delayReason: '',
            assignees: { doctor: 2, therapist: 4, nurse: 7 },
            acceptedBy: [2], assessmentId: 'AS008'
        }
    ];

    // 预置一个极简透明占位图片作为示范已上传照片，便于演示查看与提交
    const SAMPLE_PHOTO_DATAURL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="100%" height="100%" fill="#f5f7fa"/><rect x="12" y="12" width="296" height="176" rx="4" fill="#ffffff" stroke="#dcdfe6"/><text x="160" y="92" font-size="15" text-anchor="middle" fill="#606266">康复评估现场照片（示例）</text><text x="160" y="120" font-size="12" text-anchor="middle" fill="#909399">ICF-17 评定佐证资料</text></svg>'
    );

    const SAMPLE_SIG_DATAURL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="80"><rect width="100%" height="100%" fill="#ffffff"/><path d="M26 52 Q 52 20, 78 46 T 136 42 Q 168 24, 206 48" stroke="#303133" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>'
    );

    const DEFAULT_ICF_ASSESSMENTS = [
        {
            id: 'AS001', taskId: 'AT001', patientId: 'RP001', timepoint: 'initial', status: 'submitted',
            startedAt: hoursAgo(234), submittedAt: hoursAgo(230),
            gcsScore: '15', acuteDischargeTime: daysOffset(-12),
            scores: {
                b130: 2, b134: 2, b152: 2, b280: 1,
                b455: 3, b620: 1, b710: 3, b730: 3,
                d230: 3, d410: 3, d450: 4, d465: 3,
                d510: 3, d530: 2, d540: 3, d550: 1, d710: 1
            },
            itemMeta: {
                b130: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(233) },
                b134: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(233) },
                b152: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(233) },
                b280: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(233) },
                b455: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(232) },
                b710: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(232) },
                b730: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(232) },
                d230: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(232) },
                d410: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(232) },
                d450: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(232) },
                d465: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(232) },
                b620: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(231) },
                d510: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(231) },
                d530: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(231) },
                d540: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(231) },
                d550: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(231) },
                d710: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(231) }
            },
            totalScore: 40,
            photos: [{ id: 'PH001', name: '初评坐位平衡记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(231) }],
            videos: [],
            patientSignature: SAMPLE_SIG_DATAURL,
            staffSignatures: { doctor: '李医生', therapist: '周治疗师', nurse: '吴护士' },
            groupData: {
                doctor: { submitted: true, submittedAt: hoursAgo(233), photos: [{ id: 'PH001_D', name: '医生组评估记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(233) }], videos: [], signature: SAMPLE_SIG_DATAURL },
                therapist: { submitted: true, submittedAt: hoursAgo(232), photos: [{ id: 'PH001_T', name: '康复师组坐位平衡记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(232) }], videos: [], signature: SAMPLE_SIG_DATAURL },
                nurse: { submitted: true, submittedAt: hoursAgo(231), photos: [{ id: 'PH001_N', name: '护理组自理能力评估记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(231) }], videos: [], signature: SAMPLE_SIG_DATAURL }
            },
            modifyLogs: []
        },
        {
            id: 'AS002', taskId: 'AT002', patientId: 'RP001', timepoint: 'middle', status: 'submitted',
            startedAt: hoursAgo(47), submittedAt: hoursAgo(44),
            gcsScore: '15', acuteDischargeTime: daysOffset(-12),
            scores: {
                b130: 1, b134: 1, b152: 1, b280: 0,
                b455: 2, b620: 0, b710: 2, b730: 2,
                d230: 2, d410: 1, d450: 2, d465: 2,
                d510: 2, d530: 1, d540: 2, d550: 0, d710: 0
            },
            itemMeta: {
                b130: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(46) },
                b134: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(46) },
                b152: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(46) },
                b280: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(46) },
                b455: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(45) },
                b710: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(45) },
                b730: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(45) },
                d230: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(45) },
                d410: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(45) },
                d450: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(45) },
                d465: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(45) },
                b620: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(44) },
                d510: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(44) },
                d530: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(44) },
                d540: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(44) },
                d550: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(44) },
                d710: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(44) }
            },
            totalScore: 21,
            photos: [{ id: 'PH002', name: '中评站立步态记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(45) }],
            videos: [],
            patientSignature: SAMPLE_SIG_DATAURL,
            staffSignatures: { doctor: '李医生', therapist: '周治疗师', nurse: '吴护士' },
            groupData: {
                doctor: { submitted: true, submittedAt: hoursAgo(46), photos: [{ id: 'PH002_D', name: '医生组中评记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(46) }], videos: [], signature: SAMPLE_SIG_DATAURL },
                therapist: { submitted: true, submittedAt: hoursAgo(45), photos: [{ id: 'PH002_T', name: '康复师组站立步态记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(45) }], videos: [], signature: SAMPLE_SIG_DATAURL },
                nurse: { submitted: true, submittedAt: hoursAgo(44), photos: [{ id: 'PH002_N', name: '护理组中评记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(44) }], videos: [], signature: SAMPLE_SIG_DATAURL }
            },
            modifyLogs: []
        },
        {
            id: 'AS003', taskId: 'AT003', patientId: 'RP002', timepoint: 'initial', status: 'draft',
            startedAt: hoursAgo(48), submittedAt: '',
            gcsScore: '15', acuteDischargeTime: '',
            scores: { b130: 1, b134: 2, b152: 1, b280: 3, b710: 3, b730: 2 },
            itemMeta: {
                b130: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(48) },
                b134: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(48) },
                b152: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(48) },
                b280: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(48) },
                b710: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(46) },
                b730: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(46) }
            },
            totalScore: 12,
            photos: [{ id: 'PH003_D', name: '医生组关节痛感评估记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(48) }],
            videos: [],
            patientSignature: SAMPLE_SIG_DATAURL,
            staffSignatures: { doctor: '李医生' },
            groupData: {
                doctor: { submitted: true, submittedAt: hoursAgo(48), photos: [{ id: 'PH003_D', name: '医生组关节痛感评估记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(48) }], videos: [], signature: SAMPLE_SIG_DATAURL },
                therapist: { submitted: false, submittedAt: '', photos: [], videos: [], signature: '' },
                nurse: { submitted: false, submittedAt: '', photos: [], videos: [], signature: '' }
            },
            modifyLogs: []
        },
        {
            id: 'AS004', taskId: 'AT004', patientId: 'RP003', timepoint: 'initial', status: 'draft',
            startedAt: hoursAgo(74), submittedAt: '',
            gcsScore: '13', acuteDischargeTime: daysOffset(-6),
            scores: { b130: 3, b134: 2, b152: 2, b280: 1 },
            itemMeta: {
                b130: { filledBy: 1, filledByName: '张主任', roleGroup: 'doctor', updatedAt: hoursAgo(74) },
                b134: { filledBy: 1, filledByName: '张主任', roleGroup: 'doctor', updatedAt: hoursAgo(74) },
                b152: { filledBy: 1, filledByName: '张主任', roleGroup: 'doctor', updatedAt: hoursAgo(74) },
                b280: { filledBy: 1, filledByName: '张主任', roleGroup: 'doctor', updatedAt: hoursAgo(74) }
            },
            totalScore: 8,
            photos: [],
            videos: [],
            patientSignature: '',
            staffSignatures: {},
            modifyLogs: []
        },
        {
            id: 'AS006', taskId: 'AT006', patientId: 'RP006', timepoint: 'initial', status: 'draft',
            startedAt: hoursAgo(22), submittedAt: '',
            gcsScore: '15', acuteDischargeTime: '',
            scores: { b280: 2, b710: 3, b730: 2, d450: 3 },
            itemMeta: {
                b280: { filledBy: 2, filledByName: '李医生', roleGroup: 'doctor', updatedAt: hoursAgo(22) },
                b710: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(20) },
                b730: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(20) },
                d450: { filledBy: 4, filledByName: '周治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(20) }
            },
            totalScore: 10,
            photos: [],
            videos: [],
            patientSignature: '',
            staffSignatures: {},
            modifyLogs: []
        },
        {
            id: 'AS007', taskId: 'AT007', patientId: 'RP007', timepoint: 'initial', status: 'submitted',
            startedAt: hoursAgo(352), submittedAt: hoursAgo(346),
            gcsScore: '15', acuteDischargeTime: daysOffset(-18),
            scores: {
                b130: 1, b134: 1, b152: 1, b280: 1,
                b455: 2, b620: 0, b710: 1, b730: 2,
                d230: 1, d410: 1, d450: 2, d465: 1,
                d510: 1, d530: 1, d540: 1, d550: 0, d710: 1
            },
            itemMeta: {
                b130: { filledBy: 1, filledByName: '张主任', roleGroup: 'doctor', updatedAt: hoursAgo(350) },
                b134: { filledBy: 1, filledByName: '张主任', roleGroup: 'doctor', updatedAt: hoursAgo(350) },
                b152: { filledBy: 1, filledByName: '张主任', roleGroup: 'doctor', updatedAt: hoursAgo(350) },
                b280: { filledBy: 1, filledByName: '张主任', roleGroup: 'doctor', updatedAt: hoursAgo(350) },
                b455: { filledBy: 5, filledByName: '郑治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(348) },
                b710: { filledBy: 5, filledByName: '郑治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(348) },
                b730: { filledBy: 5, filledByName: '郑治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(348) },
                d230: { filledBy: 5, filledByName: '郑治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(348) },
                d410: { filledBy: 5, filledByName: '郑治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(348) },
                d450: { filledBy: 5, filledByName: '郑治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(348) },
                d465: { filledBy: 5, filledByName: '郑治疗师', roleGroup: 'therapist', updatedAt: hoursAgo(348) },
                b620: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(346) },
                d510: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(346) },
                d530: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(346) },
                d540: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(346) },
                d550: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(346) },
                d710: { filledBy: 7, filledByName: '吴护士', roleGroup: 'nurse', updatedAt: hoursAgo(346) }
            },
            totalScore: 18,
            photos: [{ id: 'PH003', name: '心肺耐力初评记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: hoursAgo(348) }],
            videos: [],
            patientSignature: SAMPLE_SIG_DATAURL,
            staffSignatures: { doctor: '张主任', therapist: '郑治疗师', nurse: '吴护士' },
            modifyLogs: []
        },
        {
            id: 'AS008', taskId: 'AT008', patientId: 'RP005', timepoint: 'initial', status: 'draft',
            startedAt: '', submittedAt: '',
            gcsScore: '15', acuteDischargeTime: '',
            scores: {},
            itemMeta: {},
            totalScore: 0,
            photos: [],
            videos: [],
            patientSignature: '',
            staffSignatures: {},
            modifyLogs: []
        }
    ];

    const SPECIAL_SCALE_DEFS = [
        {
            code: 'mmt',
            name: '徒手肌力测试（MMT）',
            shortName: '徒手肌力测试',
            mode: 'select',
            maxScore: '5级',
            items: [
                { key: 'lu_flex', label: '左上肢屈肌群', options: ['0级', '1级', '2级', '3级', '4级', '5级'] },
                { key: 'lu_ext', label: '左上肢伸肌群', options: ['0级', '1级', '2级', '3级', '4级', '5级'] },
                { key: 'ru_flex', label: '右上肢屈肌群', options: ['0级', '1级', '2级', '3级', '4级', '5级'] },
                { key: 'ru_ext', label: '右上肢伸肌群', options: ['0级', '1级', '2级', '3级', '4级', '5级'] },
                { key: 'll_flex', label: '左下肢屈肌群', options: ['0级', '1级', '2级', '3级', '4级', '5级'] },
                { key: 'll_ext', label: '左下肢伸肌群', options: ['0级', '1级', '2级', '3级', '4级', '5级'] },
                { key: 'rl_flex', label: '右下肢屈肌群', options: ['0级', '1级', '2级', '3级', '4级', '5级'] },
                { key: 'rl_ext', label: '右下肢伸肌群', options: ['0级', '1级', '2级', '3级', '4级', '5级'] }
            ]
        },
        {
            code: 'ashworth',
            name: '改良 Ashworth 量表',
            shortName: '改良 Ashworth 量表',
            mode: 'select',
            maxScore: '4级',
            items: [
                { key: 'elbow_flex', label: '患侧肘屈肌', options: ['0级', '1级', '1+级', '2级', '3级', '4级'] },
                { key: 'wrist_flex', label: '患侧腕屈肌', options: ['0级', '1级', '1+级', '2级', '3级', '4级'] },
                { key: 'finger_flex', label: '患侧指屈肌', options: ['0级', '1级', '1+级', '2级', '3级', '4级'] },
                { key: 'hip_add', label: '患侧髋内收肌', options: ['0级', '1级', '1+级', '2级', '3级', '4级'] },
                { key: 'knee_ext', label: '患侧膝伸肌', options: ['0级', '1级', '1+级', '2级', '3级', '4级'] },
                { key: 'ankle_pf', label: '患侧踝跖屈肌', options: ['0级', '1级', '1+级', '2级', '3级', '4级'] }
            ]
        },
        {
            code: 'berg',
            name: 'Berg 平衡量表',
            shortName: 'Berg 平衡量表',
            mode: 'options',
            maxScore: 56,
            items: [
                { key: 'b1', label: '1. 由坐到站', options: [0, 1, 2, 3, 4] },
                { key: 'b2', label: '2. 独立站立', options: [0, 1, 2, 3, 4] },
                { key: 'b3', label: '3. 独立坐（无靠背）', options: [0, 1, 2, 3, 4] },
                { key: 'b4', label: '4. 由站到坐', options: [0, 1, 2, 3, 4] },
                { key: 'b5', label: '5. 床椅转移', options: [0, 1, 2, 3, 4] },
                { key: 'b6', label: '6. 闭目站立', options: [0, 1, 2, 3, 4] },
                { key: 'b7', label: '7. 双足并拢站立', options: [0, 1, 2, 3, 4] },
                { key: 'b8', label: '8. 站立位上肢前伸', options: [0, 1, 2, 3, 4] },
                { key: 'b9', label: '9. 站立位从地面拾物', options: [0, 1, 2, 3, 4] },
                { key: 'b10', label: '10. 转身向后看', options: [0, 1, 2, 3, 4] },
                { key: 'b11', label: '11. 原地转身 360°', options: [0, 1, 2, 3, 4] },
                { key: 'b12', label: '12. 交替踏台阶', options: [0, 1, 2, 3, 4] },
                { key: 'b13', label: '13. 两足前后站立', options: [0, 1, 2, 3, 4] },
                { key: 'b14', label: '14. 单腿独立站立', options: [0, 1, 2, 3, 4] }
            ]
        },
        {
            code: 'fma',
            name: 'Fugl-Meyer 运动功能评定量表',
            shortName: 'Fugl-Meyer 运动评定',
            mode: 'number',
            maxScore: 100,
            items: [
                { key: 'u_reflex', label: '上肢反射与协同运动（0~36分）', min: 0, max: 36 },
                { key: 'u_wrist', label: '腕关节稳定性（0~10分）', min: 0, max: 10 },
                { key: 'u_hand', label: '手部抓握功能（0~14分）', min: 0, max: 14 },
                { key: 'u_coord', label: '上肢协调与速度（0~6分）', min: 0, max: 6 },
                { key: 'l_reflex', label: '下肢反射与协同运动（0~28分）', min: 0, max: 28 },
                { key: 'l_coord', label: '下肢协调与速度（0~6分）', min: 0, max: 6 }
            ]
        },
        {
            code: 'bi',
            name: 'Barthel 指数（BI）量表评分',
            shortName: 'Barthel 指数（BI）',
            mode: 'options',
            maxScore: 100,
            items: [
                { key: 'eat', label: '1. 进食', options: [0, 5, 10] },
                { key: 'bath', label: '2. 洗澡', options: [0, 5] },
                { key: 'groom', label: '3. 修饰（洗脸/刷牙/梳头）', options: [0, 5] },
                { key: 'dress', label: '4. 穿衣', options: [0, 5, 10] },
                { key: 'bowel', label: '5. 控制大便', options: [0, 5, 10] },
                { key: 'bladder', label: '6. 控制小便', options: [0, 5, 10] },
                { key: 'toilet', label: '7. 如厕', options: [0, 5, 10] },
                { key: 'transfer', label: '8. 床椅转移', options: [0, 5, 10, 15] },
                { key: 'walk', label: '9. 平地行走 45 米', options: [0, 5, 10, 15] },
                { key: 'stairs', label: '10. 上下楼梯', options: [0, 5, 10] }
            ]
        },
        {
            code: 'mmse',
            name: '简易精神状况量表（MMSE）',
            shortName: '简易精神状况（MMSE）',
            mode: 'number',
            maxScore: 30,
            items: [
                { key: 'orient', label: '时间与地点定向力（0~10分）', min: 0, max: 10 },
                { key: 'memory', label: '即刻记忆力（0~3分）', min: 0, max: 3 },
                { key: 'calc', label: '注意力与计算力（0~5分）', min: 0, max: 5 },
                { key: 'recall', label: '延迟回忆能力（0~3分）', min: 0, max: 3 },
                { key: 'lang', label: '语言及视空间能力（0~9分）', min: 0, max: 9 }
            ]
        },
        {
            code: 'fim',
            name: '功能独立性评定量表（FIM）',
            shortName: '功能独立性（FIM）',
            mode: 'number',
            maxScore: 126,
            items: [
                { key: 'selfcare', label: '自理能力（6项，6~42分）', min: 6, max: 42 },
                { key: 'sphincter', label: '括约肌控制（2项，2~14分）', min: 2, max: 14 },
                { key: 'transfer', label: '转移能力（3项，3~21分）', min: 3, max: 21 },
                { key: 'locomotion', label: '行走能力（2项，2~14分）', min: 2, max: 14 },
                { key: 'comm', label: '交流能力（2项，2~14分）', min: 2, max: 14 },
                { key: 'social', label: '社会认知（3项，3~21分）', min: 3, max: 21 }
            ]
        },
        {
            code: 'sf36',
            name: '医疗结局研究简表（SF-36）',
            shortName: '生活质量（SF-36）',
            mode: 'number',
            maxScore: 100,
            items: [
                { key: 'pf', label: '生理机能 PF（0~100分）', min: 0, max: 100 },
                { key: 'rp', label: '生理职能 RP（0~100分）', min: 0, max: 100 },
                { key: 'bp', label: '躯体疼痛 BP（0~100分）', min: 0, max: 100 },
                { key: 'gh', label: '一般健康状况 GH（0~100分）', min: 0, max: 100 },
                { key: 'vt', label: '精力 VT（0~100分）', min: 0, max: 100 },
                { key: 'sf', label: '社会功能 SF（0~100分）', min: 0, max: 100 },
                { key: 're', label: '情感职能 RE（0~100分）', min: 0, max: 100 },
                { key: 'mh', label: '精神健康 MH（0~100分）', min: 0, max: 100 }
            ]
        }
    ];

    function evaluateSpecialScale(scaleCode, values) {
        const def = SPECIAL_SCALE_DEFS.find(function(s) { return s.code === scaleCode; });
        const vals = values || {};
        if (!def) return { scoreText: '-', level: '-' };

        if (scaleCode === 'mmt') {
            const grades = def.items.map(function(it) {
                const m = String(vals[it.key] || '0级').match(/\d+/);
                return m ? Number(m[0]) : 0;
            });
            const minG = Math.min.apply(null, grades);
            const maxG = Math.max.apply(null, grades);
            const descMap = { 0: '无收缩', 1: '微弱收缩', 2: '减重全范围运动', 3: '可抗重力运动', 4: '可抗部分阻力', 5: '肌力正常' };
            return {
                scoreText: minG === maxG ? `${minG}级` : `${minG}级～${maxG}级`,
                level: `最低 ${minG}级（${descMap[minG] || ''}）`
            };
        }

        if (scaleCode === 'ashworth') {
            const order = ['0级', '1级', '1+级', '2级', '3级', '4级'];
            let maxIdx = 0;
            def.items.forEach(function(it) {
                const idx = order.indexOf(vals[it.key] || '0级');
                if (idx > maxIdx) maxIdx = idx;
            });
            const label = order[maxIdx] || '0级';
            const levelMap = {
                '0级': '无肌张力增加',
                '1级': '轻度肌张力增加',
                '1+级': '轻中度肌张力增加',
                '2级': '肌张力明显增加',
                '3级': '肌张力严重增加',
                '4级': '受累部分僵直'
            };
            return { scoreText: `最高 ${label}`, level: levelMap[label] || '-' };
        }

        let sum = 0;
        let count = 0;
        def.items.forEach(function(it) {
            const num = Number(vals[it.key]);
            if (!isNaN(num)) {
                sum += num;
                count += 1;
            }
        });

        if (scaleCode === 'berg') {
            const level = sum <= 20 ? '高跌倒风险（需轮椅）' : (sum <= 40 ? '中度跌倒风险（辅助步行）' : '低跌倒风险（独立步行）');
            return { scoreText: `${sum} / 56分`, level: level, totalScore: sum };
        }
        if (scaleCode === 'fma') {
            const u = (Number(vals.u_reflex) || 0) + (Number(vals.u_wrist) || 0) + (Number(vals.u_hand) || 0) + (Number(vals.u_coord) || 0);
            const l = (Number(vals.l_reflex) || 0) + (Number(vals.l_coord) || 0);
            const level = sum < 50 ? '严重运动障碍' : (sum <= 84 ? '明显运动障碍' : (sum <= 95 ? '中度运动障碍' : '轻度运动障碍'));
            return { scoreText: `${sum}分（上${u}/下${l}）`, level: level, totalScore: sum };
        }
        if (scaleCode === 'bi') {
            const level = sum <= 40 ? '重度依赖' : (sum <= 60 ? '中度依赖' : (sum < 100 ? '轻度依赖' : '无需依赖'));
            return { scoreText: `${sum} / 100分`, level: level, totalScore: sum };
        }
        if (scaleCode === 'mmse') {
            const level = sum >= 27 ? '认知功能正常' : (sum >= 21 ? '轻度认知障碍' : (sum >= 10 ? '中度认知障碍' : '重度认知障碍'));
            return { scoreText: `${sum} / 30分`, level: level, totalScore: sum };
        }
        if (scaleCode === 'fim') {
            const level = sum >= 108 ? '基本/完全独立' : (sum >= 72 ? '轻度依赖' : (sum >= 36 ? '中度依赖' : '重度依赖'));
            return { scoreText: `${sum} / 126分`, level: level, totalScore: sum };
        }
        if (scaleCode === 'sf36') {
            const avg = count > 0 ? Math.round((sum / count) * 10) / 10 : 0;
            const level = avg >= 75 ? '生活质量良好' : (avg >= 50 ? '生活质量中等' : '生活质量偏低');
            return { scoreText: `均分 ${avg}分`, level: level, totalScore: avg };
        }
        return { scoreText: `${sum}分`, level: '-', totalScore: sum };
    }

    const DEFAULT_SPECIAL_ASSESSMENTS = [
        {
            id: 'SA001', patientId: 'RP001', scaleCode: 'mmt', timepoint: 'initial',
            evalDate: daysOffset(-10), evaluator: '周治疗师', remark: '左侧偏瘫肢体肌力偏弱，右侧正常。',
            values: { lu_flex: '2级', lu_ext: '2级', ru_flex: '5级', ru_ext: '5级', ll_flex: '3级', ll_ext: '3级', rl_flex: '5级', rl_ext: '5级' }
        },
        {
            id: 'SA002', patientId: 'RP001', scaleCode: 'mmt', timepoint: 'middle',
            evalDate: daysOffset(-2), evaluator: '周治疗师', remark: '经两周抗阻训练，左侧上下肢肌力各提升 1 级。',
            values: { lu_flex: '3级', lu_ext: '3级', ru_flex: '5级', ru_ext: '5级', ll_flex: '4级', ll_ext: '4级', rl_flex: '5级', rl_ext: '5级' }
        },
        {
            id: 'SA003', patientId: 'RP001', scaleCode: 'ashworth', timepoint: 'initial',
            evalDate: daysOffset(-10), evaluator: '周治疗师', remark: '左侧肘屈肌与踝跖屈肌存在轻中度痉挛。',
            values: { elbow_flex: '2级', wrist_flex: '1+级', finger_flex: '1级', hip_add: '1级', knee_ext: '1级', ankle_pf: '1+级' }
        },
        {
            id: 'SA004', patientId: 'RP001', scaleCode: 'berg', timepoint: 'initial',
            evalDate: daysOffset(-10), evaluator: '周治疗师', remark: '站立平衡欠佳，室内行走需监护辅助。',
            values: { b1: 2, b2: 3, b3: 4, b4: 2, b5: 2, b6: 2, b7: 2, b8: 2, b9: 1, b10: 2, b11: 1, b12: 1, b13: 2, b14: 1 }
        },
        {
            id: 'SA005', patientId: 'RP001', scaleCode: 'berg', timepoint: 'middle',
            evalDate: daysOffset(-2), evaluator: '周治疗师', remark: '坐站转移与转身稳定性显著改善，现可在平地独立步行。',
            values: { b1: 4, b2: 4, b3: 4, b4: 4, b5: 3, b6: 3, b7: 3, b8: 3, b9: 3, b10: 3, b11: 2, b12: 3, b13: 3, b14: 2 }
        },
        {
            id: 'SA006', patientId: 'RP001', scaleCode: 'fma', timepoint: 'initial',
            evalDate: daysOffset(-10), evaluator: '王师长', remark: '左上肢精细抓握与腕背伸受限较明显。',
            values: { u_reflex: 18, u_wrist: 4, u_hand: 6, u_coord: 2, l_reflex: 16, l_coord: 3 }
        },
        {
            id: 'SA007', patientId: 'RP001', scaleCode: 'fma', timepoint: 'middle',
            evalDate: daysOffset(-2), evaluator: '王师长', remark: '下肢分离运动明显进步，上肢协同模式减轻。',
            values: { u_reflex: 26, u_wrist: 6, u_hand: 9, u_coord: 4, l_reflex: 22, l_coord: 4 }
        },
        {
            id: 'SA008', patientId: 'RP001', scaleCode: 'bi', timepoint: 'initial',
            evalDate: daysOffset(-10), evaluator: '吴护士', remark: '穿衣、洗澡及上下楼梯需较大协助。',
            values: { eat: 5, bath: 0, groom: 5, dress: 5, bowel: 10, bladder: 5, toilet: 5, transfer: 5, walk: 5, stairs: 0 }
        },
        {
            id: 'SA009', patientId: 'RP001', scaleCode: 'bi', timepoint: 'middle',
            evalDate: daysOffset(-2), evaluator: '吴护士', remark: '基本自理能力明显提高，室内步行与如厕可独立完成。',
            values: { eat: 10, bath: 5, groom: 5, dress: 5, bowel: 10, bladder: 10, toilet: 10, transfer: 10, walk: 10, stairs: 5 }
        },
        {
            id: 'SA010', patientId: 'RP001', scaleCode: 'mmse', timepoint: 'initial',
            evalDate: daysOffset(-10), evaluator: '李医生', remark: '意识清楚，计算力轻度下降，余定向与语言正常。',
            values: { orient: 10, memory: 3, calc: 3, recall: 2, lang: 8 }
        },
        {
            id: 'SA011', patientId: 'RP001', scaleCode: 'fim', timepoint: 'middle',
            evalDate: daysOffset(-2), evaluator: '周治疗师', remark: '交流与社会认知良好，运动自理仍需轻度监护。',
            values: { selfcare: 30, sphincter: 13, transfer: 15, locomotion: 10, comm: 14, social: 20 }
        },
        {
            id: 'SA012', patientId: 'RP001', scaleCode: 'sf36', timepoint: 'middle',
            evalDate: daysOffset(-2), evaluator: '李医生', remark: '情绪状态平稳，生理职能随步态改善持续回升。',
            values: { pf: 55, rp: 50, bp: 72, gh: 60, vt: 65, sf: 70, re: 67, mh: 76 }
        },
        {
            id: 'SA013', patientId: 'RP002', scaleCode: 'berg', timepoint: 'initial',
            evalDate: daysOffset(-1), evaluator: '周治疗师', remark: '髋关节置换术后早期，站立负重需助行器保护。',
            values: { b1: 2, b2: 2, b3: 4, b4: 2, b5: 2, b6: 2, b7: 2, b8: 2, b9: 1, b10: 2, b11: 1, b12: 0, b13: 1, b14: 0 }
        },
        {
            id: 'SA014', patientId: 'RP002', scaleCode: 'bi', timepoint: 'initial',
            evalDate: daysOffset(-1), evaluator: '吴护士', remark: '术后早期下肢转移及上下楼梯受限。',
            values: { eat: 10, bath: 0, groom: 5, dress: 5, bowel: 10, bladder: 10, toilet: 5, transfer: 5, walk: 5, stairs: 0 }
        }
    ];

    const DEFAULT_PRSP_PLANS = [
        {
            id: 'PRSP001', patientId: 'RP001', assessmentId: 'AS002', timepoint: 'middle',
            status: 'confirmed',
            mappedAt: hoursAgo(44),
            confirmedAt: hoursAgo(40),
            updatedBy: '周治疗师', updatedAt: hoursAgo(40),
            items: [
                {
                    id: 'PI001', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练',
                    sourceType: 'auto', status: 'active',
                    frequency: '每日1次',
                    defaultTherapistId: 4, defaultTherapistName: '周治疗师',
                    sources: [
                        { code: 'b455', name: '运动耐受功能', score: 2 },
                        { code: 'b710', name: '关节活动功能', score: 2 },
                        { code: 'b730', name: '肌肉力量功能', score: 2 },
                        { code: 'd410', name: '改变身体基本姿势', score: 1 },
                        { code: 'd450', name: '步行', score: 2 }
                    ],
                    implementation: '坐位三级平衡训练、核心肌群稳定训练、左侧上下肢渐进抗阻肌力训练（每次30分钟）。',
                    startTime: daysOffset(-9) + ' 09:30:00',
                    createdBy: '周治疗师',
                    stopTime: '',
                    stoppedBy: ''
                },
                {
                    id: 'PI002', treatmentItemId: 'TI003', treatmentItemName: '步行功能训练',
                    sourceType: 'auto', status: 'active',
                    frequency: '每日1次',
                    defaultTherapistId: 5, defaultTherapistName: '郑治疗师',
                    sources: [
                        { code: 'd450', name: '步行', score: 2 },
                        { code: 'd465', name: '利用设备到处移动', score: 2 }
                    ],
                    implementation: '减重支持下室内平地步态矫正，重点纠正左膝过伸与足下垂代偿。',
                    startTime: daysOffset(-9) + ' 09:30:00',
                    createdBy: '周治疗师',
                    stopTime: '',
                    stoppedBy: ''
                },
                {
                    id: 'PI003', treatmentItemId: 'TI004', treatmentItemName: '作业治疗（ADL训练）',
                    sourceType: 'auto', status: 'active',
                    frequency: '每日1次',
                    defaultTherapistId: 4, defaultTherapistName: '周治疗师',
                    sources: [
                        { code: 'd230', name: '执行日常事务', score: 2 },
                        { code: 'd510', name: '盥洗自身', score: 2 },
                        { code: 'd530', name: '如厕', score: 1 },
                        { code: 'd540', name: '穿脱', score: 2 }
                    ],
                    implementation: '单手辅助穿脱开衫练习、床椅转移与洗漱台站立自理训练。',
                    startTime: daysOffset(-9) + ' 09:30:00',
                    createdBy: '周治疗师',
                    stopTime: '',
                    stoppedBy: ''
                },
                {
                    id: 'PI004', treatmentItemId: 'TI002', treatmentItemName: '关节松动训练',
                    sourceType: 'auto', status: 'active',
                    frequency: '隔日1次',
                    defaultTherapistId: 4, defaultTherapistName: '周治疗师',
                    sources: [
                        { code: 'b710', name: '关节活动功能', score: 2 }
                    ],
                    implementation: '左肩关节及踝关节 II~III 级关节松动术，预防肩关节半脱位与跟腱挛缩。',
                    startTime: daysOffset(-6) + ' 10:15:20',
                    createdBy: '王师长',
                    stopTime: '',
                    stoppedBy: ''
                },
                {
                    id: 'PI004_ZJ', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗',
                    sourceType: 'manual', status: 'active',
                    frequency: '每日1次',
                    defaultTherapistId: 5, defaultTherapistName: '郑治疗师',
                    sources: [],
                    implementation: '偏瘫侧上肢及下肢经络针刺留针30分钟。',
                    startTime: daysOffset(-4) + ' 09:00:00',
                    createdBy: '王师长',
                    stopTime: '',
                    stoppedBy: ''
                },
                {
                    id: 'PI004_S', treatmentItemId: 'TI005', treatmentItemName: '中频脉冲电治疗',
                    sourceType: 'manual', status: 'disabled',
                    frequency: '每日1次',
                    defaultTherapistId: 5, defaultTherapistName: '郑治疗师',
                    sources: [],
                    implementation: '左肩周疼痛区域中频理疗镇痛（每次20分钟）。',
                    startTime: daysOffset(-9) + ' 09:30:00',
                    createdBy: '李医生',
                    stopTime: daysOffset(-2) + ' 16:20:15',
                    stoppedBy: '王师长'
                }
            ],
            history: [
                { id: 'HIS004', action: '停用项目', updatedBy: '王师长', updatedAt: daysOffset(-2) + ' 16:20:15', summary: '停用【中频脉冲电治疗】（左肩疼痛明显缓解），停止时间：' + daysOffset(-2) + ' 16:20:15。' },
                { id: 'HIS003', action: '编辑项目', updatedBy: '周治疗师', updatedAt: daysOffset(-3) + ' 14:10:08', summary: '编辑【步行功能训练】（依据 ICF-17 中评结果更新具体实施内容，调整为减重步态矫正）。' },
                { id: 'HIS002', action: '新增项目', updatedBy: '王师长', updatedAt: daysOffset(-6) + ' 10:15:20', summary: '新增【关节松动训练】（隔日1次），开始时间：' + daysOffset(-6) + ' 10:15:20。' },
                { id: 'HIS001', action: '生成计划', updatedBy: '周治疗师', updatedAt: daysOffset(-9) + ' 09:30:00', summary: '初评建档完成，确认生成康复治疗计划（运动功能训练、步行功能训练、作业治疗、中频脉冲电治疗）。' }
            ]
        },
        {
            id: 'PRSP002', patientId: 'RP007', assessmentId: 'AS007', timepoint: 'initial',
            status: 'matching',
            mappedAt: hoursAgo(346),
            matchedAt: '',
            confirmedAt: '',
            updatedBy: '系统映射', updatedAt: hoursAgo(346),
            items: [
                {
                    id: 'PI005', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练',
                    sourceType: 'auto', status: 'active',
                    frequency: '每日1次',
                    defaultTherapistId: 4, defaultTherapistName: '周治疗师',
                    sources: [
                        { code: 'b455', name: '运动耐受功能', score: 2 },
                        { code: 'b730', name: '肌肉力量功能', score: 2 },
                        { code: 'd450', name: '步行', score: 2 }
                    ],
                    implementation: ''
                },
                {
                    id: 'PI006', treatmentItemId: 'TI003', treatmentItemName: '步行功能训练',
                    sourceType: 'auto', status: 'active',
                    frequency: '每日1次',
                    defaultTherapistId: 5, defaultTherapistName: '郑治疗师',
                    sources: [
                        { code: 'd450', name: '步行', score: 2 },
                        { code: 'd465', name: '利用设备到处移动', score: 1 }
                    ],
                    implementation: ''
                },
                {
                    id: 'PI007', treatmentItemId: 'TI004', treatmentItemName: '作业治疗（ADL训练）',
                    sourceType: 'auto', status: 'active',
                    frequency: '每日1次',
                    sources: [
                        { code: 'd230', name: '执行日常事务', score: 1 },
                        { code: 'd510', name: '盥洗自身', score: 1 },
                        { code: 'd540', name: '穿脱', score: 1 }
                    ],
                    implementation: ''
                }
            ],
            history: [
                { id: 'HIS003', action: '自动匹配', updatedBy: '系统映射', updatedAt: hoursAgo(346), summary: '由 ICF-17 初评结果自动映射并去重生成 3 项候选康复项目，待确认匹配项目。' }
            ]
        },
        {
            id: 'PRSP003', patientId: 'RP002', assessmentId: 'AS003', timepoint: 'initial',
            status: 'confirmed',
            mappedAt: hoursAgo(40), confirmedAt: hoursAgo(36),
            updatedBy: '王师长', updatedAt: hoursAgo(36),
            items: [
                {
                    id: 'PI008', treatmentItemId: 'TI009', treatmentItemName: '中医推拿治疗',
                    sourceType: 'manual', status: 'active', frequency: '每日1次',
                    defaultTherapistId: 4, defaultTherapistName: '周治疗师',
                    sources: [], implementation: '髋周软组织松解及下肢肌群放松推拿。',
                    startTime: daysOffset(-2) + ' 09:00:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                },
                {
                    id: 'PI009', treatmentItemId: 'TI002', treatmentItemName: '关节松动训练',
                    sourceType: 'auto', status: 'active', frequency: '隔日1次',
                    defaultTherapistId: 3, defaultTherapistName: '王师长',
                    sources: [{ code: 'b710', name: '关节活动功能', score: 2 }],
                    implementation: '髋关节及膝关节轻柔活动度松动训练。',
                    startTime: daysOffset(-2) + ' 09:00:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                },
                {
                    id: 'PI010', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗',
                    sourceType: 'manual', status: 'active', frequency: '每日1次',
                    defaultTherapistId: 5, defaultTherapistName: '郑治疗师',
                    sources: [], implementation: '术侧下肢循经针刺消肿止痛。',
                    startTime: daysOffset(-2) + ' 09:00:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                }
            ],
            history: [
                { id: 'HIS005', action: '生成计划', updatedBy: '王师长', updatedAt: hoursAgo(36), summary: '确认生成康复治疗计划（中医推拿治疗、关节松动训练、针灸治疗）。' }
            ]
        },
        {
            id: 'PRSP004', patientId: 'RP003', assessmentId: 'AS004', timepoint: 'initial',
            status: 'confirmed',
            mappedAt: hoursAgo(32), confirmedAt: hoursAgo(28),
            updatedBy: '王师长', updatedAt: hoursAgo(28),
            items: [
                {
                    id: 'PI011', treatmentItemId: 'TI007', treatmentItemName: '吞咽功能障碍训练',
                    sourceType: 'auto', status: 'active', frequency: '每日1次',
                    defaultTherapistId: 3, defaultTherapistName: '王师长',
                    sources: [{ code: 'd550', name: '吃', score: 3 }],
                    implementation: '吞咽反射诱发与冰刺激训练，进食体位指导。',
                    startTime: daysOffset(-1) + ' 09:00:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                },
                {
                    id: 'PI012', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗',
                    sourceType: 'manual', status: 'active', frequency: '每日1次',
                    defaultTherapistId: 5, defaultTherapistName: '郑治疗师',
                    sources: [], implementation: '醒脑开窍与吞咽相关穴位针刺。',
                    startTime: daysOffset(-1) + ' 09:00:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                },
                {
                    id: 'PI013', treatmentItemId: 'TI005', treatmentItemName: '中频脉冲电治疗',
                    sourceType: 'manual', status: 'active', frequency: '每日1次',
                    defaultTherapistId: 5, defaultTherapistName: '郑治疗师',
                    sources: [], implementation: '患侧肢体低中频神经肌肉电刺激。',
                    startTime: daysOffset(-1) + ' 09:00:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                }
            ],
            history: [
                { id: 'HIS006', action: '生成计划', updatedBy: '王师长', updatedAt: hoursAgo(28), summary: '确认生成康复治疗计划（吞咽功能障碍训练、针灸治疗、中频脉冲电治疗）。' }
            ]
        },
        {
            id: 'PRSP005', patientId: 'RP005', assessmentId: 'AS008', timepoint: 'initial',
            status: 'confirmed',
            mappedAt: hoursAgo(20), confirmedAt: hoursAgo(18),
            updatedBy: '王师长', updatedAt: hoursAgo(18),
            items: [
                {
                    id: 'PI014', treatmentItemId: 'TI009', treatmentItemName: '中医推拿治疗',
                    sourceType: 'manual', status: 'active', frequency: '每日1次',
                    defaultTherapistId: 4, defaultTherapistName: '周治疗师',
                    sources: [], implementation: '左上肢肩肘腕推拿松解。',
                    startTime: daysOffset(0) + ' 08:30:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                },
                {
                    id: 'PI015', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练',
                    sourceType: 'auto', status: 'active', frequency: '每日1次',
                    defaultTherapistId: 3, defaultTherapistName: '王师长',
                    sources: [{ code: 'b730', name: '肌肉力量功能', score: 2 }],
                    implementation: '左上肢肌力抗阻及平衡稳定性训练。',
                    startTime: daysOffset(0) + ' 08:30:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                },
                {
                    id: 'PI016', treatmentItemId: 'TI005', treatmentItemName: '中频脉冲电治疗',
                    sourceType: 'manual', status: 'active', frequency: '每日1次',
                    defaultTherapistId: 5, defaultTherapistName: '郑治疗师',
                    sources: [], implementation: '左上肢中频理疗促进神经传导。',
                    startTime: daysOffset(0) + ' 08:30:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                }
            ],
            history: [
                { id: 'HIS007', action: '生成计划', updatedBy: '王师长', updatedAt: hoursAgo(18), summary: '确认生成康复治疗计划（中医推拿治疗、运动功能训练、中频脉冲电治疗）。' }
            ]
        },
        {
            id: 'PRSP006', patientId: 'RP006', assessmentId: 'AS006', timepoint: 'initial',
            status: 'confirmed',
            mappedAt: hoursAgo(22), confirmedAt: hoursAgo(20),
            updatedBy: '王师长', updatedAt: hoursAgo(20),
            items: [
                {
                    id: 'PI017', treatmentItemId: 'TI002', treatmentItemName: '关节松动训练',
                    sourceType: 'auto', status: 'active', frequency: '每日1次',
                    defaultTherapistId: 3, defaultTherapistName: '王师长',
                    sources: [{ code: 'b710', name: '关节活动功能', score: 2 }],
                    implementation: '右踝关节背屈跖屈松动及本体感觉训练。',
                    startTime: daysOffset(0) + ' 08:30:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                },
                {
                    id: 'PI018', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗',
                    sourceType: 'manual', status: 'active', frequency: '每日1次',
                    defaultTherapistId: 5, defaultTherapistName: '郑治疗师',
                    sources: [], implementation: '右踝周消肿活血针刺。',
                    startTime: daysOffset(0) + ' 08:30:00', createdBy: '王师长', stopTime: '', stoppedBy: ''
                }
            ],
            history: [
                { id: 'HIS008', action: '生成计划', updatedBy: '王师长', updatedAt: hoursAgo(20), summary: '确认生成康复治疗计划（关节松动训练、针灸治疗）。' }
            ]
        }
    ];

    const DEFAULT_DISPATCH_ORDERS = [
        {
            id: 'DO001', prspId: 'PRSP001', prspItemId: 'PI001', patientId: 'RP001',
            treatmentItemId: 'TI001', treatmentItemName: '运动功能训练',
            scheduleMode: 'exclusive', shift: 'morning', startTime: '08:30', endTime: '09:00',
            therapistId: 4, therapistName: '周治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(38),
            frequency: '每日1次', startDate: daysOffset(-2), totalCount: 5,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'in_progress'
        },
        {
            id: 'DO002', prspId: 'PRSP001', prspItemId: 'PI002', patientId: 'RP001',
            treatmentItemId: 'TI003', treatmentItemName: '步行功能训练',
            scheduleMode: 'exclusive', shift: 'afternoon', startTime: '14:00', endTime: '14:30',
            therapistId: 5, therapistName: '郑治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(38),
            frequency: '每日1次', startDate: daysOffset(-1), totalCount: 4,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'in_progress'
        },
        {
            id: 'DO003', prspId: 'PRSP001', prspItemId: 'PI003', patientId: 'RP001',
            treatmentItemId: 'TI004', treatmentItemName: '作业治疗（ADL训练）',
            scheduleMode: 'exclusive', shift: 'morning', startTime: '10:00', endTime: '10:30',
            therapistId: 4, therapistName: '周治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(36),
            frequency: '每日1次', startDate: daysOffset(0), totalCount: 3,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'pending'
        },
        {
            id: 'DO004', prspId: '', prspItemId: '', patientId: 'RP002',
            treatmentItemId: 'TI009', treatmentItemName: '中医推拿治疗',
            scheduleMode: 'exclusive', shift: 'morning', startTime: '09:00', endTime: '09:30',
            therapistId: 4, therapistName: '周治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(12),
            frequency: '每日1次', startDate: daysOffset(0), totalCount: 3,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'pending'
        },
        {
            id: 'DO005', prspId: '', prspItemId: '', patientId: 'RP001',
            treatmentItemId: 'TI010', treatmentItemName: '针灸治疗',
            scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '',
            therapistId: 5, therapistName: '郑治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(10),
            frequency: '每日1次', startDate: daysOffset(0), totalCount: 2,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'pending'
        },
        {
            id: 'DO006', prspId: '', prspItemId: '', patientId: 'RP002',
            treatmentItemId: 'TI010', treatmentItemName: '针灸治疗',
            scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '',
            therapistId: 5, therapistName: '郑治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(10),
            frequency: '每日1次', startDate: daysOffset(0), totalCount: 2,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'pending'
        },
        {
            id: 'DO007', prspId: '', prspItemId: '', patientId: 'RP003',
            treatmentItemId: 'TI010', treatmentItemName: '针灸治疗',
            scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '',
            therapistId: 5, therapistName: '郑治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(9),
            frequency: '每日1次', startDate: daysOffset(0), totalCount: 2,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'pending'
        },
        {
            id: 'DO008', prspId: '', prspItemId: '', patientId: 'RP006',
            treatmentItemId: 'TI010', treatmentItemName: '针灸治疗',
            scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '',
            therapistId: 5, therapistName: '郑治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(9),
            frequency: '每日1次', startDate: daysOffset(0), totalCount: 1,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'pending'
        },
        {
            id: 'DO009', prspId: '', prspItemId: '', patientId: 'RP005',
            treatmentItemId: 'TI009', treatmentItemName: '中医推拿治疗',
            scheduleMode: 'exclusive', shift: 'afternoon', startTime: '14:30', endTime: '15:00',
            therapistId: 4, therapistName: '周治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(8),
            frequency: '每日1次', startDate: daysOffset(0), totalCount: 2,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'pending'
        },
        {
            id: 'DO010', prspId: '', prspItemId: '', patientId: 'RP003',
            treatmentItemId: 'TI005', treatmentItemName: '中频脉冲电治疗',
            scheduleMode: 'batch', shift: 'afternoon', startTime: '', endTime: '',
            therapistId: 5, therapistName: '郑治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(6),
            frequency: '每日1次', startDate: daysOffset(0), totalCount: 2,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'pending'
        },
        {
            id: 'DO011', prspId: '', prspItemId: '', patientId: 'RP005',
            treatmentItemId: 'TI005', treatmentItemName: '中频脉冲电治疗',
            scheduleMode: 'batch', shift: 'afternoon', startTime: '', endTime: '',
            therapistId: 5, therapistName: '郑治疗师',
            dispatchedBy: 3, dispatchedByName: '王师长', dispatchedAt: hoursAgo(6),
            frequency: '每日1次', startDate: daysOffset(0), totalCount: 2,
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisOrderStatus: '',
            status: 'pending'
        }
    ];

    const DEFAULT_REHAB_TASKS = [
        { id: 'RT001', dispatchId: 'DO001', patientId: 'RP001', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '08:30', endTime: '09:00', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(-2), seqNo: 1, status: 'completed', accepted: true, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT002', dispatchId: 'DO001', patientId: 'RP001', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '08:30', endTime: '09:00', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(-1), seqNo: 2, status: 'completed', accepted: true, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT003', dispatchId: 'DO001', patientId: 'RP001', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '08:30', endTime: '09:00', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(0), seqNo: 3, status: 'accepted', accepted: true, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT004', dispatchId: 'DO001', patientId: 'RP001', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '08:30', endTime: '09:00', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(1), seqNo: 4, status: 'accepted', accepted: true, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT005', dispatchId: 'DO001', patientId: 'RP001', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '08:30', endTime: '09:00', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(2), seqNo: 5, status: 'accepted', accepted: true, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT006', dispatchId: 'DO002', patientId: 'RP001', treatmentItemId: 'TI003', treatmentItemName: '步行功能训练', scheduleMode: 'exclusive', shift: 'afternoon', startTime: '14:00', endTime: '14:30', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(-1), seqNo: 1, status: 'completed', accepted: true, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT007', dispatchId: 'DO002', patientId: 'RP001', treatmentItemId: 'TI003', treatmentItemName: '步行功能训练', scheduleMode: 'exclusive', shift: 'afternoon', startTime: '14:00', endTime: '14:30', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(0), seqNo: 2, status: 'accepted', accepted: true, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT008', dispatchId: 'DO002', patientId: 'RP001', treatmentItemId: 'TI003', treatmentItemName: '步行功能训练', scheduleMode: 'exclusive', shift: 'afternoon', startTime: '14:00', endTime: '14:30', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(1), seqNo: 3, status: 'accepted', accepted: true, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT009', dispatchId: 'DO002', patientId: 'RP001', treatmentItemId: 'TI003', treatmentItemName: '步行功能训练', scheduleMode: 'exclusive', shift: 'afternoon', startTime: '14:00', endTime: '14:30', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(2), seqNo: 4, status: 'accepted', accepted: true, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT010', dispatchId: 'DO003', patientId: 'RP001', treatmentItemId: 'TI004', treatmentItemName: '作业治疗（ADL训练）', scheduleMode: 'exclusive', shift: 'morning', startTime: '10:00', endTime: '10:30', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT011', dispatchId: 'DO003', patientId: 'RP001', treatmentItemId: 'TI004', treatmentItemName: '作业治疗（ADL训练）', scheduleMode: 'exclusive', shift: 'morning', startTime: '10:00', endTime: '10:30', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(1), seqNo: 2, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT012', dispatchId: 'DO003', patientId: 'RP001', treatmentItemId: 'TI004', treatmentItemName: '作业治疗（ADL训练）', scheduleMode: 'exclusive', shift: 'morning', startTime: '10:00', endTime: '10:30', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(2), seqNo: 3, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT013', dispatchId: 'DO004', patientId: 'RP002', treatmentItemId: 'TI009', treatmentItemName: '中医推拿治疗', scheduleMode: 'exclusive', shift: 'morning', startTime: '09:00', endTime: '09:30', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT014', dispatchId: 'DO004', patientId: 'RP002', treatmentItemId: 'TI009', treatmentItemName: '中医推拿治疗', scheduleMode: 'exclusive', shift: 'morning', startTime: '09:00', endTime: '09:30', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(1), seqNo: 2, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT015', dispatchId: 'DO005', patientId: 'RP001', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗', scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT016', dispatchId: 'DO006', patientId: 'RP002', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗', scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT017', dispatchId: 'DO007', patientId: 'RP003', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗', scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT018', dispatchId: 'DO008', patientId: 'RP006', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗', scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT019', dispatchId: 'DO009', patientId: 'RP005', treatmentItemId: 'TI009', treatmentItemName: '中医推拿治疗', scheduleMode: 'exclusive', shift: 'afternoon', startTime: '14:30', endTime: '15:00', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT020', dispatchId: 'DO010', patientId: 'RP003', treatmentItemId: 'TI005', treatmentItemName: '中频脉冲电治疗', scheduleMode: 'batch', shift: 'afternoon', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT021', dispatchId: 'DO011', patientId: 'RP005', treatmentItemId: 'TI005', treatmentItemName: '中频脉冲电治疗', scheduleMode: 'batch', shift: 'afternoon', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT022', dispatchId: 'DO005', patientId: 'RP001', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗', scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(1), seqNo: 2, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT023', dispatchId: 'DO006', patientId: 'RP002', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗', scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(1), seqNo: 2, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT024', dispatchId: 'DO007', patientId: 'RP003', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗', scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师', scheduledDate: daysOffset(1), seqNo: 2, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT025', dispatchId: 'DO009', patientId: 'RP005', treatmentItemId: 'TI009', treatmentItemName: '中医推拿治疗', scheduleMode: 'exclusive', shift: 'afternoon', startTime: '14:30', endTime: '15:00', therapistId: 4, therapistName: '周治疗师', scheduledDate: daysOffset(1), seqNo: 2, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT026', dispatchId: 'DO012', patientId: 'RP003', treatmentItemId: 'TI007', treatmentItemName: '吞咽功能障碍训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '09:00', endTime: '09:30', therapistId: 3, therapistName: '王师长', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT027', dispatchId: 'DO012', patientId: 'RP003', treatmentItemId: 'TI007', treatmentItemName: '吞咽功能障碍训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '09:00', endTime: '09:30', therapistId: 3, therapistName: '王师长', scheduledDate: daysOffset(1), seqNo: 2, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT028', dispatchId: 'DO013', patientId: 'RP006', treatmentItemId: 'TI002', treatmentItemName: '关节松动训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '10:00', endTime: '10:30', therapistId: 3, therapistName: '王师长', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT029', dispatchId: 'DO014', patientId: 'RP005', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', scheduleMode: 'exclusive', shift: 'afternoon', startTime: '15:00', endTime: '15:30', therapistId: 3, therapistName: '王师长', scheduledDate: daysOffset(0), seqNo: 1, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' },
        { id: 'RT030', dispatchId: 'DO013', patientId: 'RP006', treatmentItemId: 'TI002', treatmentItemName: '关节松动训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '10:00', endTime: '10:30', therapistId: 3, therapistName: '王师长', scheduledDate: daysOffset(2), seqNo: 2, status: 'pending', accepted: false, sourceType: 'PRSP_LOCAL', hisOrderId: '' }
    ];

    const DEFAULT_EXECUTION_RECORDS = [
        {
            id: 'EX001', taskId: 'RT001', dispatchId: 'DO001', patientId: 'RP001',
            treatmentItemId: 'TI001', treatmentItemName: '运动功能训练',
            therapistId: 4, therapistName: '周治疗师',
            execDate: daysOffset(-2), startTime: '09:00', endTime: '09:30', durationMin: 30,
            deviceId: 'DEV002', deviceName: '上下肢主被动训练仪',
            quantity: 1, unitPrice: 80, amount: 80,
            note: '患者配合度良好，坐位平衡稳定性较前提升，无不适反应。',
            patientSignature: SAMPLE_SIG_DATAURL, status: 'completed', execSource: 'pc', createdAt: hoursAgo(42)
        },
        {
            id: 'EX002', taskId: 'RT002', dispatchId: 'DO001', patientId: 'RP001',
            treatmentItemId: 'TI001', treatmentItemName: '运动功能训练',
            therapistId: 4, therapistName: '周治疗师',
            execDate: daysOffset(-1), startTime: '09:15', endTime: '09:45', durationMin: 30,
            deviceId: 'DEV001', deviceName: '电动起立床 1号',
            quantity: 1, unitPrice: 80, amount: 80,
            note: '完成核心稳定性及立位耐力训练，心率血压平稳。',
            patientSignature: SAMPLE_SIG_DATAURL, status: 'completed', execSource: 'mobile_scan', createdAt: hoursAgo(20)
        },
        {
            id: 'EX003', taskId: 'RT006', dispatchId: 'DO002', patientId: 'RP001',
            treatmentItemId: 'TI003', treatmentItemName: '步行功能训练',
            therapistId: 5, therapistName: '郑治疗师',
            execDate: daysOffset(-1), startTime: '14:30', endTime: '15:00', durationMin: 30,
            deviceId: 'DEV004', deviceName: '天轨减重步态训练系统',
            quantity: 1, unitPrice: 90, amount: 90,
            note: '减重30%条件下平地步行120米，步态对称性改善。',
            patientSignature: SAMPLE_SIG_DATAURL, status: 'completed', execSource: 'mobile_scan', createdAt: hoursAgo(15)
        }
    ];

    const DEFAULT_BILLING_LEDGER = [
        {
            id: 'BL001', billingNo: 'KF-BILL-20261206001', planNo: 'PRSP001', executionId: 'EX001', patientId: 'RP001',
            treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', hisItemCode: 'HIS-340100001',
            therapistId: 4, therapistName: '周治疗师', execDept: '康复部',
            quantity: 1, unitPrice: 80, amount: 80,
            scheduledDate: daysOffset(-2), billingDate: daysOffset(-2),
            billingDateTime: daysOffset(-2) + ' 09:30:15', operatedAt: daysOffset(-2) + ' 09:30:15',
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisSyncStatus: 'LOCAL_ONLY', hisBillNo: '',
            status: 'active', voidReason: '', voidedAt: '', createdAt: hoursAgo(42)
        },
        {
            id: 'BL002', billingNo: 'KF-BILL-20261207001', planNo: 'PRSP001', executionId: 'EX002', patientId: 'RP001',
            treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', hisItemCode: 'HIS-340100001',
            therapistId: 4, therapistName: '周治疗师', execDept: '康复部',
            quantity: 1, unitPrice: 80, amount: 80,
            scheduledDate: daysOffset(-1), billingDate: daysOffset(-1),
            billingDateTime: daysOffset(-1) + ' 09:45:22', operatedAt: daysOffset(-1) + ' 09:45:22',
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisSyncStatus: 'LOCAL_ONLY', hisBillNo: '',
            status: 'active', voidReason: '', voidedAt: '', createdAt: hoursAgo(20)
        },
        {
            id: 'BL003', billingNo: 'KF-BILL-20261207002', planNo: 'PRSP001', executionId: 'EX003', patientId: 'RP001',
            treatmentItemId: 'TI003', treatmentItemName: '步行功能训练', hisItemCode: 'HIS-340100003',
            therapistId: 5, therapistName: '郑治疗师', execDept: '康复部',
            quantity: 1, unitPrice: 90, amount: 90,
            scheduledDate: daysOffset(-1), billingDate: daysOffset(-1),
            billingDateTime: daysOffset(-1) + ' 15:00:08', operatedAt: daysOffset(-1) + ' 15:00:08',
            sourceType: 'PRSP_LOCAL', hisOrderId: '', hisSyncStatus: 'LOCAL_ONLY', hisBillNo: '',
            status: 'active', voidReason: '', voidedAt: '', createdAt: hoursAgo(15)
        }
    ];

    const DEFAULT_NOTIFICATIONS = [
        { id: 'NT001', targetStaffId: 4, type: 'assessment_new', title: '新评估任务到达', content: '李医生为患者“赵文博（神经一病区 203床）”发起了 ICF-17 初评任务，请及时完成评估。', createdAt: hoursAgo(5), read: false, link: 'assessment_tasks.html' },
        { id: 'NT002', targetStaffId: 4, type: 'dispatch_new', title: '新治疗派单到达', content: '王师长为您派发了患者“王建国”的【作业治疗（ADL训练）】任务，请查看执行。', createdAt: hoursAgo(36), read: false, link: 'treatment.html' },
        { id: 'NT003', targetStaffId: 8, type: 'assessment_locked', title: '入院评估超72小时已锁定', content: '患者“陈明德（神经一病区 209床）”ICF-17 初评已超时锁定，如需继续请办理入院评估延期。', createdAt: hoursAgo(8), read: false, link: 'assessment_tasks.html' },
        { id: 'NT004', targetStaffId: 7, type: 'assessment_warn', title: '评估任务临近超时提醒', content: '患者“李秀芬（骨科一病区 106床）”入院已超48小时，ICF-17 初评尚未完成，请尽快填报。', createdAt: hoursAgo(6), read: false, link: 'assessment_tasks.html' }
    ];

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (raw !== null) return JSON.parse(raw);
        } catch (err) {
            console.error('读取本地存储失败:', key, err);
        }
        return JSON.parse(JSON.stringify(fallback));
    }

    function writeJson(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function formatNow() {
        const d = new Date();
        const pad = function(n) { return String(n).padStart(2, '0'); };
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    }

    function formatNowSeconds() {
        const d = new Date();
        const pad = function(n) { return String(n).padStart(2, '0'); };
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' '
            + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }

    function formatToday() {
        const d = new Date();
        const pad = function(n) { return String(n).padStart(2, '0'); };
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }

    function addHoursStr(baseStr, hours) {
        const dt = baseStr ? new Date(baseStr.replace(' ', 'T')) : new Date();
        if (isNaN(dt.getTime())) return formatNow();
        const target = new Date(dt.getTime() + hours * 3600 * 1000);
        const pad = function(n) { return String(n).padStart(2, '0'); };
        return target.getFullYear() + '-' + pad(target.getMonth() + 1) + '-' + pad(target.getDate()) + ' ' + pad(target.getHours()) + ':' + pad(target.getMinutes());
    }

    function addDaysStr(dateStr, days) {
        const dt = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
        if (isNaN(dt.getTime())) return formatToday();
        const target = new Date(dt.getTime() + days * 24 * 3600 * 1000);
        const pad = function(n) { return String(n).padStart(2, '0'); };
        return target.getFullYear() + '-' + pad(target.getMonth() + 1) + '-' + pad(target.getDate());
    }

    function ensureInitialized() {
        const ver = localStorage.getItem(KEYS.VERSION);
        if (ver !== STORE_VERSION) {
            // 仅在版本首次升级时补齐缺失或旧格式基线，不粗暴清空用户自定义员工
            if (!localStorage.getItem(KEYS.ROLES)) {
                writeJson(KEYS.ROLES, DEFAULT_ROLES);
            } else {
                // 兼容补齐旧角色的 group/level 字段并补充新职级角色
                const existingRoles = readJson(KEYS.ROLES, []);
                const codeMap = {};
                existingRoles.forEach(function(r) { codeMap[r.code] = r; });
                const merged = DEFAULT_ROLES.map(function(def) {
                    const old = codeMap[def.code];
                    return old ? Object.assign({}, def, old, {
                        group: old.group || def.group,
                        level: Number(old.level) || def.level
                    }) : def;
                });
                existingRoles.forEach(function(r) {
                    if (!merged.some(function(m) { return m.code === r.code; })) {
                        merged.push(Object.assign({ group: 'therapist', level: 1 }, r));
                    }
                });
                writeJson(KEYS.ROLES, merged);
            }

            if (!localStorage.getItem(KEYS.STAFF)) {
                writeJson(KEYS.STAFF, DEFAULT_STAFF);
            } else {
                // 确保演示身份所需的核心员工存在
                const staff = readJson(KEYS.STAFF, []);
                const hasDemoRoles = staff.some(function(s) {
                    return Array.isArray(s.roles) && s.roles.includes('head_therapist');
                });
                if (!hasDemoRoles) {
                    writeJson(KEYS.STAFF, DEFAULT_STAFF);
                }
            }

            if (!localStorage.getItem(KEYS.TREATMENT_ITEMS)) {
                writeJson(KEYS.TREATMENT_ITEMS, DEFAULT_TREATMENT_ITEMS);
            } else {
                const defFreqMap = {};
                const defModeMap = {};
                const defShortMap = {};
                DEFAULT_TREATMENT_ITEMS.forEach(function(d) {
                    defFreqMap[d.id] = d.defaultFrequency || '每日1次';
                    defModeMap[d.id] = d.scheduleMode || 'exclusive';
                    defShortMap[d.id] = d.shortName || d.name.slice(0, 2);
                });
                const backfilledItems = readJson(KEYS.TREATMENT_ITEMS, []).map(function(t) {
                    return Object.assign({}, t, {
                        defaultFrequency: t.defaultFrequency || defFreqMap[t.id] || '每日1次',
                        scheduleMode: t.scheduleMode || defModeMap[t.id] || 'exclusive',
                        shortName: t.shortName || defShortMap[t.id] || String(t.name || '').slice(0, 2)
                    });
                });
                writeJson(KEYS.TREATMENT_ITEMS, mergeMissingById(backfilledItems, DEFAULT_TREATMENT_ITEMS, 'id'));
            }
            if (!localStorage.getItem(KEYS.DEVICES)) writeJson(KEYS.DEVICES, DEFAULT_DEVICES);
            if (!localStorage.getItem(KEYS.ICF_ITEMS)) writeJson(KEYS.ICF_ITEMS, DEFAULT_ICF_ITEMS);
            if (!localStorage.getItem(KEYS.ICF_MAPPINGS)) {
                writeJson(KEYS.ICF_MAPPINGS, buildDefaultMappings());
            } else {
                const existingMaps = readJson(KEYS.ICF_MAPPINGS, []);
                const isUntouchedLegacyDefaults = existingMaps.length === 66 && existingMaps.every(function(m, idx) {
                    return !m.operator && m.id === ('MAP' + String(idx + 1).padStart(3, '0'));
                });
                if (isUntouchedLegacyDefaults) {
                    writeJson(KEYS.ICF_MAPPINGS, buildDefaultMappings());
                } else {
                    writeJson(KEYS.ICF_MAPPINGS, existingMaps.map(function(m) {
                        return Object.assign({ operator: 'eq' }, m);
                    }));
                }
            }
            if (!localStorage.getItem(KEYS.ICF_SETTINGS)) writeJson(KEYS.ICF_SETTINGS, DEFAULT_ICF_SETTINGS);
            if (!localStorage.getItem(KEYS.HIS_PATIENTS)) {
                writeJson(KEYS.HIS_PATIENTS, DEFAULT_HIS_PATIENTS);
            } else {
                const rawHis = readJson(KEYS.HIS_PATIENTS, []).filter(function(p) { return p && p.visitType !== '门诊'; });
                const backfilledHis = backfillPatientFields(rawHis, DEFAULT_HIS_PATIENTS, 'hisPatientId');
                writeJson(KEYS.HIS_PATIENTS, mergeMissingById(backfilledHis, DEFAULT_HIS_PATIENTS, 'hisPatientId'));
            }
            if (!localStorage.getItem(KEYS.REHAB_PATIENTS)) {
                writeJson(KEYS.REHAB_PATIENTS, DEFAULT_REHAB_PATIENTS);
            } else {
                const rawRehab = readJson(KEYS.REHAB_PATIENTS, []).filter(function(p) { return p && p.visitType !== '门诊'; });
                const backfilledRehab = backfillPatientFields(rawRehab, DEFAULT_REHAB_PATIENTS, 'id');
                writeJson(KEYS.REHAB_PATIENTS, mergeMissingById(backfilledRehab, DEFAULT_REHAB_PATIENTS, 'id'));
            }
            const validPatientIds = new Set(readJson(KEYS.REHAB_PATIENTS, []).map(function(p) { return p.id; }));
            if (!localStorage.getItem(KEYS.ASSESSMENT_TASKS)) {
                writeJson(KEYS.ASSESSMENT_TASKS, DEFAULT_ASSESSMENT_TASKS);
            } else {
                const cleanedTasks = readJson(KEYS.ASSESSMENT_TASKS, []).filter(function(t) { return validPatientIds.has(t.patientId); });
                writeJson(KEYS.ASSESSMENT_TASKS, mergeMissingById(cleanedTasks, DEFAULT_ASSESSMENT_TASKS, 'id'));
            }
            if (!localStorage.getItem(KEYS.ICF_ASSESSMENTS)) {
                writeJson(KEYS.ICF_ASSESSMENTS, DEFAULT_ICF_ASSESSMENTS.map(ensureAssessmentGroupData));
            } else {
                const cleanedAssess = readJson(KEYS.ICF_ASSESSMENTS, []).filter(function(a) { return validPatientIds.has(a.patientId); });
                const mergedAssess = mergeMissingById(cleanedAssess, DEFAULT_ICF_ASSESSMENTS, 'id');
                writeJson(KEYS.ICF_ASSESSMENTS, mergedAssess.map(ensureAssessmentGroupData));
            }
            ensureAllPatientsHaveInitialTask();
            if (!localStorage.getItem(KEYS.SPECIAL_ASSESSMENTS)) {
                writeJson(KEYS.SPECIAL_ASSESSMENTS, DEFAULT_SPECIAL_ASSESSMENTS);
            } else {
                writeJson(KEYS.SPECIAL_ASSESSMENTS, mergeMissingById(readJson(KEYS.SPECIAL_ASSESSMENTS, []), DEFAULT_SPECIAL_ASSESSMENTS, 'id'));
            }
            if (!localStorage.getItem(KEYS.PRSP_PLANS)) {
                writeJson(KEYS.PRSP_PLANS, DEFAULT_PRSP_PLANS);
            } else {
                const cleanedPlans = readJson(KEYS.PRSP_PLANS, []).filter(function(pl) { return validPatientIds.has(pl.patientId); });
                writeJson(KEYS.PRSP_PLANS, backfillPrspPlans(cleanedPlans));
            }
            if (!localStorage.getItem(KEYS.DISPATCH_ORDERS)) {
                writeJson(KEYS.DISPATCH_ORDERS, DEFAULT_DISPATCH_ORDERS);
            } else {
                const defOrderMap = {};
                DEFAULT_DISPATCH_ORDERS.forEach(function(d) { defOrderMap[d.id] = d; });
                const backfilledOrders = readJson(KEYS.DISPATCH_ORDERS, []).map(function(o) {
                    const def = defOrderMap[o.id] || {};
                    return Object.assign({}, o, {
                        scheduleMode: o.scheduleMode || def.scheduleMode || 'exclusive',
                        shift: o.shift || def.shift || 'morning',
                        startTime: o.startTime !== undefined ? o.startTime : (def.startTime || ''),
                        endTime: o.endTime !== undefined ? o.endTime : (def.endTime || '')
                    });
                });
                writeJson(KEYS.DISPATCH_ORDERS, mergeMissingById(backfilledOrders, DEFAULT_DISPATCH_ORDERS, 'id'));
            }
            if (!localStorage.getItem(KEYS.REHAB_TASKS)) {
                writeJson(KEYS.REHAB_TASKS, DEFAULT_REHAB_TASKS);
            } else {
                const defTaskMap = {};
                DEFAULT_REHAB_TASKS.forEach(function(d) { defTaskMap[d.id] = d; });
                const backfilledTasks = readJson(KEYS.REHAB_TASKS, []).map(function(t) {
                    const def = defTaskMap[t.id] || {};
                    return Object.assign({}, t, {
                        scheduleMode: t.scheduleMode || def.scheduleMode || 'exclusive',
                        shift: t.shift || def.shift || (t.startTime && t.startTime >= '13:00' ? 'afternoon' : 'morning'),
                        startTime: t.startTime !== undefined ? t.startTime : (def.startTime || ''),
                        endTime: t.endTime !== undefined ? t.endTime : (def.endTime || '')
                    });
                });
                writeJson(KEYS.REHAB_TASKS, mergeMissingById(backfilledTasks, DEFAULT_REHAB_TASKS, 'id'));
            }
            if (!localStorage.getItem(KEYS.EXECUTION_RECORDS)) {
                writeJson(KEYS.EXECUTION_RECORDS, DEFAULT_EXECUTION_RECORDS);
            } else {
                const defExecMap = {};
                DEFAULT_EXECUTION_RECORDS.forEach(function(d) { defExecMap[d.id] = d; });
                const backfilledExecs = readJson(KEYS.EXECUTION_RECORDS, []).map(function(ex) {
                    const def = defExecMap[ex.id] || {};
                    return Object.assign({}, ex, {
                        execSource: ex.execSource || def.execSource || 'pc'
                    });
                });
                writeJson(KEYS.EXECUTION_RECORDS, backfilledExecs);
            }
            if (!localStorage.getItem(KEYS.BILLING_LEDGER)) writeJson(KEYS.BILLING_LEDGER, DEFAULT_BILLING_LEDGER);
            if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
                writeJson(KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
            } else {
                const cleanedNotifs = readJson(KEYS.NOTIFICATIONS, []).filter(function(n) {
                    return !(n && n.content && n.content.indexOf('门诊') !== -1);
                });
                writeJson(KEYS.NOTIFICATIONS, cleanedNotifs.length > 0 ? cleanedNotifs : DEFAULT_NOTIFICATIONS);
            }
            if (!localStorage.getItem(KEYS.CURRENT_USER)) writeJson(KEYS.CURRENT_USER, { staffId: 3 }); // 默认治疗师长视角，可随时切换

            localStorage.setItem(KEYS.VERSION, STORE_VERSION);
        }
        ensureTodayDemoRehabTasks();
    }

    function ensureTodayDemoRehabTasks() {
        const today = formatToday();
        const tasks = readJson(KEYS.REHAB_TASKS, []);
        const activePatients = getActiveRehabPatients();
        if (activePatients.length === 0) return;

        const hasTodayTaskForPatient = function(pid) {
            return tasks.some(function(t) {
                return t && t.patientId === pid && String(t.scheduledDate || '').slice(0, 10) === today && t.status !== 'cancelled';
            });
        };

        const presetsByPatient = {
            RP001: [
                { dispatchId: 'DO001', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '08:30', endTime: '09:00', therapistId: 4, therapistName: '周治疗师' },
                { dispatchId: 'DO003', treatmentItemId: 'TI004', treatmentItemName: '作业治疗（ADL训练）', scheduleMode: 'exclusive', shift: 'morning', startTime: '10:00', endTime: '10:30', therapistId: 4, therapistName: '周治疗师' },
                { dispatchId: 'DO002', treatmentItemId: 'TI003', treatmentItemName: '步行功能训练', scheduleMode: 'exclusive', shift: 'afternoon', startTime: '14:00', endTime: '14:30', therapistId: 5, therapistName: '郑治疗师' }
            ],
            RP002: [
                { dispatchId: 'DO004', treatmentItemId: 'TI009', treatmentItemName: '中医推拿治疗', scheduleMode: 'exclusive', shift: 'morning', startTime: '09:00', endTime: '09:30', therapistId: 4, therapistName: '周治疗师' },
                { dispatchId: 'DO006', treatmentItemId: 'TI010', treatmentItemName: '针灸治疗', scheduleMode: 'batch', shift: 'morning', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师' }
            ],
            RP003: [
                { dispatchId: 'DO012', treatmentItemId: 'TI007', treatmentItemName: '吞咽功能障碍训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '09:00', endTime: '09:30', therapistId: 3, therapistName: '王师长' },
                { dispatchId: 'DO010', treatmentItemId: 'TI005', treatmentItemName: '中频脉冲电治疗', scheduleMode: 'batch', shift: 'afternoon', startTime: '', endTime: '', therapistId: 5, therapistName: '郑治疗师' }
            ],
            RP005: [
                { dispatchId: 'DO009', treatmentItemId: 'TI009', treatmentItemName: '中医推拿治疗', scheduleMode: 'exclusive', shift: 'afternoon', startTime: '14:30', endTime: '15:00', therapistId: 4, therapistName: '周治疗师' },
                { dispatchId: 'DO014', treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', scheduleMode: 'exclusive', shift: 'afternoon', startTime: '15:00', endTime: '15:30', therapistId: 3, therapistName: '王师长' }
            ],
            RP006: [
                { dispatchId: 'DO013', treatmentItemId: 'TI002', treatmentItemName: '关节松动训练', scheduleMode: 'exclusive', shift: 'morning', startTime: '10:00', endTime: '10:30', therapistId: 3, therapistName: '王师长' }
            ]
        };

        let changed = false;
        activePatients.forEach(function(pat) {
            if (hasTodayTaskForPatient(pat.id)) return;
            const tpls = presetsByPatient[pat.id];
            if (!tpls || tpls.length === 0) return;
            tpls.forEach(function(tpl, idx) {
                tasks.push({
                    id: nextId('RT', tasks),
                    dispatchId: tpl.dispatchId,
                    patientId: pat.id,
                    treatmentItemId: tpl.treatmentItemId,
                    treatmentItemName: tpl.treatmentItemName,
                    scheduleMode: tpl.scheduleMode,
                    shift: tpl.shift,
                    startTime: tpl.startTime,
                    endTime: tpl.endTime,
                    therapistId: tpl.therapistId,
                    therapistName: tpl.therapistName,
                    scheduledDate: today,
                    seqNo: idx + 1,
                    status: 'pending',
                    accepted: false,
                    sourceType: 'PRSP_LOCAL',
                    hisOrderId: ''
                });
                changed = true;
            });
        });

        // 若所有在管患者均无今日任务（例如全部为手动新纳入患者），为首位在管患者补 2 条今日演示任务
        const anyActiveHasToday = activePatients.some(function(pat) { return hasTodayTaskForPatient(pat.id); });
        if (!anyActiveHasToday) {
            const firstPat = activePatients[0];
            [
                { treatmentItemId: 'TI001', treatmentItemName: '运动功能训练', startTime: '09:00', endTime: '09:30', therapistId: 4, therapistName: '周治疗师' },
                { treatmentItemId: 'TI003', treatmentItemName: '步行功能训练', startTime: '14:00', endTime: '14:30', therapistId: 5, therapistName: '郑治疗师' }
            ].forEach(function(tpl, idx) {
                tasks.push({
                    id: nextId('RT', tasks),
                    dispatchId: '',
                    patientId: firstPat.id,
                    treatmentItemId: tpl.treatmentItemId,
                    treatmentItemName: tpl.treatmentItemName,
                    scheduleMode: 'exclusive',
                    shift: idx === 0 ? 'morning' : 'afternoon',
                    startTime: tpl.startTime,
                    endTime: tpl.endTime,
                    therapistId: tpl.therapistId,
                    therapistName: tpl.therapistName,
                    scheduledDate: today,
                    seqNo: idx + 1,
                    status: 'pending',
                    accepted: false,
                    sourceType: 'PRSP_LOCAL',
                    hisOrderId: ''
                });
            });
            changed = true;
        }

        if (changed) {
            writeJson(KEYS.REHAB_TASKS, tasks);
        }
    }

    function resetAllDemoData() {
        Object.keys(KEYS).forEach(function(k) {
            localStorage.removeItem(KEYS[k]);
        });
        ensureInitialized();
    }

    function getRoles() {
        return readJson(KEYS.ROLES, DEFAULT_ROLES);
    }

    function getStaffList() {
        return readJson(KEYS.STAFF, DEFAULT_STAFF);
    }

    function getStaffRoleProfile(staff) {
        const roles = getRoles();
        const matched = (staff && Array.isArray(staff.roles) ? staff.roles : []).map(function(code) {
            return roles.find(function(r) { return r.code === code; });
        }).filter(Boolean);

        const primary = matched.slice().sort(function(a, b) {
            return (Number(b.level) || 1) - (Number(a.level) || 1);
        })[0] || { code: 'therapist', name: '治疗师', group: 'therapist', level: 1, permissions: [] };

        const groups = Array.from(new Set(matched.map(function(r) { return r.group || 'therapist'; })));
        const permissions = Array.from(new Set(matched.reduce(function(acc, r) {
            return acc.concat(Array.isArray(r.permissions) ? r.permissions : []);
        }, [])));

        return {
            primaryRole: primary,
            roleNames: matched.map(function(r) { return r.name; }),
            groups: groups.length ? groups : [primary.group || 'therapist'],
            level: Number(primary.level) || 1,
            isAdmin: matched.some(function(r) { return r.group === 'admin' || r.code === 'admin'; }),
            isDoctor: matched.some(function(r) { return r.group === 'doctor'; }),
            isTherapist: matched.some(function(r) { return r.group === 'therapist'; }),
            isHeadTherapist: matched.some(function(r) { return r.group === 'therapist' && Number(r.level) >= 2; }),
            isNurse: matched.some(function(r) { return r.group === 'nurse'; }),
            permissions: permissions
        };
    }

    function getCurrentActor() {
        const saved = readJson(KEYS.CURRENT_USER, { staffId: 3 });
        const staffList = getStaffList();
        const staff = staffList.find(function(s) { return Number(s.id) === Number(saved.staffId); }) || staffList[0];
        const profile = getStaffRoleProfile(staff);
        return Object.assign({}, staff, { profile: profile });
    }

    function setCurrentActor(staffId) {
        writeJson(KEYS.CURRENT_USER, { staffId: Number(staffId) });
    }

    /**
     * 原型演示阶段不按角色限制修改权限，统一放行（正式权限规则在需求标注中说明）
     * @returns {{ allowed: boolean, isSuperior: boolean, reason: string }}
     */
    function checkModifyPermission() {
        return { allowed: true, isSuperior: false, reason: '' };
    }

    function pushNotification(targetStaffId, type, title, content, link) {
        const list = readJson(KEYS.NOTIFICATIONS, []);
        const nextId = 'NT' + String(Date.now()).slice(-6);
        list.unshift({
            id: nextId,
            targetStaffId: Number(targetStaffId),
            type: type || 'info',
            title: title,
            content: content,
            createdAt: formatNow(),
            read: false,
            link: link || ''
        });
        writeJson(KEYS.NOTIFICATIONS, list);
    }

    function getNotificationsForActor() {
        return readJson(KEYS.NOTIFICATIONS, []);
    }

    function markNotificationRead(id) {
        const list = readJson(KEYS.NOTIFICATIONS, []);
        list.forEach(function(n) {
            if (n.id === id) n.read = true;
        });
        writeJson(KEYS.NOTIFICATIONS, list);
    }

    function markAllNotificationsRead() {
        const list = readJson(KEYS.NOTIFICATIONS, []);
        list.forEach(function(n) {
            n.read = true;
        });
        writeJson(KEYS.NOTIFICATIONS, list);
    }

    /**
     * 根据评估分值按权重计算总分（整数）
     */
    function calculateAssessmentTotal(scores) {
        const items = readJson(KEYS.ICF_ITEMS, DEFAULT_ICF_ITEMS);
        let sum = 0;
        items.forEach(function(item) {
            if (scores && scores[item.code] !== undefined && scores[item.code] !== null && scores[item.code] !== '') {
                const val = Number(scores[item.code]);
                const weight = Number(item.weight) || 1;
                if (!isNaN(val)) sum += val * weight;
            }
        });
        return Math.round(sum);
    }

    /**
     * 改善率公式：(后次分值 - 前次分值) / 前次分值 * 100%，前次为 0 返回 "-"
     */
    function calculateImprovementRate(prevScore, currScore) {
        if (prevScore === undefined || prevScore === null || prevScore === '' ||
            currScore === undefined || currScore === null || currScore === '') {
            return '-';
        }
        const prev = Number(prevScore);
        const curr = Number(currScore);
        if (isNaN(prev) || isNaN(curr) || prev === 0) {
            return '-';
        }
        const rate = ((curr - prev) / prev) * 100;
        return rate.toFixed(2) + '%';
    }

    /**
     * 按比较运算符判定评估分值是否命中触发阈值
     */
    function matchMappingRule(scoreVal, operator, threshold) {
        const s = Number(scoreVal);
        const t = Number(threshold);
        if (isNaN(s) || isNaN(t)) return false;
        const op = operator || 'eq';
        if (op === 'gt') return s > t;
        if (op === 'gte') return s >= t;
        if (op === 'lt') return s < t;
        if (op === 'lte') return s <= t;
        return s === t;
    }

    function formatMappingCondition(operator, threshold) {
        const sym = MAPPING_OPERATOR_LABELS[operator || 'eq'] || '=';
        return sym + ' ' + threshold + ' 分';
    }

    /**
     * 依据 ICF-17 评分自动映射治疗项目并去重合并来源（0分无功能障碍不参与自动触发）
     */
    function generateMappedTreatmentItems(scores) {
        const mappings = readJson(KEYS.ICF_MAPPINGS, []);
        const icfItems = readJson(KEYS.ICF_ITEMS, DEFAULT_ICF_ITEMS);
        const treatmentItems = readJson(KEYS.TREATMENT_ITEMS, DEFAULT_TREATMENT_ITEMS);

        const itemNameMap = {};
        icfItems.forEach(function(i) { itemNameMap[i.code] = i.name; });

        const treatmentMap = {};
        treatmentItems.forEach(function(t) { treatmentMap[t.id] = t; });

        const dedup = {};
        const order = [];

        Object.keys(scores || {}).forEach(function(code) {
            const scoreVal = Number(scores[code]);
            if (isNaN(scoreVal) || scoreVal <= 0) return;

            mappings.forEach(function(m) {
                if (!m.enabled) return;
                if (m.itemCode === code && matchMappingRule(scoreVal, m.operator || 'eq', m.score)) {
                    (m.treatmentItemIds || []).forEach(function(tid) {
                        const tInfo = treatmentMap[tid];
                        if (!tInfo) return;
                        if (!dedup[tid]) {
                            dedup[tid] = {
                                treatmentItemId: tid,
                                treatmentItemName: tInfo.name,
                                sourceType: 'auto',
                                status: 'active',
                                frequency: tInfo.defaultFrequency || '每日1次',
                                sources: [],
                                implementation: ''
                            };
                            order.push(tid);
                        }
                        const existsSource = dedup[tid].sources.some(function(s) {
                            return s.code === code && s.score === scoreVal;
                        });
                        if (!existsSource) {
                            dedup[tid].sources.push({
                                code: code,
                                name: itemNameMap[code] || code,
                                score: scoreVal
                            });
                        }
                    });
                }
            });
        });

        return order.map(function(tid, idx) {
            return Object.assign({ id: 'PI' + Date.now() + '_' + (idx + 1) }, dedup[tid]);
        });
    }

    /**
     * 计算任务剩余小时数（负值表示已超时）
     */
    function getHoursUntilDeadline(deadlineStr) {
        if (!deadlineStr) return 999;
        const dt = new Date(deadlineStr.replace(' ', 'T'));
        if (isNaN(dt.getTime())) return 999;
        return (dt.getTime() - Date.now()) / (3600 * 1000);
    }

    function escapeHtml(text) {
        return String(text === undefined || text === null ? '' : text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function mergeMissingById(existingList, defaultsList, idField) {
        const list = (existingList || []).slice();
        const existingIds = new Set(list.map(function(item) { return item && item[idField]; }));
        (defaultsList || []).forEach(function(def) {
            if (def && !existingIds.has(def[idField])) {
                list.push(JSON.parse(JSON.stringify(def)));
            }
        });
        return list;
    }

    function isStandardInpatientNo(val) {
        return /^101\d{5}$/.test(String(val || '').trim());
    }

    function getMaxInpatientNo(extraLists) {
        let maxNo = 10099999;
        const all = DEFAULT_REHAB_PATIENTS
            .concat(DEFAULT_HIS_PATIENTS)
            .concat(readJson(KEYS.REHAB_PATIENTS, []))
            .concat(readJson(KEYS.HIS_PATIENTS, []));
        (extraLists || []).forEach(function(arr) {
            (arr || []).forEach(function(item) { all.push(item); });
        });
        all.forEach(function(p) {
            if (!p) return;
            [p.inpatientNo, p.visitNo].forEach(function(v) {
                if (isStandardInpatientNo(v)) {
                    const num = Number(v);
                    if (num > maxNo) maxNo = num;
                }
            });
        });
        return maxNo;
    }

    function nextInpatientNo() {
        return String(getMaxInpatientNo() + 1);
    }

    function backfillPatientFields(list, defaults, idField) {
        const defMap = {};
        (defaults || []).forEach(function(item) {
            if (item[idField]) defMap[item[idField]] = item;
        });
        let cursor = getMaxInpatientNo([list]);
        return (list || []).map(function(p) {
            const def = defMap[p[idField]] || {};
            let inpatientNo = p.inpatientNo || p.visitNo || '';

            if (!isStandardInpatientNo(inpatientNo)) {
                if (isStandardInpatientNo(def.inpatientNo)) {
                    inpatientNo = def.inpatientNo;
                } else {
                    cursor += 1;
                    inpatientNo = String(cursor);
                }
            }

            const cleaned = Object.assign({}, p, {
                visitType: '住院',
                visitNo: inpatientNo,
                inpatientNo: inpatientNo,
                admissionCount: p.admissionCount !== undefined && p.admissionCount !== null ? p.admissionCount : (def.admissionCount !== undefined ? def.admissionCount : 1),
                admissionDoctor: p.admissionDoctor !== undefined ? p.admissionDoctor : (def.admissionDoctor || p.attendingDoctor || '李医生'),
                bedDoctor: p.bedDoctor !== undefined && p.bedDoctor !== '-' ? p.bedDoctor : (def.bedDoctor || p.attendingDoctor || '李医生'),
                totalFee: p.totalFee !== undefined ? p.totalFee : (def.totalFee !== undefined ? def.totalFee : 8560.00)
            });
            if (idField === 'id') {
                cleaned.manageStatus = p.manageStatus || def.manageStatus || 'managed';
                cleaned.exitedAt = p.exitedAt !== undefined ? p.exitedAt : (def.exitedAt || '');
                cleaned.exitReason = p.exitReason !== undefined ? p.exitReason : (def.exitReason || '');
                cleaned.exitRemark = p.exitRemark !== undefined ? p.exitRemark : (def.exitRemark || '');
                cleaned.exitedBy = p.exitedBy !== undefined ? p.exitedBy : (def.exitedBy || '');
            }
            delete cleaned.outpatientNo;
            return cleaned;
        });
    }

    function getAdmissionDeptOptions() {
        const set = new Set(DEFAULT_ADMISSION_DEPTS);
        readJson(KEYS.HIS_PATIENTS, []).concat(readJson(KEYS.REHAB_PATIENTS, [])).forEach(function(p) {
            if (p && p.deptName) set.add(p.deptName);
        });
        return Array.from(set);
    }

    function getAdmissionWardOptions() {
        const set = new Set(DEFAULT_ADMISSION_WARDS);
        readJson(KEYS.HIS_PATIENTS, []).concat(readJson(KEYS.REHAB_PATIENTS, [])).forEach(function(p) {
            if (p && p.wardName) set.add(p.wardName);
        });
        return Array.from(set);
    }

    function formatCurrency(val) {
        if (val === undefined || val === null || val === '') return '-';
        const num = Number(val);
        if (isNaN(num)) return '-';
        return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    /**
     * 创建评估任务与关联草稿评估单，并推送站内提醒
     */
    function createAssessmentTask(params) {
        const opts = params || {};
        const patient = opts.patient;
        if (!patient) return null;

        const tasks = readJson(KEYS.ASSESSMENT_TASKS, []);
        const assessments = readJson(KEYS.ICF_ASSESSMENTS, []);
        const settings = readJson(KEYS.ICF_SETTINGS, DEFAULT_ICF_SETTINGS);
        const actor = opts.actor || getCurrentActor();
        const timepoint = opts.timepoint || 'initial';

        const taskId = nextId('AT', tasks);
        const assessId = nextId('AS', assessments);
        const nowStr = formatNow();
        const baseTime = opts.deadlineBase || (timepoint === 'initial' ? (patient.admissionTime || nowStr) : nowStr);
        const deadline = addHoursStr(baseTime, Number(settings.lockHours) || 72);

        const doctorId = Number(opts.doctorId) || 2;
        const therapistId = Number(opts.therapistId) || 4;
        const nurseId = Number(opts.nurseId) || 7;

        const newTask = {
            id: taskId,
            patientId: patient.id,
            timepoint: timepoint,
            status: 'pending',
            wardName: patient.wardName || '',
            createdBy: actor.id,
            createdByName: actor.name,
            createdAt: nowStr,
            deadlineAt: deadline,
            delayDays: 0,
            delayReason: '',
            assignees: {
                doctor: doctorId,
                therapist: therapistId,
                nurse: nurseId
            },
            acceptedBy: Number(doctorId) === Number(actor.id) ? [actor.id] : [],
            assessmentId: assessId
        };

        const newAssess = {
            id: assessId,
            taskId: taskId,
            patientId: patient.id,
            timepoint: timepoint,
            status: 'draft',
            startedAt: '',
            submittedAt: '',
            gcsScore: patient.gcsScore || '',
            acuteDischargeTime: patient.acuteDischargeTime || '',
            scores: {},
            itemMeta: {},
            totalScore: 0,
            photos: [],
            videos: [],
            patientSignature: '',
            staffSignatures: {},
            groupData: createEmptyGroupData(),
            modifyLogs: []
        };

        tasks.unshift(newTask);
        assessments.unshift(newAssess);
        writeJson(KEYS.ASSESSMENT_TASKS, tasks);
        writeJson(KEYS.ICF_ASSESSMENTS, assessments);

        const tpLabel = TIMEPOINT_LABELS[timepoint] || timepoint;
        pushNotification(
            therapistId,
            'assessment_new',
            '新评估任务到达',
            `${actor.name}为患者“${patient.name}（${patient.wardName || '-'}）”发起了 ICF-17 ${tpLabel}任务，请及时接单。`,
            'assessment_tasks.html'
        );
        pushNotification(
            nurseId,
            'assessment_new',
            '新评估任务到达',
            `${actor.name}为患者“${patient.name}（${patient.wardName || '-'}）”发起了 ICF-17 ${tpLabel}任务，请及时接单。`,
            'assessment_tasks.html'
        );

        return { task: newTask, assessment: newAssess };
    }

    /**
     * 办理入院评估延期并解除超时锁定
     */
    function delayUnlockAssessmentTask(params) {
        const opts = params || {};
        const days = Number(opts.days);
        const reason = String(opts.reason || '').trim();
        if (!opts.taskId || !days || days < 1 || !reason) return null;

        const tasks = readJson(KEYS.ASSESSMENT_TASKS, []);
        const target = tasks.find(function(t) { return t.id === opts.taskId; });
        if (!target) return null;

        target.delayDays = (Number(target.delayDays) || 0) + days;
        target.delayReason = reason;
        target.deadlineAt = addHoursStr(formatNow(), days * 24);
        target.status = 'in_progress';
        writeJson(KEYS.ASSESSMENT_TASKS, tasks);

        let pat = opts.patient;
        if (!pat) {
            pat = readJson(KEYS.REHAB_PATIENTS, []).find(function(p) { return p.id === target.patientId; }) || {};
        }
        const assignees = target.assignees || {};
        [assignees.doctor, assignees.therapist, assignees.nurse].forEach(function(sid) {
            if (sid) {
                pushNotification(
                    sid,
                    'assessment_delay',
                    '入院评估已延期解锁',
                    `已将患者“${pat.name || ''}”的 ICF-17 评估延期 ${days} 天（原因：${reason}），现可继续填报。`,
                    'icf_assessment.html?taskId=' + target.id
                );
            }
        });

        return target;
    }

    function createEmptyGroupData() {
        return {
            doctor: { submitted: false, submittedAt: '', photos: [], videos: [], signature: '' },
            therapist: { submitted: false, submittedAt: '', photos: [], videos: [], signature: '' },
            nurse: { submitted: false, submittedAt: '', photos: [], videos: [], signature: '' }
        };
    }

    function ensureAssessmentGroupData(assessment) {
        if (!assessment) return assessment;
        const base = createEmptyGroupData();
        const existing = assessment.groupData || {};
        const isSubmitted = assessment.status === 'submitted';
        const fallbackPhotos = Array.isArray(assessment.photos) && assessment.photos.length > 0
            ? assessment.photos
            : (isSubmitted ? [{ id: 'PH_' + (assessment.id || 'DEF'), name: '评估佐证记录.png', dataUrl: SAMPLE_PHOTO_DATAURL, uploadedAt: assessment.submittedAt || '' }] : []);
        const fallbackSig = assessment.patientSignature || (isSubmitted ? SAMPLE_SIG_DATAURL : '');

        ['doctor', 'therapist', 'nurse'].forEach(function(key) {
            const cur = existing[key] || {};
            const sub = cur.submitted !== undefined ? Boolean(cur.submitted) : isSubmitted;
            base[key] = {
                submitted: sub,
                submittedAt: cur.submittedAt || (sub ? (assessment.submittedAt || '') : ''),
                photos: Array.isArray(cur.photos) && cur.photos.length > 0 ? cur.photos : (sub ? fallbackPhotos.slice(0, 1) : []),
                videos: Array.isArray(cur.videos) ? cur.videos : [],
                signature: cur.signature || (sub ? fallbackSig : '')
            };
        });
        assessment.groupData = base;
        return assessment;
    }

    function getAssessmentGroupProgress(assessment) {
        const items = readJson(KEYS.ICF_ITEMS, DEFAULT_ICF_ITEMS).filter(function(i) { return i.enabled !== false; });
        const scores = (assessment && assessment.scores) || {};
        const gd = assessment ? ensureAssessmentGroupData(assessment).groupData : createEmptyGroupData();
        const result = {};
        ['doctor', 'therapist', 'nurse'].forEach(function(key) {
            const gItems = items.filter(function(i) { return i.roleGroup === key; });
            const filled = gItems.filter(function(i) {
                return scores[i.code] !== undefined && scores[i.code] !== null && scores[i.code] !== '';
            }).length;
            const d = gd[key] || {};
            result[key] = {
                filled: filled,
                total: gItems.length,
                submitted: Boolean(d.submitted),
                submittedAt: d.submittedAt || '',
                hasPhoto: Array.isArray(d.photos) && d.photos.length > 0,
                hasSignature: Boolean(d.signature)
            };
        });
        result.allSubmitted = result.doctor.submitted && result.therapist.submitted && result.nurse.submitted;
        return result;
    }

    function backfillPrspPlans(existingList) {
        const list = (existingList || []).map(function(p) { return JSON.parse(JSON.stringify(p)); });
        const byPatient = {};
        const deduped = [];

        list.forEach(function(plan) {
            if (!plan || !plan.patientId) return;
            if (!byPatient[plan.patientId]) {
                byPatient[plan.patientId] = plan;
                deduped.push(plan);
            } else {
                const kept = byPatient[plan.patientId];
                const extraHist = Array.isArray(plan.history) ? plan.history : [];
                kept.history = (kept.history || []).concat(extraHist);
            }
        });

        const usedIds = new Set();
        deduped.forEach(function(p) {
            if (!p.id || usedIds.has(p.id)) {
                p.id = nextId('PRSP', deduped);
            }
            usedIds.add(p.id);
        });

        DEFAULT_PRSP_PLANS.forEach(function(def) {
            if (!byPatient[def.patientId]) {
                const clone = JSON.parse(JSON.stringify(def));
                if (usedIds.has(clone.id)) {
                    clone.id = nextId('PRSP', deduped);
                }
                usedIds.add(clone.id);
                deduped.push(clone);
                byPatient[def.patientId] = clone;
            }
        });

        const defMap = {};
        DEFAULT_PRSP_PLANS.forEach(function(d) { defMap[d.id] = d; });

        const treatmentFreqMap = {};
        readJson(KEYS.TREATMENT_ITEMS, DEFAULT_TREATMENT_ITEMS).forEach(function(t) {
            treatmentFreqMap[t.id] = t.defaultFrequency || '每日1次';
        });

        return deduped.map(function(plan) {
            const def = defMap[plan.id] || {};
            const defItemsById = {};
            (def.items || []).forEach(function(di) { defItemsById[di.id] = di; });

            const fallbackDtSec = function(v) {
                const s = String(v || formatNow()).trim().replace('T', ' ');
                if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/.test(s)) return s;
                if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}$/.test(s)) return s + ':00';
                return s;
            };
            const fallbackCreator = (plan.updatedBy && plan.updatedBy !== '系统映射') ? plan.updatedBy : '周治疗师';
            const items = (plan.items || []).map(function(it) {
                const defIt = defItemsById[it.id] || {};
                let freq = it.frequency;
                if (!freq) {
                    freq = defIt.frequency || treatmentFreqMap[it.treatmentItemId] || '每日1次';
                }
                const isDis = it.status === 'disabled';
                return Object.assign({}, it, {
                    frequency: freq,
                    defaultTherapistId: it.defaultTherapistId !== undefined ? it.defaultTherapistId : (defIt.defaultTherapistId || ''),
                    defaultTherapistName: it.defaultTherapistName !== undefined ? it.defaultTherapistName : (defIt.defaultTherapistName || ''),
                    startTime: it.startTime ? fallbackDtSec(it.startTime) : (defIt.startTime || fallbackDtSec(plan.confirmedAt || plan.updatedAt)),
                    createdBy: it.createdBy || defIt.createdBy || fallbackCreator,
                    stopTime: isDis ? fallbackDtSec(it.stopTime || defIt.stopTime || plan.updatedAt) : '',
                    stoppedBy: isDis ? (it.stoppedBy || defIt.stoppedBy || fallbackCreator) : ''
                });
            });

            // 若为默认演示计划 PRSP001 且旧缓存尚未包含停用示例或历次变更，平滑补齐
            if (plan.id === 'PRSP001' && def.items) {
                const itemIdSet = new Set(items.map(function(i) { return i.id; }));
                def.items.forEach(function(di) {
                    if (!itemIdSet.has(di.id) && di.status === 'disabled') {
                        items.push(JSON.parse(JSON.stringify(di)));
                    }
                });
            }

            let rawHist = plan.history || [];
            if (plan.id === 'PRSP001' && rawHist.length <= 2 && def.history && def.history.length > 2) {
                rawHist = def.history;
            }
            const hist = rawHist.map(function(h, idx) {
                return {
                    id: h.id || ('HIS_' + plan.id + '_' + idx),
                    action: h.action || (h.updatedBy === '系统映射' ? '自动匹配' : '修改计划'),
                    updatedBy: h.updatedBy || '系统',
                    updatedAt: fallbackDtSec(h.updatedAt || plan.updatedAt),
                    summary: h.summary || ''
                };
            });

            let planStatus = plan.status || 'draft';
            // 若旧缓存中的默认演示计划 PRSP002 尚未人工填写频率，平滑升级为 matching 以便直接体验第 3 步
            if (plan.id === 'PRSP002' && planStatus === 'draft' && items.every(function(it) { return !it.frequency; }) && hist.length <= 1) {
                planStatus = 'matching';
            }

            const normalized = Object.assign({}, plan, {
                status: planStatus,
                mappedAt: plan.mappedAt || def.mappedAt || plan.updatedAt || formatNow(),
                matchedAt: plan.matchedAt !== undefined ? plan.matchedAt : (planStatus !== 'matching' ? (plan.updatedAt || formatNow()) : ''),
                confirmedAt: plan.confirmedAt !== undefined ? plan.confirmedAt : (planStatus === 'confirmed' ? (plan.updatedAt || formatNow()) : ''),
                items: items,
                history: hist
            });
            delete normalized.version;
            return normalized;
        });
    }

    /**
     * 按“每位患者一份最新康复计划”口径，由 ICF-17 评估结果同步/生成 PRSP 康复计划
     */
    function syncPrspFromAssessment(patient, assessment, timepoint, operatorName) {
        if (!patient || !assessment) return null;
        const plans = readJson(KEYS.PRSP_PLANS, []);
        const mappedItems = generateMappedTreatmentItems(assessment.scores);
        const existingIdx = plans.findIndex(function(p) { return p.patientId === patient.id; });
        const nowStr = formatNow();
        const tpLabel = TIMEPOINT_LABELS[timepoint] || '';
        const opName = operatorName || '系统映射';

        if (existingIdx !== -1) {
            const oldPlan = plans[existingIdx];
            const oldItemMap = {};
            const manualItems = [];
            (oldPlan.items || []).forEach(function(item) {
                oldItemMap[item.treatmentItemId] = item;
                if (item.sourceType === 'manual') manualItems.push(item);
            });
            const merged = mappedItems.map(function(m) {
                const prev = oldItemMap[m.treatmentItemId];
                return Object.assign({}, m, {
                    frequency: prev ? (prev.frequency || '') : '',
                    implementation: prev ? (prev.implementation || '') : '',
                    status: prev ? (prev.status || 'active') : 'active'
                });
            }).concat(manualItems);

            oldPlan.assessmentId = assessment.id;
            oldPlan.timepoint = timepoint;
            oldPlan.mappedAt = nowStr;
            oldPlan.items = merged;
            oldPlan.updatedBy = opName;
            oldPlan.updatedAt = nowStr;
            oldPlan.history = oldPlan.history || [];
            oldPlan.history.unshift({
                id: 'HIS_' + Date.now(),
                action: '评估更新',
                updatedBy: opName,
                updatedAt: nowStr,
                summary: `依据 ${tpLabel || 'ICF-17'}评估结果重新匹配汇总，当前共 ${merged.length} 项治疗项目。`
            });
            delete oldPlan.version;
            writeJson(KEYS.PRSP_PLANS, plans);
            return oldPlan;
        }

        const newPlan = {
            id: nextId('PRSP', plans),
            patientId: patient.id,
            assessmentId: assessment.id,
            timepoint: timepoint,
            status: 'matching',
            mappedAt: nowStr,
            matchedAt: '',
            confirmedAt: '',
            updatedBy: '系统映射',
            updatedAt: nowStr,
            items: mappedItems,
            history: [{
                id: 'HIS_' + Date.now(),
                action: '自动匹配',
                updatedBy: '系统映射',
                updatedAt: nowStr,
                summary: `由 ICF-17 ${tpLabel}结果自动映射并去重生成 ${mappedItems.length} 项候选康复项目，待确认匹配项目。`
            }]
        };
        plans.unshift(newPlan);
        writeJson(KEYS.PRSP_PLANS, plans);
        return newPlan;
    }

    /**
     * 渲染初评阶段四步流程时间轴（纳入管理 → 康复评估 → 匹配康复项目 → 生成康复计划）
     * 仅在初评操作步骤且康复计划尚未确认生成时展示
     */
    function renderInitialFlowTimelineHtml(opts) {
        const o = opts || {};
        const patient = o.patient;
        const assessment = o.assessment;
        const plan = o.plan;
        if (!patient) return '';
        if (plan && plan.status === 'confirmed') return '';

        const assessDone = Boolean(assessment && assessment.status === 'submitted');
        const hasPlan = Boolean(plan && Array.isArray(plan.items));
        const isMatchingStep = Boolean(hasPlan && plan.status === 'matching');
        const isDraftStep = Boolean(hasPlan && plan.status === 'draft');
        const activeItems = hasPlan ? plan.items.filter(function(i) { return i.status !== 'disabled'; }) : [];
        const freqFilledCount = activeItems.filter(function(i) { return Boolean(i.frequency); }).length;

        const prog = assessment ? getAssessmentGroupProgress(assessment) : null;
        const srcText = patient.source === 'MANUAL' ? '手动纳入' : 'HIS同步';

        const step1 = {
            state: 'is-done',
            statusText: '已完成',
            meta: `${patient.includedAt || patient.admissionTime || '-'} · ${srcText}`
        };

        let step2;
        if (assessDone) {
            step2 = {
                state: 'is-done',
                statusText: '已完成',
                meta: `${assessment.submittedAt || '-'} · 总分 ${assessment.totalScore || 0} 分`
            };
        } else {
            const pText = prog
                ? `医 ${prog.doctor.filled}/${prog.doctor.total} · 康 ${prog.therapist.filled}/${prog.therapist.total} · 护 ${prog.nurse.filled}/${prog.nurse.total}`
                : '待开始评估';
            step2 = {
                state: 'is-active',
                statusText: '进行中',
                meta: pText
            };
        }

        let step3;
        if (isMatchingStep) {
            step3 = {
                state: 'is-active',
                statusText: '进行中',
                meta: `当前已选 ${activeItems.length} 项，可手动增删调整`
            };
        } else if (isDraftStep) {
            step3 = {
                state: 'is-done',
                statusText: '已完成',
                meta: `${plan.matchedAt || plan.mappedAt || '-'} · 已确认 ${activeItems.length} 项`
            };
        } else {
            step3 = {
                state: 'is-pending',
                statusText: '待进行',
                meta: '评估提交后自动映射，支持手动增删'
            };
        }

        let step4;
        if (isDraftStep) {
            step4 = {
                state: 'is-active',
                statusText: '进行中',
                meta: `已设频率 ${freqFilledCount}/${activeItems.length} 项，待确认生成`
            };
        } else {
            step4 = {
                state: 'is-pending',
                statusText: '待进行',
                meta: '需人工指定执行频率'
            };
        }

        const steps = [
            Object.assign({ num: 1, name: '纳入管理' }, step1),
            Object.assign({ num: 2, name: '康复评估' }, step2),
            Object.assign({ num: 3, name: '匹配康复项目' }, step3),
            Object.assign({ num: 4, name: '生成康复计划' }, step4)
        ];

        const goBtnText = isMatchingStep ? '前往匹配康复项目' : '前往指定频率并生成计划';
        const goPlanBtn = (o.showGoPlanBtn && plan && plan.status !== 'confirmed')
            ? `<button type="button" class="ui-btn ui-btn-primary ui-btn-sm" onclick="window.location.href='prsp_detail.html?planId=${encodeURIComponent(plan.id)}'">${goBtnText}</button>`
            : '';

        return `
            <div class="flow-timeline-card">
                <div class="flow-timeline-head">
                    <span class="flow-timeline-title">初评建档流程进度</span>
                    ${goPlanBtn}
                </div>
                <div class="flow-timeline-steps">
                    ${steps.map(function(s) {
                        const dotContent = s.state === 'is-done' ? '<i class="fas fa-check"></i>' : String(s.num);
                        return `
                            <div class="flow-step ${s.state}">
                                <div class="flow-step-track">
                                    <span class="flow-step-dot">${dotContent}</span>
                                    <span class="flow-step-line"></span>
                                </div>
                                <div class="flow-step-name">
                                    <span>${s.name}</span>
                                    <span class="flow-step-status">${s.statusText}</span>
                                </div>
                                <div class="flow-step-meta">${escapeHtml(s.meta)}</div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    const DEMO_ASSESSMENT_SCORES = {
        b130: 1, b134: 1, b152: 1, b280: 2,
        b455: 2, b620: 0, b710: 2, b730: 2,
        d230: 2, d410: 1, d450: 2, d465: 2,
        d510: 2, d530: 1, d540: 2, d550: 0, d710: 1
    };

    /**
     * 为未提交的评估按需预填演示数据（仅补齐缺失评分、照片与签字，不覆盖已有修改，也不自动提交）
     */
    function prefillAssessmentDemoData(assessment, roleGroupFilter) {
        if (!assessment || assessment.status === 'submitted') return false;
        const icfItems = readJson(KEYS.ICF_ITEMS, DEFAULT_ICF_ITEMS).filter(function(i) { return i.enabled !== false; });
        const targetGroups = roleGroupFilter ? [roleGroupFilter] : ['doctor', 'therapist', 'nurse'];
        const groupLabelMap = { doctor: '医生组', therapist: '康复师组', nurse: '护理组' };
        const gd = ensureAssessmentGroupData(assessment).groupData;
        const nowStr = formatNow();
        let changed = false;

        assessment.scores = assessment.scores || {};
        assessment.itemMeta = assessment.itemMeta || {};

        targetGroups.forEach(function(grpKey) {
            const bucket = gd[grpKey];
            if (!bucket || bucket.submitted) return;

            if (grpKey === 'doctor' && !assessment.gcsScore) {
                assessment.gcsScore = '15';
                changed = true;
            }

            icfItems.forEach(function(item) {
                if (item.roleGroup !== grpKey) return;
                const cur = assessment.scores[item.code];
                if (cur === undefined || cur === null || cur === '') {
                    const demoVal = DEMO_ASSESSMENT_SCORES[item.code] !== undefined ? DEMO_ASSESSMENT_SCORES[item.code] : 1;
                    assessment.scores[item.code] = demoVal;
                    assessment.itemMeta[item.code] = {
                        filledBy: 0,
                        filledByName: '演示预填',
                        roleGroup: grpKey,
                        updatedAt: nowStr
                    };
                    changed = true;
                }
            });

            if (!Array.isArray(bucket.photos) || bucket.photos.length === 0) {
                bucket.photos = [{
                    id: 'PH_DEMO_' + grpKey + '_' + Date.now(),
                    name: `${groupLabelMap[grpKey] || ''}评估示范照片.png`,
                    dataUrl: SAMPLE_PHOTO_DATAURL,
                    uploadedAt: nowStr
                }];
                changed = true;
            }
            if (!bucket.signature) {
                bucket.signature = SAMPLE_SIG_DATAURL;
                changed = true;
            }
        });

        if (changed) {
            assessment.totalScore = calculateAssessmentTotal(assessment.scores);
        }
        return changed;
    }

    function ensureAllPatientsHaveInitialTask() {
        const patients = readJson(KEYS.REHAB_PATIENTS, []);
        const tasks = readJson(KEYS.ASSESSMENT_TASKS, []);
        const assessments = readJson(KEYS.ICF_ASSESSMENTS, []);
        const settings = readJson(KEYS.ICF_SETTINGS, DEFAULT_ICF_SETTINGS);
        const lockHours = Number(settings.lockHours) || 72;
        let changed = false;

        patients.forEach(function(p) {
            if (!p || !p.id || p.manageStatus === 'exited') return;
            const hasInitial = tasks.some(function(t) {
                return t.patientId === p.id && t.timepoint === 'initial';
            });
            if (hasInitial) return;

            const tid = nextId('AT', tasks);
            const aid = nextId('AS', assessments);
            const createdAt = p.includedAt || p.admissionTime || formatNow();
            const deadline = addHoursStr(p.admissionTime || createdAt, lockHours);

            tasks.unshift({
                id: tid,
                patientId: p.id,
                timepoint: 'initial',
                status: 'pending',
                wardName: p.wardName || '',
                createdBy: 2,
                createdByName: p.bedDoctor || p.admissionDoctor || '李医生',
                createdAt: createdAt,
                deadlineAt: deadline,
                delayDays: 0,
                delayReason: '',
                assignees: { doctor: 2, therapist: 4, nurse: 7 },
                acceptedBy: [2],
                assessmentId: aid
            });
            assessments.unshift(ensureAssessmentGroupData({
                id: aid,
                taskId: tid,
                patientId: p.id,
                timepoint: 'initial',
                status: 'draft',
                startedAt: '',
                submittedAt: '',
                gcsScore: p.gcsScore || '',
                acuteDischargeTime: p.acuteDischargeTime || '',
                scores: {},
                itemMeta: {},
                totalScore: 0,
                photos: [],
                videos: [],
                patientSignature: '',
                staffSignatures: {},
                groupData: createEmptyGroupData(),
                modifyLogs: []
            }));
            changed = true;
        });

        if (changed) {
            writeJson(KEYS.ASSESSMENT_TASKS, tasks);
            writeJson(KEYS.ICF_ASSESSMENTS, assessments);
        }
    }

    function getTreatmentShortName(itemIdOrName) {
        if (!itemIdOrName) return '';
        const items = readJson(KEYS.TREATMENT_ITEMS, DEFAULT_TREATMENT_ITEMS);
        const found = items.find(function(i) { return i.id === itemIdOrName || i.name === itemIdOrName; });
        if (found) return found.shortName || String(found.name || '').slice(0, 2);
        return String(itemIdOrName).replace(/(功能训练|治疗|干预|训练|（.*）)/g, '').slice(0, 3) || String(itemIdOrName).slice(0, 2);
    }

    function findNextAvailableSlot(tasks, therapistId, patientId, dateStr, durationMin, preferredShift) {
        const dur = parseInt(durationMin, 10) || 30;
        const ranges = preferredShift === 'afternoon'
            ? [[14 * 60, 17 * 60 + 30], [8 * 60, 12 * 60]]
            : [[8 * 60 + 30, 12 * 60], [14 * 60, 17 * 60 + 30]];

        for (let r = 0; r < ranges.length; r++) {
            const [rStart, rEnd] = ranges[r];
            for (let m = rStart; m + dur <= rEnd; m += 30) {
                const sH = String(Math.floor(m / 60)).padStart(2, '0');
                const sM = String(m % 60).padStart(2, '0');
                const st = sH + ':' + sM;
                const et = addMinutesToTime(st, dur);
                const check = checkScheduleConflict(tasks, {
                    scheduledDate: dateStr,
                    scheduleMode: 'exclusive',
                    shift: m >= 13 * 60 ? 'afternoon' : 'morning',
                    startTime: st,
                    endTime: et,
                    therapistId: therapistId,
                    patientId: patientId,
                    treatmentItemId: ''
                });
                if (!check.hasConflict) {
                    return { startTime: st, endTime: et, shift: m >= 13 * 60 ? 'afternoon' : 'morning' };
                }
            }
        }
        return { startTime: '09:00', endTime: addMinutesToTime('09:00', dur), shift: 'morning' };
    }

    function getPlanItemDefaultTherapist(patientId, treatmentItemId) {
        if (!patientId || !treatmentItemId) return null;
        const plans = readJson(KEYS.PRSP_PLANS, []);
        const plan = plans.find(function(p) { return p && p.patientId === patientId; });
        if (!plan || !Array.isArray(plan.items)) return null;
        const activeMatch = plan.items.find(function(i) {
            return i.status !== 'disabled' && i.treatmentItemId === treatmentItemId && i.defaultTherapistId;
        });
        const item = activeMatch || plan.items.find(function(i) {
            return i.treatmentItemId === treatmentItemId && i.defaultTherapistId;
        });
        if (!item) return null;
        return {
            therapistId: item.defaultTherapistId,
            therapistName: item.defaultTherapistName || ''
        };
    }

    function timeToMinutes(hhmm) {
        if (!hhmm || typeof hhmm !== 'string') return -1;
        const m = hhmm.trim().match(/^(\d{1,2}):(\d{2})$/);
        if (!m) return -1;
        return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    }

    function addMinutesToTime(hhmm, deltaMin) {
        const base = timeToMinutes(hhmm);
        if (base < 0) return '';
        const total = Math.max(0, Math.min(23 * 60 + 59, base + (parseInt(deltaMin, 10) || 30)));
        const h = String(Math.floor(total / 60)).padStart(2, '0');
        const m = String(total % 60).padStart(2, '0');
        return h + ':' + m;
    }

    function getTaskScheduleMode(task) {
        if (!task) return 'exclusive';
        if (task.scheduleMode === 'batch' || task.scheduleMode === 'exclusive') return task.scheduleMode;
        const items = readJson(KEYS.TREATMENT_ITEMS, DEFAULT_TREATMENT_ITEMS);
        const found = items.find(function(i) { return i.id === task.treatmentItemId || i.name === task.treatmentItemName; });
        return (found && found.scheduleMode) || 'exclusive';
    }

    function getTaskShift(task) {
        if (!task) return 'morning';
        if (task.shift === 'morning' || task.shift === 'afternoon') return task.shift;
        if (task.startTime && task.startTime >= '13:00') return 'afternoon';
        return 'morning';
    }

    function formatTaskScheduleText(task) {
        if (!task) return '-';
        const date = task.scheduledDate || (task.scheduledDateTime ? String(task.scheduledDateTime).slice(0, 10) : '');
        const mode = getTaskScheduleMode(task);
        if (mode === 'batch') {
            const shiftLabel = SHIFT_SHORT_LABELS[getTaskShift(task)] || '上午班';
            return (date ? (date + ' ') : '') + shiftLabel + '（一对多）';
        }
        if (task.startTime && task.endTime) {
            return (date ? (date + ' ') : '') + task.startTime + '-' + task.endTime + '（一对一）';
        }
        if (task.scheduledDateTime) return task.scheduledDateTime;
        return date || '-';
    }

    /**
     * 双模式排班冲突校验：
     * - 一对一独占（exclusive）：同一治疗师在同一日期精确时段内不可与另一条一对一独占任务重叠；
     *   同一患者在同一日期精确时段内也不可同时排两条一对一独占任务。
     * - 一对多班次（batch）：同一治疗师在同一班次允许并行接诊多名患者，不报时间重叠冲突；
     *   仅防止“同一患者 + 同一项目 + 同一治疗师 + 同一班次”完全重复排入。
     */
    function checkScheduleConflict(tasks, candidate, ignoreTaskId) {
        const list = (tasks || []).filter(function(t) {
            if (!t || t.status === 'cancelled') return false;
            if (ignoreTaskId && t.id === ignoreTaskId) return false;
            return t.scheduledDate === candidate.scheduledDate;
        });

        const mode = candidate.scheduleMode || 'exclusive';
        if (mode === 'batch') {
            const dup = list.find(function(t) {
                return getTaskScheduleMode(t) === 'batch' &&
                    String(t.therapistId) === String(candidate.therapistId) &&
                    getTaskShift(t) === candidate.shift &&
                    t.patientId === candidate.patientId &&
                    t.treatmentItemId === candidate.treatmentItemId;
            });
            if (dup) {
                return {
                    hasConflict: true,
                    type: 'duplicate_batch',
                    conflictTask: dup,
                    message: `${candidate.scheduledDate} ${SHIFT_SHORT_LABELS[candidate.shift] || ''}该患者已排入相同项目`
                };
            }
            return { hasConflict: false, type: '', conflictTask: null, message: '' };
        }

        const cStart = timeToMinutes(candidate.startTime);
        const cEnd = timeToMinutes(candidate.endTime);
        if (cStart < 0 || cEnd <= cStart) {
            return { hasConflict: true, type: 'invalid_time', conflictTask: null, message: '结束时间必须晚于开始时间' };
        }

        for (let i = 0; i < list.length; i++) {
            const t = list[i];
            if (getTaskScheduleMode(t) !== 'exclusive') continue;
            const tStart = timeToMinutes(t.startTime);
            const tEnd = timeToMinutes(t.endTime);
            if (tStart < 0 || tEnd <= tStart) continue;
            const overlapped = cStart < tEnd && cEnd > tStart;
            if (!overlapped) continue;

            if (String(t.therapistId) === String(candidate.therapistId)) {
                return {
                    hasConflict: true,
                    type: 'therapist_overlap',
                    conflictTask: t,
                    message: `${candidate.scheduledDate} ${t.startTime}-${t.endTime} 治疗师「${t.therapistName}」已被占用（${t.treatmentItemName}）`
                };
            }
            if (t.patientId === candidate.patientId) {
                return {
                    hasConflict: true,
                    type: 'patient_overlap',
                    conflictTask: t,
                    message: `${candidate.scheduledDate} ${t.startTime}-${t.endTime} 该患者已安排「${t.treatmentItemName}」`
                };
            }
        }
        return { hasConflict: false, type: '', conflictTask: null, message: '' };
    }

    function isPatientExited(patient) {
        return Boolean(patient && patient.manageStatus === 'exited');
    }

    function getAllRehabPatients() {
        return readJson(KEYS.REHAB_PATIENTS, []).map(function(p) {
            if (!p.manageStatus) {
                return Object.assign({}, p, { manageStatus: 'managed' });
            }
            return p;
        });
    }

    function getActiveRehabPatients() {
        return getAllRehabPatients().filter(function(p) {
            return !isPatientExited(p);
        });
    }

    function exitPatientManagement(options) {
        const opts = options || {};
        const patients = readJson(KEYS.REHAB_PATIENTS, []);
        const target = patients.find(function(p) { return p.id === opts.patientId; });
        if (!target) return null;
        const actor = opts.actor || getCurrentActor();
        target.manageStatus = 'exited';
        target.exitedAt = formatNow();
        target.exitReason = String(opts.reason || '').trim();
        target.exitRemark = String(opts.remark || '').trim();
        target.exitedBy = (actor && actor.name) || '系统管理员';
        writeJson(KEYS.REHAB_PATIENTS, patients);
        return target;
    }

    function restorePatientManagement(options) {
        const opts = options || {};
        const patients = readJson(KEYS.REHAB_PATIENTS, []);
        const target = patients.find(function(p) { return p.id === opts.patientId; });
        if (!target) return null;
        const actor = opts.actor || getCurrentActor();
        target.manageStatus = 'managed';
        target.exitedAt = '';
        target.exitReason = '';
        target.exitRemark = '';
        target.exitedBy = '';
        target.restoredAt = formatNow();
        target.restoredBy = (actor && actor.name) || '系统管理员';
        writeJson(KEYS.REHAB_PATIENTS, patients);
        return target;
    }

    function resolvePatientByQrCode(rawCode) {
        const text = String(rawCode || '').trim();
        if (!text) return null;
        const all = getAllRehabPatients();
        let token = text;
        if (text.indexOf('PATIENT|') === 0) {
            const parts = text.split('|');
            token = String(parts[1] || '').trim();
        }
        const upper = token.toUpperCase();
        return all.find(function(p) {
            return [p.id, p.inpatientNo, p.visitNo].some(function(v) {
                return v && String(v).trim().toUpperCase() === upper;
            });
        }) || null;
    }

    function normalizeDateTimeSec(val) {
        if (!val) return formatNowSeconds();
        const s = String(val).trim().replace('T', ' ');
        if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/.test(s)) return s;
        if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}$/.test(s)) return s + ':00';
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s + ' 08:00:00';
        return s;
    }

    function calcMinutesBetween(startStr, endStr) {
        const sDt = new Date(String(startStr || '').replace(' ', 'T'));
        const eDt = new Date(String(endStr || '').replace(' ', 'T'));
        if (isNaN(sDt.getTime()) || isNaN(eDt.getTime())) return 1;
        return Math.max(1, Math.round((eDt.getTime() - sDt.getTime()) / 60000));
    }

    function startRehabTaskExecution(options) {
        const opts = options || {};
        const tasks = readJson(KEYS.REHAB_TASKS, []);
        const task = tasks.find(function(t) { return t.id === opts.taskId; });
        if (!task) return { ok: false, message: '未找到对应治疗任务' };
        if (task.status !== 'pending' && task.status !== 'accepted') {
            return { ok: false, message: '该任务当前不是待执行状态' };
        }
        const actor = opts.actor || getCurrentActor();
        const treatments = readJson(KEYS.TREATMENT_ITEMS, []);
        const availableDevices = readJson(KEYS.DEVICES, []).filter(function(d) { return d.status === 'available'; });
        let dev = null;
        if (opts.deviceId) {
            dev = availableDevices.find(function(d) { return d.id === opts.deviceId; }) || null;
        } else {
            const tInfo = treatments.find(function(t) { return t.id === task.treatmentItemId; });
            if (tInfo && tInfo.equipmentType && tInfo.equipmentType !== '无专用设备') {
                dev = availableDevices.find(function(d) { return d.category === tInfo.equipmentType; }) || null;
            }
        }
        const startFull = normalizeDateTimeSec(opts.startTime || formatNowSeconds());
        task.status = 'in_progress';
        task.accepted = true;
        task.actualStartTime = startFull;
        task.deviceId = dev ? dev.id : '';
        task.deviceName = dev ? dev.name : '无专用设备';
        task.startedBy = (actor && actor.name) || '治疗师';
        task.execSource = opts.execSource || 'mobile_scan';
        writeJson(KEYS.REHAB_TASKS, tasks);
        return { ok: true, task: task };
    }

    function finishRehabTaskExecution(options) {
        const opts = options || {};
        const tasks = readJson(KEYS.REHAB_TASKS, []);
        const task = tasks.find(function(t) { return t.id === opts.taskId; });
        if (!task) return { ok: false, message: '未找到对应治疗任务' };
        if (task.status !== 'in_progress') {
            return { ok: false, message: '该任务当前不是执行中状态' };
        }
        const actor = opts.actor || getCurrentActor();
        const endFull = normalizeDateTimeSec(opts.endTime || formatNowSeconds());
        const startFull = normalizeDateTimeSec(task.actualStartTime || endFull);
        const durationMin = calcMinutesBetween(startFull, endFull);
        const execDate = endFull.slice(0, 10);
        const nowSec = formatNowSeconds();

        const treatments = readJson(KEYS.TREATMENT_ITEMS, []);
        const records = readJson(KEYS.EXECUTION_RECORDS, []);
        const bills = readJson(KEYS.BILLING_LEDGER, []);
        const dispatches = readJson(KEYS.DISPATCH_ORDERS, []);
        const plans = readJson(KEYS.PRSP_PLANS, []);

        const tInfo = treatments.find(function(t) { return t.id === task.treatmentItemId; });
        const unitPrice = tInfo ? (Number(tInfo.price) || 0) : 0;
        const quantity = 1;
        const amount = quantity * unitPrice;
        const dispatch = dispatches.find(function(d) { return d.id === task.dispatchId; });
        const patPlan = plans.find(function(p) { return p.patientId === task.patientId; });
        const planNo = (dispatch && dispatch.prspId) || (patPlan && patPlan.id) || '-';
        const execDept = (actor && actor.department) || '康复部';
        const execSource = opts.execSource || task.execSource || 'mobile_scan';

        task.status = 'completed';
        task.actualEndTime = endFull;
        task.effectNote = String(opts.effectNote || '').trim() || '扫码完成本次康复训练，患者耐受良好。';
        task.execSource = execSource;

        const execId = nextId('EX', records);
        const execRecord = {
            id: execId,
            planNo: planNo,
            taskId: task.id,
            dispatchId: task.dispatchId || '',
            patientId: task.patientId,
            treatmentItemId: task.treatmentItemId,
            treatmentItemName: task.treatmentItemName,
            therapistId: actor.id,
            therapistName: actor.name,
            execDate: execDate,
            startDateTime: startFull,
            endDateTime: endFull,
            startTime: startFull.slice(11),
            endTime: endFull.slice(11),
            durationMin: durationMin,
            deviceId: task.deviceId || '',
            deviceName: task.deviceName || '无专用设备',
            quantity: quantity,
            unitPrice: unitPrice,
            amount: amount,
            note: task.effectNote,
            patientSignature: '',
            status: 'completed',
            execSource: execSource,
            createdAt: nowSec
        };
        records.unshift(execRecord);

        const billRecord = {
            id: nextId('BL', bills),
            billingNo: 'KF-BILL-' + String(Date.now()).slice(-9),
            planNo: planNo,
            executionId: execId,
            patientId: task.patientId,
            treatmentItemId: task.treatmentItemId,
            treatmentItemName: task.treatmentItemName,
            hisItemCode: tInfo ? (tInfo.hisItemCode || '') : '',
            therapistId: actor.id,
            therapistName: actor.name,
            execDept: execDept,
            quantity: quantity,
            unitPrice: unitPrice,
            amount: amount,
            scheduledDate: task.scheduledDate || execDate,
            billingDate: execDate,
            billingDateTime: nowSec,
            operatedAt: nowSec,
            sourceType: task.sourceType || 'PRSP_LOCAL',
            hisOrderId: task.hisOrderId || '',
            hisSyncStatus: 'LOCAL_ONLY',
            hisBillNo: '',
            status: 'active',
            voidReason: '',
            voidedAt: '',
            createdAt: nowSec
        };
        bills.unshift(billRecord);

        writeJson(KEYS.REHAB_TASKS, tasks);
        writeJson(KEYS.EXECUTION_RECORDS, records);
        writeJson(KEYS.BILLING_LEDGER, bills);

        return { ok: true, task: task, record: execRecord, bill: billRecord };
    }

    function updateExecutionRecordNote(execId, noteText) {
        const note = String(noteText || '').trim();
        if (!execId || !note) return false;
        const records = readJson(KEYS.EXECUTION_RECORDS, []);
        const rec = records.find(function(r) { return r.id === execId; });
        if (!rec) return false;
        rec.note = note;
        writeJson(KEYS.EXECUTION_RECORDS, records);

        if (rec.taskId) {
            const tasks = readJson(KEYS.REHAB_TASKS, []);
            const task = tasks.find(function(t) { return t.id === rec.taskId; });
            if (task) {
                task.effectNote = note;
                writeJson(KEYS.REHAB_TASKS, tasks);
            }
        }
        return true;
    }

    function nextId(prefix, list) {
        let maxNum = 0;
        (list || []).forEach(function(item) {
            const str = String(item.id || '');
            const m = str.match(/(\d+)$/);
            if (m) {
                const n = parseInt(m[1], 10);
                if (n > maxNum) maxNum = n;
            }
        });
        return prefix + String(maxNum + 1).padStart(3, '0');
    }

    ensureInitialized();

    window.RehabStore = {
        KEYS: KEYS,
        GROUP_LABELS: GROUP_LABELS,
        LEVEL_LABELS: LEVEL_LABELS,
        TIMEPOINT_LABELS: TIMEPOINT_LABELS,
        MANAGE_STATUS_LABELS: MANAGE_STATUS_LABELS,
        EXEC_SOURCE_LABELS: EXEC_SOURCE_LABELS,
        PATIENT_EXIT_REASONS: PATIENT_EXIT_REASONS,
        FREQUENCY_OPTIONS: FREQUENCY_OPTIONS,
        SCHEDULE_MODE_LABELS: SCHEDULE_MODE_LABELS,
        SHIFT_LABELS: SHIFT_LABELS,
        SHIFT_SHORT_LABELS: SHIFT_SHORT_LABELS,
        EXCLUSIVE_TIME_SLOTS: EXCLUSIVE_TIME_SLOTS,
        MAPPING_OPERATOR_LABELS: MAPPING_OPERATOR_LABELS,
        MAPPING_OPERATOR_OPTIONS: MAPPING_OPERATOR_OPTIONS,
        SPECIAL_SCALE_DEFS: SPECIAL_SCALE_DEFS,
        DEFAULT_QUALIFIER_CRITERIA: DEFAULT_QUALIFIER_CRITERIA,
        DEFAULT_ADMISSION_DEPTS: DEFAULT_ADMISSION_DEPTS,
        DEFAULT_ADMISSION_WARDS: DEFAULT_ADMISSION_WARDS,
        SAMPLE_PHOTO_DATAURL: SAMPLE_PHOTO_DATAURL,
        SAMPLE_SIG_DATAURL: SAMPLE_SIG_DATAURL,
        read: function(key, fallback) { return readJson(key, fallback || []); },
        write: writeJson,
        resetAllDemoData: resetAllDemoData,
        formatNow: formatNow,
        formatNowSeconds: formatNowSeconds,
        formatToday: formatToday,
        formatCurrency: formatCurrency,
        addHoursStr: addHoursStr,
        addDaysStr: addDaysStr,
        escapeHtml: escapeHtml,
        nextId: nextId,
        isPatientExited: isPatientExited,
        getAllRehabPatients: getAllRehabPatients,
        getActiveRehabPatients: getActiveRehabPatients,
        exitPatientManagement: exitPatientManagement,
        restorePatientManagement: restorePatientManagement,
        resolvePatientByQrCode: resolvePatientByQrCode,
        startRehabTaskExecution: startRehabTaskExecution,
        finishRehabTaskExecution: finishRehabTaskExecution,
        updateExecutionRecordNote: updateExecutionRecordNote,
        ensureTodayDemoRehabTasks: ensureTodayDemoRehabTasks,
        nextInpatientNo: nextInpatientNo,
        getAdmissionDeptOptions: getAdmissionDeptOptions,
        getAdmissionWardOptions: getAdmissionWardOptions,
        getRoles: getRoles,
        getStaffList: getStaffList,
        getStaffRoleProfile: getStaffRoleProfile,
        getCurrentActor: getCurrentActor,
        setCurrentActor: setCurrentActor,
        checkModifyPermission: checkModifyPermission,
        pushNotification: pushNotification,
        getNotificationsForActor: getNotificationsForActor,
        markNotificationRead: markNotificationRead,
        markAllNotificationsRead: markAllNotificationsRead,
        calculateAssessmentTotal: calculateAssessmentTotal,
        calculateImprovementRate: calculateImprovementRate,
        matchMappingRule: matchMappingRule,
        formatMappingCondition: formatMappingCondition,
        generateMappedTreatmentItems: generateMappedTreatmentItems,
        syncPrspFromAssessment: syncPrspFromAssessment,
        renderInitialFlowTimelineHtml: renderInitialFlowTimelineHtml,
        createAssessmentTask: createAssessmentTask,
        delayUnlockAssessmentTask: delayUnlockAssessmentTask,
        ensureAssessmentGroupData: ensureAssessmentGroupData,
        getAssessmentGroupProgress: getAssessmentGroupProgress,
        prefillAssessmentDemoData: prefillAssessmentDemoData,
        evaluateSpecialScale: evaluateSpecialScale,
        getHoursUntilDeadline: getHoursUntilDeadline,
        addMinutesToTime: addMinutesToTime,
        getTaskScheduleMode: getTaskScheduleMode,
        getTaskShift: getTaskShift,
        formatTaskScheduleText: formatTaskScheduleText,
        checkScheduleConflict: checkScheduleConflict,
        getPlanItemDefaultTherapist: getPlanItemDefaultTherapist,
        getTreatmentShortName: getTreatmentShortName,
        findNextAvailableSlot: findNextAvailableSlot
    };
})(window);
