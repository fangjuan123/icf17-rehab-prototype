/**
 * 康复管理系统 - Mock数据管理器
 * 用于管理本地存储的模拟数据，提供增删改查等功能
 */

// 数据存储前缀，用于区分不同类型的数据
const STORAGE_PREFIX = 'rehab_system_';

/**
 * 保存数据到本地存储
 * @param {string} key - 数据键名
 * @param {any} data - 要保存的数据
 */
function saveData(key, data) {
    const storageKey = STORAGE_PREFIX + key;
    localStorage.setItem(storageKey, JSON.stringify(data));
}

/**
 * 从本地存储获取数据
 * @param {string} key - 数据键名
 * @returns {any} 获取的数据，如不存在则返回null
 */
function getData(key) {
    const storageKey = STORAGE_PREFIX + key;
    const data = localStorage.getItem(storageKey);
    return data ? JSON.parse(data) : null;
}

/**
 * 从本地存储删除数据
 * @param {string} key - 数据键名
 */
function removeData(key) {
    const storageKey = STORAGE_PREFIX + key;
    localStorage.removeItem(storageKey);
}

/**
 * 清空所有本地存储的数据
 */
function clearAllData() {
    Object.keys(localStorage).forEach(key => {
        if (key.startsWith(STORAGE_PREFIX)) {
            localStorage.removeItem(key);
        }
    });
}

/**
 * 获取模型数据，是getData的别名
 * @param {string} modelName - 模型名称
 * @returns {any} 获取的数据，如不存在则返回null
 */
function getModelData(modelName) {
    return getData(modelName);
}

/**
 * 保存模型数据，是saveData的别名
 * @param {string} modelName - 模型名称
 * @param {any} data - 要保存的数据
 */
function saveModelData(modelName, data) {
    saveData(modelName, data);
}

/**
 * 获取用户数据
 * @returns {object|null} 当前登录用户数据
 */
function getCurrentUser() {
    return getData('user');
}

/**
 * 获取页面消息
 * @param {string} message - 消息内容
 * @param {string} type - 消息类型：success, info, warning, error
 */
function showMessage(message, type = 'info') {
    // 创建消息元素
    const msgEl = document.createElement('div');
    msgEl.className = `message message-${type}`;
    msgEl.innerHTML = `
        <div class="message-content">
            <i class="message-icon fas ${type === 'success' ? 'fa-check-circle' : 
                                        type === 'warning' ? 'fa-exclamation-triangle' : 
                                        type === 'error' ? 'fa-times-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // 添加到页面
    document.body.appendChild(msgEl);
    
    // 显示动画
    setTimeout(() => {
        msgEl.classList.add('show');
    }, 10);
    
    // 3秒后消失
    setTimeout(() => {
        msgEl.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(msgEl);
        }, 300);
    }, 3000);
}

/**
 * 计算两个日期之间的天数，如果只提供一个日期，则计算与当前日期的差距
 * @param {string} startDate - 开始日期，格式："YYYY-MM-DD"
 * @param {string} endDate - 结束日期，默认为当前日期
 * @returns {number} 天数差值
 */
function daysBetween(startDate, endDate) {
    if (!startDate) return '-';
    
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    
    // 检查日期是否有效
    if (isNaN(start.getTime())) return '-';
    
    // 计算差值（毫秒）
    const diffTime = Math.abs(end - start);
    // 转换为天数
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
}

/**
 * 重置模型数据，使用mockData.js中的初始数据重新初始化
 */
function resetModelData() {
    if (typeof resetMockData === 'function') {
        resetMockData();
        console.log('已重置所有模型数据');
    } else {
        console.error('未找到resetMockData函数，请确保mockData.js正确加载');
    }
}

// 暴露函数给全局使用
window.saveData = saveData;
window.getData = getData;
window.removeData = removeData;
window.clearAllData = clearAllData;
window.getModelData = getModelData;
window.saveModelData = saveModelData;
window.getCurrentUser = getCurrentUser;
window.showMessage = showMessage;
window.daysBetween = daysBetween;
window.resetModelData = resetModelData; 