/**
 * 电子病历与评估单模板引擎（原型演示层）
 * 提供：
 * 1. 患者基本信息字段映射与自动带入
 * 2. 安全表达式与公式求值（支持 SUM / AVG / MIN / MAX / ROUND / ABS / IF / REF 跨模板引用）
 * 3. 类 Word 自由排版模板的本地持久化存储与 3 套开箱演示模板（含跨模板计算闭环）
 */
(function(window) {
    const STORAGE_KEYS = {
        VERSION: 'rehab_emr_version',
        TEMPLATES: 'rehab_emr_templates',
        RECORDS: 'rehab_emr_records'
    };
    const EMR_VERSION = 'v1_20261213_01';

    const TEMPLATE_CATEGORIES = [
        '综合病历',
        '功能评估',
        '风险评估',
        '护理文书'
    ];

    const PATIENT_FIELDS = [
        { key: 'name', label: '姓名' },
        { key: 'gender', label: '性别' },
        { key: 'age', label: '年龄', suffix: '岁' },
        { key: 'visitNo', label: '住院号' },
        { key: 'wardName', label: '病区' },
        { key: 'deptName', label: '科室' },
        { key: 'bedNo', label: '床号' },
        { key: 'admissionTime', label: '入院时间' },
        { key: 'mainDiagnosis', label: '入院主诊断' },
        { key: 'attendingDoctor', label: '主管医生' },
        { key: 'insuranceType', label: '医保类型' },
        { key: 'phone', label: '联系电话' }
    ];

    const CONTROL_TYPES = [
        { type: 'text', label: '文本填空', icon: 'fas fa-font' },
        { type: 'textarea', label: '多行文本', icon: 'fas fa-align-left' },
        { type: 'number', label: '数值输入', icon: 'fas fa-hashtag' },
        { type: 'radio', label: '单选/评分', icon: 'fas fa-dot-circle' },
        { type: 'checkbox', label: '多选框', icon: 'fas fa-check-square' },
        { type: 'select', label: '下拉选择', icon: 'fas fa-caret-square-down' },
        { type: 'date', label: '日期选择', icon: 'fas fa-calendar-alt' },
        { type: 'formula', label: '计算公式', icon: 'fas fa-calculator' },
        { type: 'cross_ref', label: '跨模板引用', icon: 'fas fa-link' },
        { type: 'signature', label: '签字域', icon: 'fas fa-pen-nib' }
    ];

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function encodeAttr(obj) {
        return escapeHtml(JSON.stringify(obj || {}));
    }

    function decodeAttr(str) {
        if (!str) return {};
        try {
            return JSON.parse(str);
        } catch (e) {
            return {};
        }
    }

    function createFieldChipHtml(cfg) {
        const safeCfg = Object.assign({
            type: 'text',
            key: 'field_' + Math.random().toString(36).slice(2, 6),
            label: '字段',
            placeholder: '',
            unit: '',
            options: [],
            formula: '',
            refTemplateCode: '',
            refFieldKey: '',
            patientKey: ''
        }, cfg || {});

        let displayText = safeCfg.label || safeCfg.key;
        let typeTag = '';
        if (safeCfg.type === 'patient') {
            typeTag = '患者';
            displayText = safeCfg.label || safeCfg.patientKey;
        } else if (safeCfg.type === 'formula') {
            typeTag = '公式';
            displayText = safeCfg.label || safeCfg.key;
        } else if (safeCfg.type === 'cross_ref') {
            typeTag = '跨表';
            displayText = safeCfg.label || (safeCfg.refTemplateCode + '.' + safeCfg.refFieldKey);
        } else if (safeCfg.type === 'radio') {
            typeTag = '单选';
        } else if (safeCfg.type === 'checkbox') {
            typeTag = '多选';
        } else if (safeCfg.type === 'select') {
            typeTag = '下拉';
        } else if (safeCfg.type === 'number') {
            typeTag = '数值';
        } else if (safeCfg.type === 'date') {
            typeTag = '日期';
        } else if (safeCfg.type === 'textarea') {
            typeTag = '多行';
        } else if (safeCfg.type === 'signature') {
            typeTag = '签字';
        } else {
            typeTag = '文本';
        }

        const isBlock = safeCfg.type === 'textarea';
        const tagName = isBlock ? 'div' : 'span';
        return `<${tagName} class="emr-field-chip is-type-${escapeHtml(safeCfg.type)}" contenteditable="false" data-emr-field="${encodeAttr(safeCfg)}"><span class="emr-chip-kind">${escapeHtml(typeTag)}</span><span class="emr-chip-label">${escapeHtml(displayText)}</span></${tagName}>`;
    }

    function buildBarthelTemplateHtml() {
        const pf = function(key, label) {
            return createFieldChipHtml({ type: 'patient', key: 'patient_' + key, patientKey: key, label: label });
        };
        const radioRow = function(idx, key, label, opts) {
            return `<tr>
                <td style="text-align:center;width:48px;">${idx}</td>
                <td style="width:130px;font-weight:500;">${label}</td>
                <td>${createFieldChipHtml({ type: 'radio', key: key, label: label, options: opts })}</td>
            </tr>`;
        };
        return `
            <h2 style="text-align:center;margin:0 0 12px 0;font-size:20px;">Barthel 指数日常生活活动能力评估单</h2>
            <table class="emr-table">
                <tbody>
                    <tr>
                        <td style="width:12%;background:#f7f8fa;">姓名</td>
                        <td style="width:21%;">${pf('name', '姓名')}</td>
                        <td style="width:12%;background:#f7f8fa;">性别 / 年龄</td>
                        <td style="width:21%;">${pf('gender', '性别')} / ${pf('age', '年龄')}</td>
                        <td style="width:12%;background:#f7f8fa;">住院号</td>
                        <td style="width:22%;">${pf('visitNo', '住院号')}</td>
                    </tr>
                    <tr>
                        <td style="background:#f7f8fa;">病区 / 床号</td>
                        <td>${pf('wardName', '病区')} ${pf('bedNo', '床号')}</td>
                        <td style="background:#f7f8fa;">评估日期</td>
                        <td>${createFieldChipHtml({ type: 'date', key: 'eval_date', label: '评估日期' })}</td>
                        <td style="background:#f7f8fa;">主管医生</td>
                        <td>${pf('attendingDoctor', '主管医生')}</td>
                    </tr>
                    <tr>
                        <td style="background:#f7f8fa;">入院主诊断</td>
                        <td colspan="5">${pf('mainDiagnosis', '入院主诊断')}</td>
                    </tr>
                </tbody>
            </table>
            <p style="margin:12px 0 6px 0;font-weight:600;">一、评定条目</p>
            <table class="emr-table">
                <thead>
                    <tr>
                        <th style="width:48px;text-align:center;">序号</th>
                        <th style="width:130px;">项目</th>
                        <th>评定选项与分值</th>
                    </tr>
                </thead>
                <tbody>
                    ${radioRow(1, 'feeding', '进食', [
                        { label: '完全独立', score: 10 },
                        { label: '需部分帮助', score: 5 },
                        { label: '完全依赖', score: 0 }
                    ])}
                    ${radioRow(2, 'bathing', '洗澡', [
                        { label: '独立完成', score: 5 },
                        { label: '需协助', score: 0 }
                    ])}
                    ${radioRow(3, 'grooming', '修饰', [
                        { label: '独立完成', score: 5 },
                        { label: '需协助', score: 0 }
                    ])}
                    ${radioRow(4, 'dressing', '穿衣', [
                        { label: '完全独立', score: 10 },
                        { label: '需部分帮助', score: 5 },
                        { label: '完全依赖', score: 0 }
                    ])}
                    ${radioRow(5, 'bowels', '控制大便', [
                        { label: '可控制', score: 10 },
                        { label: '偶有失禁', score: 5 },
                        { label: '失禁', score: 0 }
                    ])}
                    ${radioRow(6, 'bladder', '控制小便', [
                        { label: '可控制', score: 10 },
                        { label: '偶有失禁', score: 5 },
                        { label: '失禁', score: 0 }
                    ])}
                    ${radioRow(7, 'toilet', '如厕', [
                        { label: '完全独立', score: 10 },
                        { label: '需部分帮助', score: 5 },
                        { label: '完全依赖', score: 0 }
                    ])}
                    ${radioRow(8, 'transfer', '床椅转移', [
                        { label: '完全独立', score: 15 },
                        { label: '需少量帮助', score: 10 },
                        { label: '需大量帮助', score: 5 },
                        { label: '完全依赖', score: 0 }
                    ])}
                    ${radioRow(9, 'mobility', '平地行走', [
                        { label: '独立步行45m', score: 15 },
                        { label: '需1人辅助步行', score: 10 },
                        { label: '独立操纵轮椅', score: 5 },
                        { label: '不能移动', score: 0 }
                    ])}
                    ${radioRow(10, 'stairs', '上下楼梯', [
                        { label: '完全独立', score: 10 },
                        { label: '需帮助', score: 5 },
                        { label: '不能完成', score: 0 }
                    ])}
                </tbody>
            </table>
            <p style="margin:12px 0 6px 0;font-weight:600;">二、自动评定结论</p>
            <table class="emr-table">
                <tbody>
                    <tr>
                        <td style="width:18%;background:#f7f8fa;">Barthel 总分</td>
                        <td style="width:32%;">${createFieldChipHtml({
                            type: 'formula',
                            key: 'total_score',
                            label: 'Barthel总分',
                            unit: '分',
                            formula: 'SUM(feeding, bathing, grooming, dressing, bowels, bladder, toilet, transfer, mobility, stairs)'
                        })}</td>
                        <td style="width:18%;background:#f7f8fa;">自理能力等级</td>
                        <td style="width:32%;">${createFieldChipHtml({
                            type: 'formula',
                            key: 'adl_level',
                            label: '自理能力等级',
                            formula: 'IF(total_score == 100, "无需依赖", IF(total_score >= 61, "轻度依赖", IF(total_score >= 41, "中度依赖", "重度依赖")))'
                        })}</td>
                    </tr>
                    <tr>
                        <td style="background:#f7f8fa;">评估备注</td>
                        <td colspan="3">${createFieldChipHtml({ type: 'textarea', key: 'remark', label: '评估备注', placeholder: '请输入补充说明' })}</td>
                    </tr>
                </tbody>
            </table>
            <p style="margin:16px 0 0 0;text-align:right;">评估人签字：${createFieldChipHtml({ type: 'signature', key: 'evaluator_sign', label: '评估人签字' })}</p>
        `.trim();
    }

    function buildFallRiskTemplateHtml() {
        const pf = function(key, label) {
            return createFieldChipHtml({ type: 'patient', key: 'patient_' + key, patientKey: key, label: label });
        };
        const radioRow = function(idx, key, label, opts) {
            return `<tr>
                <td style="text-align:center;width:48px;">${idx}</td>
                <td style="width:150px;font-weight:500;">${label}</td>
                <td>${createFieldChipHtml({ type: 'radio', key: key, label: label, options: opts })}</td>
            </tr>`;
        };
        return `
            <h2 style="text-align:center;margin:0 0 12px 0;font-size:20px;">老年人跌倒风险评估单（Morse）</h2>
            <table class="emr-table">
                <tbody>
                    <tr>
                        <td style="width:12%;background:#f7f8fa;">姓名</td>
                        <td style="width:21%;">${pf('name', '姓名')}</td>
                        <td style="width:12%;background:#f7f8fa;">性别 / 年龄</td>
                        <td style="width:21%;">${pf('gender', '性别')} / ${pf('age', '年龄')}</td>
                        <td style="width:12%;background:#f7f8fa;">住院号</td>
                        <td style="width:22%;">${pf('visitNo', '住院号')}</td>
                    </tr>
                    <tr>
                        <td style="background:#f7f8fa;">病区 / 床号</td>
                        <td>${pf('wardName', '病区')} ${pf('bedNo', '床号')}</td>
                        <td style="background:#f7f8fa;">评估日期</td>
                        <td>${createFieldChipHtml({ type: 'date', key: 'eval_date', label: '评估日期' })}</td>
                        <td style="background:#f7f8fa;">入院主诊断</td>
                        <td>${pf('mainDiagnosis', '入院主诊断')}</td>
                    </tr>
                </tbody>
            </table>
            <p style="margin:12px 0 6px 0;font-weight:600;">一、跌倒危险因素评定</p>
            <table class="emr-table">
                <thead>
                    <tr>
                        <th style="width:48px;text-align:center;">序号</th>
                        <th style="width:150px;">评估项</th>
                        <th>选项与分值</th>
                    </tr>
                </thead>
                <tbody>
                    ${radioRow(1, 'fall_history', '近3个月跌倒史', [
                        { label: '无', score: 0 },
                        { label: '有', score: 25 }
                    ])}
                    ${radioRow(2, 'secondary_diag', '多于一个医学诊断', [
                        { label: '无', score: 0 },
                        { label: '有', score: 15 }
                    ])}
                    ${radioRow(3, 'ambulatory_aid', '行走辅助工具', [
                        { label: '卧床休息/护士协助', score: 0 },
                        { label: '拐杖/助行器/手杖', score: 15 },
                        { label: '扶家具行走', score: 30 }
                    ])}
                    ${radioRow(4, 'iv_therapy', '静脉输液或置管', [
                        { label: '无', score: 0 },
                        { label: '有', score: 20 }
                    ])}
                    ${radioRow(5, 'gait', '步态情况', [
                        { label: '正常/卧床/轮椅', score: 0 },
                        { label: '乏力', score: 10 },
                        { label: '失调或不稳', score: 20 }
                    ])}
                    ${radioRow(6, 'mental_status', '认知与自知力', [
                        { label: '了解自身能力', score: 0 },
                        { label: '忘记自身限制', score: 15 }
                    ])}
                </tbody>
            </table>
            <p style="margin:12px 0 6px 0;font-weight:600;">二、风险等级与防护措施</p>
            <table class="emr-table">
                <tbody>
                    <tr>
                        <td style="width:18%;background:#f7f8fa;">跌倒风险总分</td>
                        <td style="width:32%;">${createFieldChipHtml({
                            type: 'formula',
                            key: 'fall_total',
                            label: '跌倒风险总分',
                            unit: '分',
                            formula: 'SUM(fall_history, secondary_diag, ambulatory_aid, iv_therapy, gait, mental_status)'
                        })}</td>
                        <td style="width:18%;background:#f7f8fa;">风险等级</td>
                        <td style="width:32%;">${createFieldChipHtml({
                            type: 'formula',
                            key: 'fall_level',
                            label: '跌倒风险等级',
                            formula: 'IF(fall_total >= 45, "高风险", IF(fall_total >= 25, "中风险", "低风险"))'
                        })}</td>
                    </tr>
                    <tr>
                        <td style="background:#f7f8fa;">防护措施</td>
                        <td colspan="3">${createFieldChipHtml({
                            type: 'checkbox',
                            key: 'measures',
                            label: '防护措施',
                            options: [
                                { label: '床头悬挂防跌倒标识', score: 0 },
                                { label: '夜间拉起双侧床栏', score: 0 },
                                { label: '如厕及下床专人陪护', score: 0 },
                                { label: '指导穿防滑鞋并清除地面障碍', score: 0 }
                            ]
                        })}</td>
                    </tr>
                </tbody>
            </table>
            <p style="margin:16px 0 0 0;text-align:right;">评估护士签字：${createFieldChipHtml({ type: 'signature', key: 'nurse_sign', label: '评估护士签字' })}</p>
        `.trim();
    }

    function buildComprehensiveEmrHtml() {
        const pf = function(key, label) {
            return createFieldChipHtml({ type: 'patient', key: 'patient_' + key, patientKey: key, label: label });
        };
        return `
            <h2 style="text-align:center;margin:0 0 12px 0;font-size:20px;">老年综合康复评估病历</h2>
            <table class="emr-table">
                <tbody>
                    <tr>
                        <td style="width:12%;background:#f7f8fa;">姓名</td>
                        <td style="width:21%;">${pf('name', '姓名')}</td>
                        <td style="width:12%;background:#f7f8fa;">性别 / 年龄</td>
                        <td style="width:21%;">${pf('gender', '性别')} / ${pf('age', '年龄')}</td>
                        <td style="width:12%;background:#f7f8fa;">住院号</td>
                        <td style="width:22%;">${pf('visitNo', '住院号')}</td>
                    </tr>
                    <tr>
                        <td style="background:#f7f8fa;">病区 / 床号</td>
                        <td>${pf('wardName', '病区')} ${pf('bedNo', '床号')}</td>
                        <td style="background:#f7f8fa;">入院时间</td>
                        <td>${pf('admissionTime', '入院时间')}</td>
                        <td style="background:#f7f8fa;">医保类型</td>
                        <td>${pf('insuranceType', '医保类型')}</td>
                    </tr>
                    <tr>
                        <td style="background:#f7f8fa;">入院主诊断</td>
                        <td colspan="3">${pf('mainDiagnosis', '入院主诊断')}</td>
                        <td style="background:#f7f8fa;">记录日期</td>
                        <td>${createFieldChipHtml({ type: 'date', key: 'record_date', label: '记录日期' })}</td>
                    </tr>
                </tbody>
            </table>

            <p style="margin:14px 0 6px 0;font-weight:600;">一、主诉与简要病史</p>
            <p style="margin:0 0 8px 0;line-height:1.9;">主诉：${createFieldChipHtml({ type: 'text', key: 'chief_complaint', label: '主诉', placeholder: '如：左侧肢体活动不利伴步态不稳2周' })}。</p>
            <p style="margin:0 0 8px 0;line-height:1.9;">现病史与既往史：${createFieldChipHtml({ type: 'textarea', key: 'history_present', label: '现病史', placeholder: '请描述发病经过、既往慢病史及当前康复诉求' })}</p>

            <p style="margin:14px 0 6px 0;font-weight:600;">二、一般体征与营养指数（单表自动计算）</p>
            <p style="margin:0 0 8px 0;line-height:2;">
                身高：${createFieldChipHtml({ type: 'number', key: 'height_cm', label: '身高', unit: 'cm', placeholder: '如 168' })} &nbsp;&nbsp;
                体重：${createFieldChipHtml({ type: 'number', key: 'weight_kg', label: '体重', unit: 'kg', placeholder: '如 64' })} &nbsp;&nbsp;
                BMI 指数：${createFieldChipHtml({
                    type: 'formula',
                    key: 'bmi_val',
                    label: 'BMI指数',
                    unit: 'kg/m²',
                    formula: 'IF(height_cm > 0, ROUND(weight_kg / ((height_cm / 100) * (height_cm / 100)), 1), 0)'
                })} &nbsp;&nbsp;
                体型判定：${createFieldChipHtml({
                    type: 'formula',
                    key: 'bmi_level',
                    label: '体型判定',
                    formula: 'IF(bmi_val <= 0, "-", IF(bmi_val < 18.5, "偏瘦", IF(bmi_val < 24, "正常", IF(bmi_val < 28, "超重", "肥胖"))))'
                })}
            </p>

            <p style="margin:14px 0 6px 0;font-weight:600;">三、专项量表引用与跨模板综合评估</p>
            <table class="emr-table">
                <tbody>
                    <tr>
                        <td style="width:24%;background:#f7f8fa;">引用 Barthel 指数总分</td>
                        <td style="width:26%;">${createFieldChipHtml({
                            type: 'cross_ref',
                            key: 'ref_barthel_score',
                            label: 'Barthel总分',
                            unit: '分',
                            refTemplateCode: 'TPL_BARTHEL',
                            refFieldKey: 'total_score'
                        })}</td>
                        <td style="width:24%;background:#f7f8fa;">引用 Barthel 自理等级</td>
                        <td style="width:26%;">${createFieldChipHtml({
                            type: 'cross_ref',
                            key: 'ref_barthel_level',
                            label: 'Barthel自理等级',
                            refTemplateCode: 'TPL_BARTHEL',
                            refFieldKey: 'adl_level'
                        })}</td>
                    </tr>
                    <tr>
                        <td style="background:#f7f8fa;">引用 Morse 跌倒总分</td>
                        <td>${createFieldChipHtml({
                            type: 'cross_ref',
                            key: 'ref_fall_score',
                            label: 'Morse跌倒总分',
                            unit: '分',
                            refTemplateCode: 'TPL_FALL',
                            refFieldKey: 'fall_total'
                        })}</td>
                        <td style="background:#f7f8fa;">引用跌倒风险等级</td>
                        <td>${createFieldChipHtml({
                            type: 'cross_ref',
                            key: 'ref_fall_level',
                            label: '跌倒风险等级',
                            refTemplateCode: 'TPL_FALL',
                            refFieldKey: 'fall_level'
                        })}</td>
                    </tr>
                    <tr>
                        <td style="background:#f7f8fa;">跨模板综合功能安全指数</td>
                        <td>${createFieldChipHtml({
                            type: 'formula',
                            key: 'composite_index',
                            label: '综合功能安全指数',
                            unit: '分',
                            formula: 'ROUND(REF("TPL_BARTHEL", "total_score") * 0.6 + MAX(0, 100 - REF("TPL_FALL", "fall_total")) * 0.4, 1)'
                        })}</td>
                        <td style="background:#f7f8fa;">跨模板综合照护分级</td>
                        <td>${createFieldChipHtml({
                            type: 'formula',
                            key: 'care_grade',
                            label: '综合照护分级',
                            formula: 'IF(composite_index >= 75, "一级常规康复照护", IF(composite_index >= 50, "二级重点辅助照护", "三级高危强化监护"))'
                        })}</td>
                    </tr>
                </tbody>
            </table>

            <p style="margin:14px 0 6px 0;font-weight:600;">四、康复处理与干预建议</p>
            <p style="margin:0 0 8px 0;">康复介入重点：${createFieldChipHtml({
                type: 'select',
                key: 'rehab_focus',
                label: '康复介入重点',
                options: [
                    { label: '运动与步行功能重建', score: 0 },
                    { label: '日常生活自理能力训练', score: 0 },
                    { label: '防跌倒平衡与安全照护', score: 0 },
                    { label: '心肺与综合慢病康复', score: 0 }
                ]
            })}</p>
            <p style="margin:0 0 8px 0;">综合处置意见：${createFieldChipHtml({ type: 'textarea', key: 'rehab_plan_note', label: '综合处置意见', placeholder: '结合上述跨模板评分结果，书写阶段康复目标与注意事项' })}</p>

            <p style="margin:16px 0 0 0;text-align:right;">
                主管医生：${pf('attendingDoctor', '主管医生')} &nbsp;&nbsp;&nbsp;&nbsp;
                医师签字：${createFieldChipHtml({ type: 'signature', key: 'doctor_sign', label: '医师签字' })}
            </p>
        `.trim();
    }

    function getDefaultTemplates() {
        const now = window.RehabStore ? RehabStore.formatNow() : '2026-12-13 09:00';
        return [
            {
                id: 'EMRT001',
                code: 'TPL_BARTHEL',
                name: 'Barthel 指数日常生活活动能力评估单',
                category: '功能评估',
                version: 'V1.0',
                status: 'active',
                updatedBy: '陈管理员',
                updatedAt: now,
                contentHtml: buildBarthelTemplateHtml()
            },
            {
                id: 'EMRT002',
                code: 'TPL_FALL',
                name: '老年人跌倒风险评估单（Morse）',
                category: '风险评估',
                version: 'V1.0',
                status: 'active',
                updatedBy: '赵护长',
                updatedAt: now,
                contentHtml: buildFallRiskTemplateHtml()
            },
            {
                id: 'EMRT003',
                code: 'TPL_CGA',
                name: '老年综合康复评估病历（跨模板联动）',
                category: '综合病历',
                version: 'V1.0',
                status: 'active',
                updatedBy: '张主任',
                updatedAt: now,
                contentHtml: buildComprehensiveEmrHtml()
            }
        ];
    }

    function getDefaultRecords() {
        const today = window.RehabStore ? RehabStore.formatToday() : '2026-12-13';
        const now = window.RehabStore ? RehabStore.formatNow() : '2026-12-13 10:20';
        return [
            {
                id: 'EMRR001',
                patientId: 'RP001',
                patientName: '王建国',
                visitNo: '10100001',
                wardName: '康复一病区',
                bedNo: '101床',
                templateId: 'EMRT001',
                templateCode: 'TPL_BARTHEL',
                templateName: 'Barthel 指数日常生活活动能力评估单',
                templateVersion: 'V1.0',
                category: '功能评估',
                timepoint: '初评',
                status: 'submitted',
                createdBy: '周治疗师',
                createdAt: now,
                updatedAt: now,
                values: {
                    eval_date: today,
                    feeding: { label: '需部分帮助', score: 5 },
                    bathing: { label: '需协助', score: 0 },
                    grooming: { label: '独立完成', score: 5 },
                    dressing: { label: '需部分帮助', score: 5 },
                    bowels: { label: '可控制', score: 10 },
                    bladder: { label: '偶有失禁', score: 5 },
                    toilet: { label: '需部分帮助', score: 5 },
                    transfer: { label: '需少量帮助', score: 10 },
                    mobility: { label: '需1人辅助步行', score: 10 },
                    stairs: { label: '不能完成', score: 0 },
                    total_score: 55,
                    adl_level: '中度依赖',
                    remark: '左侧偏瘫恢复期，上下楼梯及洗澡需家属或治疗师协助。',
                    evaluator_sign: '周治疗师'
                },
                computed: {
                    total_score: 55,
                    adl_level: '中度依赖'
                },
                summaryScore: '55分 / 中度依赖',
                contentHtmlSnapshot: buildBarthelTemplateHtml()
            },
            {
                id: 'EMRR002',
                patientId: 'RP001',
                patientName: '王建国',
                visitNo: '10100001',
                wardName: '康复一病区',
                bedNo: '101床',
                templateId: 'EMRT002',
                templateCode: 'TPL_FALL',
                templateName: '老年人跌倒风险评估单（Morse）',
                templateVersion: 'V1.0',
                category: '风险评估',
                timepoint: '初评',
                status: 'submitted',
                createdBy: '吴护士',
                createdAt: now,
                updatedAt: now,
                values: {
                    eval_date: today,
                    fall_history: { label: '无', score: 0 },
                    secondary_diag: { label: '有', score: 15 },
                    ambulatory_aid: { label: '拐杖/助行器/手杖', score: 15 },
                    iv_therapy: { label: '无', score: 0 },
                    gait: { label: '失调或不稳', score: 20 },
                    mental_status: { label: '了解自身能力', score: 0 },
                    fall_total: 50,
                    fall_level: '高风险',
                    measures: ['床头悬挂防跌倒标识', '夜间拉起双侧床栏', '如厕及下床专人陪护'],
                    nurse_sign: '吴护士'
                },
                computed: {
                    fall_total: 50,
                    fall_level: '高风险'
                },
                summaryScore: '50分 / 高风险',
                contentHtmlSnapshot: buildFallRiskTemplateHtml()
            }
        ];
    }

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            return JSON.parse(raw);
        } catch (e) {
            return fallback;
        }
    }

    function writeJson(key, val) {
        localStorage.setItem(key, JSON.stringify(val));
    }

    function ensureInitialized() {
        const ver = localStorage.getItem(STORAGE_KEYS.VERSION);
        if (ver !== EMR_VERSION) {
            if (!localStorage.getItem(STORAGE_KEYS.TEMPLATES)) {
                writeJson(STORAGE_KEYS.TEMPLATES, getDefaultTemplates());
            } else {
                const existing = readJson(STORAGE_KEYS.TEMPLATES, []);
                const defaults = getDefaultTemplates();
                const map = {};
                existing.forEach(function(item) { map[item.code] = true; });
                defaults.forEach(function(d) {
                    if (!map[d.code]) existing.push(d);
                });
                writeJson(STORAGE_KEYS.TEMPLATES, existing);
            }
            if (!localStorage.getItem(STORAGE_KEYS.RECORDS)) {
                writeJson(STORAGE_KEYS.RECORDS, getDefaultRecords());
            }
            localStorage.setItem(STORAGE_KEYS.VERSION, EMR_VERSION);
        }
    }

    function getTemplates() {
        ensureInitialized();
        return readJson(STORAGE_KEYS.TEMPLATES, []);
    }

    function saveTemplates(list) {
        writeJson(STORAGE_KEYS.TEMPLATES, list || []);
    }

    function getTemplateById(id) {
        return getTemplates().find(function(t) { return t.id === id; }) || null;
    }

    function getTemplateByCode(code) {
        return getTemplates().find(function(t) { return t.code === code; }) || null;
    }

    function getRecords() {
        ensureInitialized();
        return readJson(STORAGE_KEYS.RECORDS, []);
    }

    function saveRecords(list) {
        writeJson(STORAGE_KEYS.RECORDS, list || []);
    }

    function getRecordById(id) {
        return getRecords().find(function(r) { return r.id === id; }) || null;
    }

    function extractFieldsFromHtml(html) {
        const div = document.createElement('div');
        div.innerHTML = html || '';
        const list = [];
        div.querySelectorAll('[data-emr-field]').forEach(function(el) {
            const cfg = decodeAttr(el.getAttribute('data-emr-field'));
            if (cfg && cfg.key) list.push(cfg);
        });
        return list;
    }

    function getPatientFieldValue(patient, patientKey) {
        if (!patient) return '';
        const def = PATIENT_FIELDS.find(function(f) { return f.key === patientKey; });
        const raw = patient[patientKey];
        if (raw == null || raw === '') return '-';
        return def && def.suffix ? (String(raw) + def.suffix) : String(raw);
    }

    function resolveCrossRef(patientId, templateCode, fieldKey, excludeRecordId) {
        if (!patientId || !templateCode || !fieldKey) {
            return { found: false, value: '', numValue: 0, record: null };
        }
        const records = getRecords().filter(function(r) {
            if (r.patientId !== patientId) return false;
            if (r.templateCode !== templateCode) return false;
            if (excludeRecordId && r.id === excludeRecordId) return false;
            return true;
        }).sort(function(a, b) {
            if (a.status === 'submitted' && b.status !== 'submitted') return -1;
            if (b.status === 'submitted' && a.status !== 'submitted') return 1;
            return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
        });

        const latest = records[0];
        if (!latest) {
            return { found: false, value: '', numValue: 0, record: null };
        }
        let val = latest.computed && latest.computed[fieldKey] !== undefined
            ? latest.computed[fieldKey]
            : (latest.values ? latest.values[fieldKey] : undefined);
        if (val && typeof val === 'object' && val.score !== undefined) {
            val = val.score;
        }
        const num = parseFloat(val);
        return {
            found: val !== undefined && val !== '',
            value: val === undefined ? '' : val,
            numValue: isNaN(num) ? 0 : num,
            record: latest
        };
    }

    /**
     * 安全递归下降公式解析器（无 eval / Function）
     * 支持：数字、字符串("..."/'...')、标识符、+ - * /、> >= < <= == !=、&& ||、!、括号
     * 支持函数：SUM, AVG, MIN, MAX, ROUND, ABS, IF, REF("tplCode", "fieldKey")
     */
    function tokenizeFormula(expr) {
        const tokens = [];
        let i = 0;
        const len = expr.length;
        while (i < len) {
            const ch = expr[i];
            if (/\s/.test(ch)) {
                i++;
                continue;
            }
            if (ch === '"' || ch === "'") {
                const quote = ch;
                let str = '';
                i++;
                while (i < len && expr[i] !== quote) {
                    if (expr[i] === '\\' && i + 1 < len) {
                        str += expr[i + 1];
                        i += 2;
                    } else {
                        str += expr[i++];
                    }
                }
                i++; // skip closing quote
                tokens.push({ type: 'string', value: str });
                continue;
            }
            if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < len && /[0-9]/.test(expr[i + 1]))) {
                let numStr = '';
                while (i < len && /[0-9.]/.test(expr[i])) {
                    numStr += expr[i++];
                }
                tokens.push({ type: 'number', value: parseFloat(numStr) });
                continue;
            }
            if (/[a-zA-Z_\u4e00-\u9fa5]/.test(ch)) {
                let id = '';
                while (i < len && /[a-zA-Z0-9_.\u4e00-\u9fa5]/.test(expr[i])) {
                    id += expr[i++];
                }
                tokens.push({ type: 'ident', value: id });
                continue;
            }
            const two = expr.slice(i, i + 2);
            if (['>=', '<=', '==', '!=', '&&', '||'].indexOf(two) !== -1) {
                tokens.push({ type: 'op', value: two });
                i += 2;
                continue;
            }
            if ('+-*/><(),!'.indexOf(ch) !== -1) {
                tokens.push({ type: 'op', value: ch });
                i++;
                continue;
            }
            i++;
        }
        return tokens;
    }

    function toNum(v) {
        if (typeof v === 'number') return isNaN(v) ? 0 : v;
        if (typeof v === 'boolean') return v ? 1 : 0;
        const n = parseFloat(v);
        return isNaN(n) ? 0 : n;
    }

    function evaluateFormula(expression, context) {
        if (!expression || !String(expression).trim()) return '';
        const ctx = context || {};
        const vars = ctx.vars || {};
        const refFn = ctx.ref || function() { return 0; };
        const tokens = tokenizeFormula(String(expression).trim());
        let pos = 0;

        function peek() { return tokens[pos]; }
        function consume() { return tokens[pos++]; }

        function parseOr() {
            let left = parseAnd();
            while (peek() && peek().type === 'op' && peek().value === '||') {
                consume();
                const right = parseAnd();
                left = Boolean(left) || Boolean(right);
            }
            return left;
        }

        function parseAnd() {
            let left = parseCompare();
            while (peek() && peek().type === 'op' && peek().value === '&&') {
                consume();
                const right = parseCompare();
                left = Boolean(left) && Boolean(right);
            }
            return left;
        }

        function parseCompare() {
            let left = parseAddSub();
            while (peek() && peek().type === 'op' && ['>', '>=', '<', '<=', '==', '!='].indexOf(peek().value) !== -1) {
                const op = consume().value;
                const right = parseAddSub();
                if (op === '>') left = toNum(left) > toNum(right);
                else if (op === '>=') left = toNum(left) >= toNum(right);
                else if (op === '<') left = toNum(left) < toNum(right);
                else if (op === '<=') left = toNum(left) <= toNum(right);
                else if (op === '==') left = String(left) === String(right) || (!isNaN(parseFloat(left)) && !isNaN(parseFloat(right)) && toNum(left) === toNum(right));
                else if (op === '!=') left = String(left) !== String(right);
            }
            return left;
        }

        function parseAddSub() {
            let left = parseMulDiv();
            while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
                const op = consume().value;
                const right = parseMulDiv();
                if (op === '+') {
                    if (typeof left === 'string' || typeof right === 'string') {
                        if (isNaN(parseFloat(left)) || isNaN(parseFloat(right))) {
                            left = String(left) + String(right);
                        } else {
                            left = toNum(left) + toNum(right);
                        }
                    } else {
                        left = toNum(left) + toNum(right);
                    }
                } else {
                    left = toNum(left) - toNum(right);
                }
            }
            return left;
        }

        function parseMulDiv() {
            let left = parseUnary();
            while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
                const op = consume().value;
                const right = parseUnary();
                if (op === '*') left = toNum(left) * toNum(right);
                else left = toNum(right) === 0 ? 0 : (toNum(left) / toNum(right));
            }
            return left;
        }

        function parseUnary() {
            if (peek() && peek().type === 'op' && peek().value === '-') {
                consume();
                return -toNum(parseUnary());
            }
            if (peek() && peek().type === 'op' && peek().value === '+') {
                consume();
                return toNum(parseUnary());
            }
            if (peek() && peek().type === 'op' && peek().value === '!') {
                consume();
                return !parseUnary();
            }
            return parsePrimary();
        }

        function parsePrimary() {
            const tk = peek();
            if (!tk) return 0;
            if (tk.type === 'number') {
                consume();
                return tk.value;
            }
            if (tk.type === 'string') {
                consume();
                return tk.value;
            }
            if (tk.type === 'op' && tk.value === '(') {
                consume();
                const val = parseOr();
                if (peek() && peek().type === 'op' && peek().value === ')') consume();
                return val;
            }
            if (tk.type === 'ident') {
                consume();
                const name = tk.value;
                if (peek() && peek().type === 'op' && peek().value === '(') {
                    consume(); // '('
                    const args = [];
                    while (peek() && !(peek().type === 'op' && peek().value === ')')) {
                        args.push(parseOr());
                        if (peek() && peek().type === 'op' && peek().value === ',') {
                            consume();
                        } else {
                            break;
                        }
                    }
                    if (peek() && peek().type === 'op' && peek().value === ')') consume();
                    return callFunc(name.toUpperCase(), args);
                }
                if (name === 'true' || name === 'TRUE') return true;
                if (name === 'false' || name === 'FALSE') return false;
                return vars[name] !== undefined ? vars[name] : 0;
            }
            return 0;
        }

        function callFunc(fn, args) {
            if (fn === 'SUM') {
                return args.reduce(function(acc, v) { return acc + toNum(v); }, 0);
            }
            if (fn === 'AVG') {
                if (!args.length) return 0;
                return args.reduce(function(acc, v) { return acc + toNum(v); }, 0) / args.length;
            }
            if (fn === 'MIN') {
                if (!args.length) return 0;
                return Math.min.apply(null, args.map(toNum));
            }
            if (fn === 'MAX') {
                if (!args.length) return 0;
                return Math.max.apply(null, args.map(toNum));
            }
            if (fn === 'ABS') {
                return Math.abs(toNum(args[0]));
            }
            if (fn === 'ROUND') {
                const n = toNum(args[0]);
                const digits = args.length > 1 ? Math.max(0, Math.min(6, parseInt(args[1], 10) || 0)) : 0;
                const factor = Math.pow(10, digits);
                return Math.round(n * factor) / factor;
            }
            if (fn === 'IF') {
                return args[0] ? (args[1] !== undefined ? args[1] : '') : (args[2] !== undefined ? args[2] : '');
            }
            if (fn === 'REF') {
                return refFn(String(args[0] || ''), String(args[1] || ''));
            }
            return 0;
        }

        try {
            const result = parseOr();
            if (typeof result === 'number' && !isFinite(result)) return 0;
            return result;
        } catch (e) {
            return '公式错误';
        }
    }

    function nextId(prefix, list) {
        let maxNum = 0;
        (list || []).forEach(function(item) {
            const m = String(item.id || '').match(/(\d+)$/);
            if (m) {
                const n = parseInt(m[1], 10);
                if (n > maxNum) maxNum = n;
            }
        });
        return prefix + String(maxNum + 1).padStart(3, '0');
    }

    function resetDemoData() {
        writeJson(STORAGE_KEYS.TEMPLATES, getDefaultTemplates());
        writeJson(STORAGE_KEYS.RECORDS, getDefaultRecords());
        localStorage.setItem(STORAGE_KEYS.VERSION, EMR_VERSION);
    }

    ensureInitialized();

    window.EmrEngine = {
        STORAGE_KEYS: STORAGE_KEYS,
        TEMPLATE_CATEGORIES: TEMPLATE_CATEGORIES,
        PATIENT_FIELDS: PATIENT_FIELDS,
        CONTROL_TYPES: CONTROL_TYPES,
        escapeHtml: escapeHtml,
        encodeAttr: encodeAttr,
        decodeAttr: decodeAttr,
        createFieldChipHtml: createFieldChipHtml,
        getTemplates: getTemplates,
        saveTemplates: saveTemplates,
        getTemplateById: getTemplateById,
        getTemplateByCode: getTemplateByCode,
        getRecords: getRecords,
        saveRecords: saveRecords,
        getRecordById: getRecordById,
        extractFieldsFromHtml: extractFieldsFromHtml,
        getPatientFieldValue: getPatientFieldValue,
        resolveCrossRef: resolveCrossRef,
        evaluateFormula: evaluateFormula,
        nextId: nextId,
        resetDemoData: resetDemoData
    };
})(window);
