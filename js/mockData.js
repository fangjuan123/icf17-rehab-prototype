/**
 * 康复管理系统 - Mock数据管理
 * 用于集中管理系统的模拟数据，确保数据的一致性
 */

// Mock数据配置
const mockDataConfig = {
    // 患者数据
    patients: [
        {
            id: 'P2023001',
            name: '张三',
            gender: 'male',
            age: 45,
            phone: '13800138001',
            idCard: '110101197901012345',
            address: '北京市海淀区中关村南路50号',
            diagnosisType: '骨科',
            mainDiagnosis: '腰椎间盘突出症',
            admissionDate: '2023-10-15',
            status: 'active',
            department: '骨科',
            insurance: '医保',
            doctor: '王主任',
            admissionDoctor: '李医生',
            diagnosis: '腰椎间盘突出症',
            clinicalDiagnosis: '腰椎间盘突出伴椎管狭窄',
            history: '患者因腰痛伴右下肢放射痛2月余入院。',
            treatmentPlan: '牵引+理疗+康复训练',
            treatmentGoal: '缓解疼痛，改善功能',
            bedNumber: '101',
            birth: '1979-01-01'
        },
        {
            id: 'P2023002',
            name: '李四',
            gender: 'male',
            age: 52,
            phone: '13800138002',
            idCard: '110101197002023456',
            address: '北京市朝阳区建国路88号',
            diagnosisType: '神经科',
            mainDiagnosis: '脑卒中后遗症',
            admissionDate: '2023-10-18',
            status: 'active',
            department: '神经科',
            insurance: '自费',
            doctor: '赵主任',
            admissionDoctor: '王医生',
            diagnosis: '脑卒中后遗症',
            clinicalDiagnosis: '左侧肢体偏瘫',
            history: '患者因脑卒中后遗症致左侧肢体无力半年。',
            treatmentPlan: '作业治疗+运动训练',
            treatmentGoal: '恢复日常生活能力',
            bedNumber: '102',
            birth: '1970-02-02'
        },
        {
            id: 'P2023003',
            name: '王五',
            gender: 'male',
            age: 38,
            phone: '13800138003',
            idCard: '110101198503034567',
            address: '北京市西城区西长安街100号',
            diagnosisType: '骨科',
            mainDiagnosis: '颈椎病',
            admissionDate: '2023-10-20',
            status: 'active',
            department: '骨科',
            insurance: '医保',
            doctor: '刘主任',
            admissionDoctor: '张医生',
            diagnosis: '颈椎病',
            clinicalDiagnosis: '颈椎间盘突出',
            history: '因颈部疼痛伴右上肢麻木1月入院。',
            treatmentPlan: '牵引+理疗',
            treatmentGoal: '缓解症状，恢复颈部活动',
            bedNumber: '103',
            birth: '1985-03-03'
        },
        {
            id: 'P2023004',
            name: '赵六',
            gender: 'male',
            age: 62,
            phone: '13800138004',
            idCard: '110101196004045678',
            address: '北京市丰台区丰台路200号',
            diagnosisType: '呼吸科',
            mainDiagnosis: '慢性阻塞性肺疾病',
            admissionDate: '2023-10-21',
            status: 'active',
            department: '呼吸科',
            insurance: '医保',
            doctor: '孙主任',
            admissionDoctor: '周医生',
            diagnosis: '慢性阻塞性肺疾病',
            clinicalDiagnosis: 'COPD急性加重',
            history: '反复咳嗽、气喘3年，加重1周。',
            treatmentPlan: '呼吸训练+药物治疗',
            treatmentGoal: '改善呼吸功能',
            bedNumber: '104',
            birth: '1960-04-04'
        },
        {
            id: 'P2023005',
            name: '钱七',
            gender: 'female',
            age: 28,
            phone: '13800138005',
            idCard: '110101199505056789',
            address: '北京市海淀区清华园1号',
            diagnosisType: '神经科',
            mainDiagnosis: '面神经炎',
            admissionDate: '2023-10-25',
            status: 'active',
            department: '神经科',
            insurance: '自费',
            doctor: '吴主任',
            admissionDoctor: '郑医生',
            diagnosis: '面神经炎',
            clinicalDiagnosis: '右侧面神经麻痹',
            history: '右侧面部无力2周。',
            treatmentPlan: '面肌训练+理疗',
            treatmentGoal: '恢复面部表情功能',
            bedNumber: '105',
            birth: '1995-05-05'
        }
    ],
    
    // 患者治疗项目数据
    patientTreatments: [
        {
            id: 'PT00001',
            patientId: 'P2023001',
            treatmentItemId: 'TI00001',
            treatmentName: '牵引治疗',
            startDate: '2023-10-16',
            endDate: '2023-10-30',
            frequency: '每日一次',
            doctorId: 'D001',
            doctorName: '张医生',
            note: '腰椎间盘突出症，需要进行牵引治疗以缓解症状。'
        },
        {
            id: 'PT00002',
            patientId: 'P2023002',
            treatmentItemId: 'TI00003',
            treatmentName: '作业治疗',
            startDate: '2023-10-19',
            endDate: '2023-11-19',
            frequency: '每周三次',
            doctorId: 'D003',
            doctorName: '王医生',
            note: '脑卒中后遗症患者，需要进行作业治疗以恢复日常生活能力。'
        },
        {
            id: 'PT00003',
            patientId: 'P2023003',
            treatmentItemId: 'TI00002',
            treatmentName: '中频电治疗',
            startDate: '2023-10-21',
            endDate: '2023-11-05',
            frequency: '每日一次',
            doctorId: 'D002',
            doctorName: '李医生',
            note: '颈椎病患者，使用中频电治疗缓解肌肉痉挛和疼痛。'
        },
        {
            id: 'PT00004',
            patientId: 'P2023004',
            treatmentItemId: 'TI00004',
            treatmentName: '呼吸功能训练',
            startDate: '2023-10-22',
            endDate: '2023-11-22',
            frequency: '每日两次',
            doctorId: 'D004',
            doctorName: '赵医生',
            note: 'COPD患者，需要进行呼吸功能训练以改善肺功能。'
        },
        {
            id: 'PT00005',
            patientId: 'P2023005',
            treatmentItemId: 'TI00005',
            treatmentName: '面肌训练',
            startDate: '2023-10-26',
            endDate: '2023-11-10',
            frequency: '每日三次',
            doctorId: 'D005',
            doctorName: '钱医生',
            note: '面神经炎患者，进行面肌训练帮助恢复面部肌肉功能。'
        }
    ],
    
    // 治疗记录数据
    treatments: [
        {
            id: 'T00001',
            patientId: 'P2023001',
            patientName: '张三',
            treatmentType: '运动治疗',
            doctorId: 'D001',
            doctorName: '张医生',
            date: '2023-11-13',
            startTime: '09:00',
            endTime: '10:00',
            status: 'completed',
            compliance: 'good',
            effect: 'good',
            painScore: 3,
            functionScore: 7,
            note: '患者在屈膝训练中表现良好，能够完成全部规定动作。髋关节屈伸活动仍有受限，需进一步加强。',
            nextPlan: '继续进行髋关节活动度训练，增加强度。'
        },
        {
            id: 'T00002',
            patientId: 'P2023002',
            patientName: '李四',
            treatmentType: '物理治疗',
            doctorId: 'D002',
            doctorName: '李医生',
            date: '2023-11-13',
            startTime: '10:30',
            endTime: '11:30',
            status: 'completed',
            compliance: 'excellent',
            effect: 'excellent',
            painScore: 2,
            functionScore: 8,
            note: '应用低频电治疗左侧肢体，患者反应良好，肌张力有所降低，手指活动度有明显改善。',
            nextPlan: '下次继续低频电治疗，并增加手功能训练。'
        },
        {
            id: 'T00003',
            patientId: 'P2023003',
            patientName: '王五',
            treatmentType: '作业治疗',
            doctorId: 'D003',
            doctorName: '王医生',
            date: '2023-11-14',
            startTime: '08:30',
            endTime: '09:30',
            status: 'planned',
            compliance: '',
            effect: '',
            painScore: '',
            functionScore: '',
            note: '',
            nextPlan: ''
        },
        {
            id: 'T00004',
            patientId: 'P2023004',
            patientName: '赵六',
            treatmentType: '物理治疗',
            doctorId: 'D002',
            doctorName: '李医生',
            date: '2023-11-16',
            startTime: '09:00',
            endTime: '10:00',
            status: 'planned',
            compliance: '',
            effect: '',
            painScore: '',
            functionScore: '',
            note: '',
            nextPlan: ''
        },
        {
            id: 'T00005',
            patientId: 'P2023005',
            patientName: '钱七',
            treatmentType: '运动治疗',
            doctorId: 'D001',
            doctorName: '张医生',
            date: '2023-11-14',
            startTime: '14:30',
            endTime: '15:30',
            status: 'processing',
            compliance: 'fair',
            effect: 'fair',
            painScore: 5,
            functionScore: 6,
            note: '患者进行胸廓扩张运动，呼吸功能有所改善，但耐力仍较差。',
            nextPlan: '增加呼吸肌训练，并增加耐力训练。'
        }
    ],
    
    // 排班数据
    schedules: [
        {
            id: 'S00001',
            patientId: 'P2023001',
            patientName: '张三',
            treatmentItemId: 'TI00001',
            treatmentName: '牵引治疗',
            equipmentType: '牵引设备',
            doctorId: 'D001',
            doctorName: '张医生',
            date: '2023-11-14',
            startTime: '09:00',
            endTime: '10:00',
            status: 'confirmed',
            note: '患者腰椎间盘突出症复查，继续牵引治疗。'
        },
        {
            id: 'S00002',
            patientId: 'P2023002',
            patientName: '李四',
            treatmentItemId: 'TI00003',
            treatmentName: '作业治疗',
            equipmentType: '作业训练设备',
            doctorId: 'D003',
            doctorName: '王医生',
            date: '2023-11-14',
            startTime: '10:30',
            endTime: '11:30',
            status: 'confirmed',
            note: '脑卒中患者手功能训练。'
        },
        {
            id: 'S00003',
            patientId: 'P2023003',
            patientName: '王五',
            treatmentItemId: 'TI00002',
            treatmentName: '中频电治疗',
            equipmentType: '电疗设备',
            doctorId: 'D002',
            doctorName: '李医生',
            date: '2023-11-15',
            startTime: '14:00',
            endTime: '15:00',
            status: 'pending',
            note: '患者颈椎病治疗，使用中频电缓解疼痛。'
        },
        {
            id: 'S00004',
            patientId: 'P2023004',
            patientName: '赵六',
            treatmentItemId: 'TI00004',
            treatmentName: '呼吸功能训练',
            equipmentType: '呼吸训练设备',
            doctorId: 'D004',
            doctorName: '赵医生',
            date: '2023-11-16',
            startTime: '09:30',
            endTime: '10:30',
            status: 'pending',
            note: 'COPD患者呼吸功能训练。'
        },
        {
            id: 'S00005',
            patientId: 'P2023005',
            patientName: '钱七',
            treatmentItemId: 'TI00005',
            treatmentName: '面肌训练',
            equipmentType: '作业训练设备',
            doctorId: 'D005',
            doctorName: '钱医生',
            date: '2023-11-16',
            startTime: '11:00',
            endTime: '12:00',
            status: 'pending',
            note: '面神经炎患者面肌训练。'
        }
    ],
    
    // 医生数据
    doctors: [
        {
            id: 'D001',
            name: '张医生',
            title: '主任医师',
            department: '康复医学科',
            speciality: '运动治疗',
            phone: '13900001111',
            status: 'active'
        },
        {
            id: 'D002',
            name: '李医生',
            title: '副主任医师',
            department: '康复医学科',
            speciality: '物理治疗',
            phone: '13900002222',
            status: 'active'
        },
        {
            id: 'D003',
            name: '王医生',
            title: '主治医师',
            department: '康复医学科',
            speciality: '作业治疗',
            phone: '13900003333',
            status: 'active'
        },
        {
            id: 'D004',
            name: '赵医生',
            title: '主治医师',
            department: '康复医学科',
            speciality: '呼吸康复',
            phone: '13900004444',
            status: 'active'
        },
        {
            id: 'D005',
            name: '钱医生',
            title: '住院医师',
            department: '康复医学科',
            speciality: '神经康复',
            phone: '13900005555',
            status: 'active'
        }
    ],
    
    // 治疗项目数据
    treatmentItems: [
        {
            id: 'TI00001',
            name: '牵引治疗',
            code: 'QY001',
            category: '物理治疗',
            description: '使用牵引设备对患者进行牵引治疗，主要用于椎间盘突出、颈椎病等疾病的治疗。',
            equipmentType: 'EQ001',
            equipmentName: '牵引设备',
            duration: 30,
            price: 80,
            status: 'active'
        },
        {
            id: 'TI00002',
            name: '中频电治疗',
            code: 'ZPD001',
            category: '物理治疗',
            description: '使用中频电治疗仪进行治疗，适用于各种疼痛、肌肉痉挛等症状。',
            equipmentType: 'EQ002',
            equipmentName: '电疗设备',
            duration: 20,
            price: 60,
            status: 'active'
        },
        {
            id: 'TI00003',
            name: '作业治疗',
            code: 'ZY001',
            category: '作业治疗',
            description: '通过有目的的活动训练，提高患者日常生活活动能力和工作能力。',
            equipmentType: 'EQ003',
            equipmentName: '作业训练设备',
            duration: 45,
            price: 100,
            status: 'active'
        },
        {
            id: 'TI00004',
            name: '呼吸功能训练',
            code: 'HX001',
            category: '运动治疗',
            description: '针对呼吸系统疾病患者，进行呼吸肌训练、呼吸操等训练。',
            equipmentType: 'EQ004',
            equipmentName: '呼吸训练设备',
            duration: 30,
            price: 70,
            status: 'active'
        },
        {
            id: 'TI00005',
            name: '面肌训练',
            code: 'MJ001',
            category: '作业治疗',
            description: '针对面神经麻痹患者，进行面部肌肉功能训练。',
            equipmentType: 'EQ003',
            equipmentName: '作业训练设备',
            duration: 30,
            price: 80,
            status: 'active'
        }
    ],
    
    // 设备大类数据
    equipmentTypes: [
        {
            id: 'EQ001',
            name: '牵引设备',
            type: '物理治疗设备',
            code: 'QY',
            description: '用于各种牵引治疗的设备',
            status: 'active'
        },
        {
            id: 'EQ002',
            name: '电疗设备',
            type: '物理治疗设备',
            code: 'DL',
            description: '用于各种电疗的设备，包括低频、中频、高频电疗设备',
            status: 'active'
        },
        {
            id: 'EQ003',
            name: '作业训练设备',
            type: '作业治疗设备',
            code: 'ZY',
            description: '用于作业治疗的各种训练设备',
            status: 'active'
        },
        {
            id: 'EQ004',
            name: '呼吸训练设备',
            type: '呼吸康复设备',
            code: 'HX',
            description: '用于呼吸功能训练的设备',
            status: 'active'
        },
        {
            id: 'EQ005',
            name: '步行训练设备',
            type: '运动治疗设备',
            code: 'BX',
            description: '用于步行训练的设备，如平行杠、步态训练台等',
            status: 'active'
        }
    ],
    
    // 设备明细数据
    equipments: [
        {
            id: 'QY001',
            name: '腰椎牵引床',
            typeId: 'EQ001',
            typeName: '牵引设备',
            model: 'YQX-100',
            purchaseDate: '2022-01-15',
            warrantyPeriod: '24',
            maintenanceCycle: '3',
            lastMaintenanceDate: '2023-06-15',
            nextMaintenanceDate: '2023-09-15',
            status: 'normal'
        },
        {
            id: 'QY002',
            name: '颈椎牵引器',
            typeId: 'EQ001',
            typeName: '牵引设备',
            model: 'JQX-50',
            purchaseDate: '2022-03-10',
            warrantyPeriod: '24',
            maintenanceCycle: '3',
            lastMaintenanceDate: '2023-06-20',
            nextMaintenanceDate: '2023-09-20',
            status: 'normal'
        },
        {
            id: 'DL001',
            name: '中频电治疗仪',
            typeId: 'EQ002',
            typeName: '电疗设备',
            model: 'ZP-100A',
            purchaseDate: '2022-02-05',
            warrantyPeriod: '24',
            maintenanceCycle: '3',
            lastMaintenanceDate: '2023-05-10',
            nextMaintenanceDate: '2023-08-10',
            status: 'maintenance'
        },
        {
            id: 'DL002',
            name: '低频电治疗仪',
            typeId: 'EQ002',
            typeName: '电疗设备',
            model: 'DP-50B',
            purchaseDate: '2022-04-20',
            warrantyPeriod: '24',
            maintenanceCycle: '3',
            lastMaintenanceDate: '2023-07-15',
            nextMaintenanceDate: '2023-10-15',
            status: 'normal'
        },
        {
            id: 'ZY001',
            name: '上肢功能训练器',
            typeId: 'EQ003',
            typeName: '作业训练设备',
            model: 'SZ-200',
            purchaseDate: '2022-01-30',
            warrantyPeriod: '24',
            maintenanceCycle: '6',
            lastMaintenanceDate: '2023-01-30',
            nextMaintenanceDate: '2023-07-30',
            status: 'normal'
        },
        {
            id: 'ZY002',
            name: '手功能训练器',
            typeId: 'EQ003',
            typeName: '作业训练设备',
            model: 'SF-100',
            purchaseDate: '2022-05-15',
            warrantyPeriod: '24',
            maintenanceCycle: '6',
            lastMaintenanceDate: '2023-05-15',
            nextMaintenanceDate: '2023-11-15',
            status: 'normal'
        },
        {
            id: 'HX001',
            name: '呼吸训练器',
            typeId: 'EQ004',
            typeName: '呼吸训练设备',
            model: 'HX-100',
            purchaseDate: '2022-03-25',
            warrantyPeriod: '12',
            maintenanceCycle: '3',
            lastMaintenanceDate: '2023-06-25',
            nextMaintenanceDate: '2023-09-25',
            status: 'normal'
        },
        {
            id: 'BX001',
            name: '步行训练平台',
            typeId: 'EQ005',
            typeName: '步行训练设备',
            model: 'BX-300',
            purchaseDate: '2022-02-28',
            warrantyPeriod: '36',
            maintenanceCycle: '6',
            lastMaintenanceDate: '2023-02-28',
            nextMaintenanceDate: '2023-08-28',
            status: 'normal'
        }
    ],
    
    // 用户数据
    users: [
        {
            id: 'U001',
            username: 'admin',
            name: '管理员',
            password: 'admin123', // 实际生产环境应使用加密密码
            role: 'admin',
            department: '信息科',
            phone: '13811112222',
            email: 'admin@hospital.com',
            status: 'active'
        },
        {
            id: 'U002',
            username: 'doctor1',
            name: '张医生',
            password: 'doctor123', // 实际生产环境应使用加密密码
            role: 'doctor',
            department: '康复医学科',
            phone: '13900001111',
            email: 'doctor1@hospital.com',
            status: 'active'
        },
        {
            id: 'U003',
            username: 'therapist1',
            name: '李治疗师',
            password: 'therapist123', // 实际生产环境应使用加密密码
            role: 'therapist',
            department: '康复医学科',
            phone: '13900003333',
            email: 'therapist1@hospital.com',
            status: 'active'
        },
        {
            id: 'U004',
            username: 'nurse1',
            name: '王护士',
            password: 'nurse123', // 实际生产环境应使用加密密码
            role: 'nurse',
            department: '康复医学科',
            phone: '13900004444',
            email: 'nurse1@hospital.com',
            status: 'active'
        }
    ],
    
    // 角色数据
    roles: [
        {
            id: 'R001',
            name: '管理员',
            code: 'admin',
            description: '系统管理员，拥有所有权限',
            permissions: ['all'],
            status: 'active'
        },
        {
            id: 'R002',
            name: '医生',
            code: 'doctor',
            description: '康复科医生，负责患者诊断和治疗方案的制定',
            permissions: ['patient:read', 'patient:write', 'treatment:read', 'treatment:write', 'schedule:read', 'schedule:write'],
            status: 'active'
        },
        {
            id: 'R003',
            name: '治疗师',
            code: 'therapist',
            description: '康复治疗师，负责执行治疗方案',
            permissions: ['patient:read', 'treatment:read', 'treatment:write', 'schedule:read'],
            status: 'active'
        },
        {
            id: 'R004',
            name: '护士',
            code: 'nurse',
            description: '康复科护士，负责患者基本护理',
            permissions: ['patient:read', 'treatment:read', 'schedule:read'],
            status: 'active'
        }
    ]
};

/**
 * 初始化Mock数据
 * 检查本地存储中是否已有数据，如没有则初始化
 */
function initMockData() {
    // 遍历所有数据类型
    Object.keys(mockDataConfig).forEach(key => {
        // 检查本地存储中是否已存在该数据
        const existingData = getData(key);
        if (!existingData) {
            // 如果不存在，则保存初始数据
            saveData(key, mockDataConfig[key]);
            console.log(`初始化${key}数据完成`);
        }
    });
    console.log('系统Mock数据初始化完成');
}

/**
 * 重置Mock数据
 * 清空当前数据并重新初始化
 */
function resetMockData() {
    // 遍历所有数据类型
    Object.keys(mockDataConfig).forEach(key => {
        // 保存初始数据，覆盖已有数据
        saveData(key, mockDataConfig[key]);
        console.log(`重置${key}数据完成`);
    });
    console.log('系统Mock数据重置完成');
}

/**
 * 生成下一个ID
 * @param {string} prefix - ID前缀
 * @param {Array} dataArray - 数据数组
 * @param {number} padLength - ID数字部分的长度
 * @returns {string} 新ID
 */
function generateNextId(prefix, dataArray, padLength = 5) {
    // 找出当前最大ID
    let maxId = 0;
    dataArray.forEach(item => {
        const idNumber = parseInt(item.id.replace(prefix, ''));
        if (idNumber > maxId) {
            maxId = idNumber;
        }
    });
    
    // 生成新ID
    const nextId = maxId + 1;
    return prefix + String(nextId).padStart(padLength, '0');
}

// 在页面加载完成后初始化Mock数据
document.addEventListener('DOMContentLoaded', function() {
    initMockData();
}); 