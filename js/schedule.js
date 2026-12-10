// 排班管理相关的JavaScript功能

document.addEventListener('DOMContentLoaded', function() {
    // 获取模态框元素
    const scheduleModal = document.getElementById('scheduleModal');
    
    // 获取关闭按钮和取消按钮
    const closeBtn = scheduleModal.querySelector('.close');
    const cancelBtn = document.getElementById('cancelBtn');
    
    // 获取新增排班按钮
    const addScheduleBtn = document.getElementById('addScheduleBtn');
    
    // 获取所有添加预约链接
    const addAppointmentLinks = document.querySelectorAll('.add-appointment');
    
    // 获取所有已排班项目（用于编辑）
    const scheduleItems = document.querySelectorAll('.schedule-item');
    
    // 获取视图切换按钮
    const viewOptions = document.querySelectorAll('.view-option');
    
    // 获取日期导航按钮
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const todayBtn = document.getElementById('todayBtn');
    const currentDateElement = document.getElementById('currentDate');
    
    // 当前显示的周的起始日期
    let currentWeekStart = new Date();
    // 将日期设置为本周的周一
    currentWeekStart.setDate(currentWeekStart.getDate() - (currentWeekStart.getDay() || 7) + 1);
    
    // 当前选中的日期（用于日视图）
    let selectedDate = new Date();
    
    // 初始化日期显示
    updateDateDisplay();
    
    // 为日期导航按钮添加事件监听器
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            // 上一周
            currentWeekStart.setDate(currentWeekStart.getDate() - 7);
            selectedDate.setDate(selectedDate.getDate() - 7);
            updateDateDisplay();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            // 下一周
            currentWeekStart.setDate(currentWeekStart.getDate() + 7);
            selectedDate.setDate(selectedDate.getDate() + 7);
            updateDateDisplay();
        });
    }
    
    if (todayBtn) {
        todayBtn.addEventListener('click', function() {
            // 回到今天
            const today = new Date();
            currentWeekStart = new Date(today);
            currentWeekStart.setDate(currentWeekStart.getDate() - (currentWeekStart.getDay() || 7) + 1);
            selectedDate = new Date(today);
            updateDateDisplay();
        });
    }
    
    // 更新日期显示
    function updateDateDisplay() {
        // 计算本周的结束日期
        const weekEnd = new Date(currentWeekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        
        // 格式化日期范围显示
        const formatDate = (date) => {
            const year = date.getFullYear();
            const month = date.getMonth() + 1;
            const day = date.getDate();
            return `${year}年${month}月${day}日`;
        };
        
        // 更新周日期范围显示
        if (currentDateElement) {
            currentDateElement.textContent = `${formatDate(currentWeekStart)} - ${formatDate(weekEnd)}`;
        }
        
        // 更新周视图表头
        updateWeeklyViewHeaders();
        
        // 如果当前是日视图，则更新日视图的日期
        if (document.querySelector('.view-option[data-view="daily"].active')) {
            updateDailyViewDate();
        }
    }
    
    // 更新周视图表头
    function updateWeeklyViewHeaders() {
        const weekDays = ['一', '二', '三', '四', '五', '六', '日'];
        const weeklyHeaders = document.querySelectorAll('#weeklySchedule thead th:not(.time-column)');
        
        if (weeklyHeaders.length === 7) {
            for (let i = 0; i < 7; i++) {
                const date = new Date(currentWeekStart);
                date.setDate(date.getDate() + i);
                const month = date.getMonth() + 1;
                const day = date.getDate();
                
                weeklyHeaders[i].innerHTML = `周${weekDays[i]}<br><small>${month}/${day}</small>`;
                
                // 添加点击事件，点击表头切换到日视图
                weeklyHeaders[i].style.cursor = 'pointer';
                weeklyHeaders[i].setAttribute('data-date', date.toISOString());
                weeklyHeaders[i].addEventListener('click', function() {
                    // 获取点击的日期
                    const clickedDate = new Date(this.getAttribute('data-date'));
                    selectedDate = clickedDate;
                    
                    // 切换到日视图
                    const dailyViewOption = document.querySelector('.view-option[data-view="daily"]');
                    if (dailyViewOption) {
                        dailyViewOption.click();
                    }
                });
            }
        }
    }
    
    // 为视图切换按钮添加点击事件
    viewOptions.forEach(option => {
        option.addEventListener('click', function() {
            // 获取目标视图类型
            const viewType = this.getAttribute('data-view');
            
            // 移除所有视图选项的活跃状态
            viewOptions.forEach(opt => opt.classList.remove('active'));
            
            // 为当前点击的选项添加活跃状态
            this.classList.add('active');
            
            // 隐藏所有视图表格
            document.querySelectorAll('.schedule-table').forEach(table => {
                table.classList.remove('active');
            });
            
            // 显示对应的视图表格
            if (viewType === 'weekly') {
                document.getElementById('weeklySchedule').classList.add('active');
            } else if (viewType === 'daily') {
                document.getElementById('dailySchedule').classList.add('active');
                // 更新日视图的日期显示
                updateDailyViewDate();
            }
        });
    });
    
    // 更新日视图的日期显示
    function updateDailyViewDate() {
        // 使用当前选中的日期
        const currentDate = selectedDate;
        
        // 获取星期几
        const weekday = ['日', '一', '二', '三', '四', '五', '六'][currentDate.getDay()];
        
        // 获取月份和日期
        const month = currentDate.getMonth() + 1;
        const day = currentDate.getDate();
        
        // 格式化日期，例如：周一<br><small>11/13</small>
        const formattedDate = `周${weekday}<br><small>${month}/${day}</small>`;
        
        // 更新日视图的表头
        const dailyViewHeader = document.getElementById('dailyViewDate');
        if (dailyViewHeader) {
            dailyViewHeader.innerHTML = formattedDate;
        }
    }
    
    // 患者选择变化时获取治疗项目
    const patientSelect = document.getElementById('patientSelect');
    if (patientSelect) {
        patientSelect.addEventListener('change', function() {
            const patientId = this.value;
            if (patientId) {
                fetchPatientTreatmentItems(patientId);
            } else {
                // 如果没有选择患者，清空治疗项目
                const treatmentTypesContainer = document.getElementById('treatmentTypesContainer');
                if (treatmentTypesContainer) {
                    treatmentTypesContainer.innerHTML = '<div class="alert alert-info">选择患者后将显示患者的治疗项目</div>';
                }
            }
        });
    }
    
    // 获取患者的治疗项目
    function fetchPatientTreatmentItems(patientId) {
        const treatmentTypesContainer = document.getElementById('treatmentTypesContainer');
        if (!treatmentTypesContainer) return;
        
        // 显示加载状态
        treatmentTypesContainer.innerHTML = '<div class="alert alert-info">正在加载治疗项目...</div>';
        
        // 在实际应用中，这里应该是一个AJAX请求获取数据
        // 这里我们使用模拟数据
        setTimeout(() => {
            // 模拟不同患者的治疗项目数据，与患者管理页面保持一致
            const patientTreatments = {
                'P2023001': [
                    { id: 'PT00001', name: '牵引治疗', category: 'physical' }
                ],
                'P2023002': [
                    { id: 'PT00002', name: '物理疗法', category: 'physical' },
                    { id: 'PT00003', name: '电疗', category: 'physical' }
                ],
                'P2023003': [
                    { id: 'PT00004', name: '作业疗法', category: 'occupational' },
                    { id: 'PT00005', name: '日常活动训练', category: 'occupational' }
                ],
                'P2023004': [
                    { id: 'PT00006', name: '物理疗法', category: 'physical' },
                    { id: 'PT00007', name: '热疗', category: 'physical' }
                ],
                'P2023005': [
                    { id: 'PT00008', name: '肌力训练', category: 'exercise' },
                    { id: 'PT00009', name: '有氧训练', category: 'exercise' }
                ]
            };
            
            const treatments = patientTreatments[patientId] || [];
            
            if (treatments.length > 0) {
                let html = '';
                treatments.forEach(treatment => {
                    html += `
                        <label class="treatment-item" data-category="${treatment.category}">
                            <input type="radio" name="treatmentItem" value="${treatment.id}" class="treatment-radio">
                            ${treatment.name}
                        </label>
                    `;
                });
                treatmentTypesContainer.innerHTML = html;
                
                // 为治疗项目添加选择事件
                const treatmentRadios = treatmentTypesContainer.querySelectorAll('input[type="radio"]');
                treatmentRadios.forEach(radio => {
                    radio.addEventListener('change', function() {
                        if (this.checked) {
                            const treatmentItem = this.parentElement;
                            // 移除其他项的选中状态
                            document.querySelectorAll('.treatment-item').forEach(item => {
                                item.classList.remove('selected');
                            });
                            // 添加当前项的选中状态
                            treatmentItem.classList.add('selected');
                            
                            // 根据选中的治疗项目获取设备大类
                            const category = treatmentItem.getAttribute('data-category');
                            if (category) {
                                updateEquipmentCategories(category);
                            }
                        }
                    });
                });
                
            } else {
                treatmentTypesContainer.innerHTML = '<div class="alert alert-warning">该患者暂无治疗项目</div>';
            }
        }, 500); // 模拟网络延迟
    }
    
    // 根据治疗项目更新设备大类
    function updateEquipmentCategories(treatmentCategory) {
        const equipmentCategory = document.getElementById('equipmentCategory');
        if (!equipmentCategory) return;
        
        // 设备大类与治疗项目类别的映射
        const categoryMapping = {
            'physical': 'physical',
            'exercise': 'exercise',
            'occupational': 'occupational',
            'speech': 'speech'
        };
        
        const targetCategory = categoryMapping[treatmentCategory] || '';
        
        // 选择对应的设备大类
        equipmentCategory.value = targetCategory;
        
        // 触发设备大类变化事件，以更新设备编号选项
        const event = new Event('change');
        equipmentCategory.dispatchEvent(event);
    }
    
    // 设备大类和设备编号的联动
    const equipmentCategory = document.getElementById('equipmentCategory');
    const equipmentId = document.getElementById('equipmentId');
    
    if (equipmentCategory && equipmentId) {
        equipmentCategory.addEventListener('change', function() {
            const selectedCategory = this.value;
            
            // 隐藏所有设备编号选项
            Array.from(equipmentId.options).forEach(option => {
                const optionCategory = option.getAttribute('data-category');
                if (option.value === '' || (selectedCategory && optionCategory === selectedCategory)) {
                    option.style.display = '';
                } else {
                    option.style.display = 'none';
                }
            });
            
            // 重置设备编号选择
            equipmentId.value = '';
        });
    }
    
    // 打开模态框的函数
    function openModal(isEdit = false, scheduleData = {}) {
        // 设置模态框标题
        document.getElementById('modalTitle').textContent = isEdit ? '编辑排班' : '新增排班';
        
        // 如果是编辑模式，填充表单数据
        if (isEdit) {
            // 填充隐藏的ID字段
            document.getElementById('scheduleId').value = scheduleData.id || '';
            
            // 填充患者选择
            const patientSelect = document.getElementById('patientSelect');
            if (patientSelect && scheduleData.patientId) {
                patientSelect.value = scheduleData.patientId;
                // 获取患者的治疗项目
                fetchPatientTreatmentItems(scheduleData.patientId);
            }
            
            // 填充医生选择
            const doctorSelect = document.getElementById('doctorSelect');
            if (doctorSelect && scheduleData.doctorId) {
                doctorSelect.value = scheduleData.doctorId;
            }
            
            // 填充日期
            const scheduleDateInput = document.getElementById('scheduleDate');
            if (scheduleDateInput && scheduleData.date) {
                scheduleDateInput.value = scheduleData.date;
            }
            
            // 填充时间
            if (scheduleData.startTime) {
                document.getElementById('startTime').value = scheduleData.startTime;
            }
            if (scheduleData.endTime) {
                document.getElementById('endTime').value = scheduleData.endTime;
            }
            
            // 填充备注
            if (scheduleData.note) {
                document.getElementById('scheduleNote').value = scheduleData.note;
            }
        } else {
            // 新增模式，重置表单
            document.getElementById('scheduleForm').reset();
            document.getElementById('scheduleId').value = '';
            
            // 重置治疗项目容器
            const treatmentTypesContainer = document.getElementById('treatmentTypesContainer');
            if (treatmentTypesContainer) {
                treatmentTypesContainer.innerHTML = '<div class="alert alert-info">选择患者后将显示患者的治疗项目</div>';
            }
            
            // 如果有日期和时间参数，设置默认值
            if (scheduleData.date) {
                document.getElementById('scheduleDate').value = scheduleData.date;
            }
            if (scheduleData.startTime) {
                document.getElementById('startTime').value = scheduleData.startTime;
            }
            if (scheduleData.endTime) {
                document.getElementById('endTime').value = scheduleData.endTime;
            }
        }
        
        // 显示模态框
        scheduleModal.style.display = 'block';
    }
    
    // 关闭模态框的函数
    function closeModal() {
        scheduleModal.style.display = 'none';
    }
    
    // 为新增排班按钮添加点击事件
    if (addScheduleBtn) {
        addScheduleBtn.addEventListener('click', function() {
            // 获取当前日期，格式为YYYY-MM-DD
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            const formattedDate = `${year}-${month}-${day}`;
            
            // 打开新增模态框，设置默认日期为今天
            openModal(false, { date: formattedDate });
        });
    }
    
    // 为所有添加预约链接添加点击事件
    addAppointmentLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 获取当前日期
            let scheduleData = {};
            
            // 判断是周视图还是日视图
            const isWeeklyView = this.closest('.weekly-schedule') !== null;
            
            if (isWeeklyView) {
                // 周视图
                const day = parseInt(this.getAttribute('data-day'));
                const time = this.getAttribute('data-time');
                
                // 计算对应的日期
                const date = new Date(currentWeekStart);
                date.setDate(date.getDate() + day - 1); // day从1开始，所以减1
                
                // 格式化日期为YYYY-MM-DD
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const dayOfMonth = String(date.getDate()).padStart(2, '0');
                const formattedDate = `${year}-${month}-${dayOfMonth}`;
                
                // 设置开始和结束时间
                let startTime, endTime;
                if (time === 'morning') {
                    startTime = '09:00';
                    endTime = '10:00';
                } else { // afternoon
                    startTime = '14:00';
                    endTime = '15:00';
                }
                
                scheduleData = {
                    date: formattedDate,
                    startTime: startTime,
                    endTime: endTime
                };
            } else {
                // 日视图
                const timeSlot = parseInt(this.getAttribute('data-time'));
                
                // 格式化日期为YYYY-MM-DD
                const year = selectedDate.getFullYear();
                const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
                const day = String(selectedDate.getDate()).padStart(2, '0');
                const formattedDate = `${year}-${month}-${day}`;
                
                // 设置开始和结束时间
                const startTime = `${String(timeSlot).padStart(2, '0')}:00`;
                const endTime = `${String(timeSlot + 1).padStart(2, '0')}:00`;
                
                scheduleData = {
                    date: formattedDate,
                    startTime: startTime,
                    endTime: endTime
                };
            }
            
            // 打开模态框
            openModal(false, scheduleData);
        });
    });
    
    // 为所有已排班项目添加点击事件（用于编辑）
    scheduleItems.forEach(item => {
        item.addEventListener('click', function() {
            // 从DOM元素中获取排班信息
            const patientName = this.querySelector('.patient-name').textContent;
            const timeInfo = this.querySelector('.item-info span:first-child').textContent;
            const doctorName = this.querySelector('.item-info span:last-child').textContent;
            
            // 解析时间信息
            const timeMatch = timeInfo.match(/(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})/);
            let startTime = '';
            let endTime = '';
            if (timeMatch) {
                startTime = `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}`;
                endTime = `${timeMatch[3].padStart(2, '0')}:${timeMatch[4]}`;
            }
            
            // 获取当前显示的日期
            const currentDateText = document.getElementById('currentDate').textContent;
            const dateMatch = currentDateText.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
            
            let scheduleDate = '';
            if (dateMatch) {
                const year = dateMatch[1];
                const month = dateMatch[2].padStart(2, '0');
                const day = dateMatch[3].padStart(2, '0');
                scheduleDate = `${year}-${month}-${day}`;
            }
            
            // 尝试从DOM元素、数据属性或其他方式获取更多信息
            const scheduleId = this.getAttribute('data-id') || '';
            
            // 尝试从患者名称中提取患者ID
            let patientId = this.getAttribute('data-patient-id') || '';
            if (!patientId && patientName) {
                // 假设患者名称格式为"姓名 - 治疗类型"，并且我们能够根据姓名查找到ID
                const patientNameWithoutType = patientName.split(' - ')[0];
                const patientMapping = {
                    '张三': 'P2023001',
                    '李四': 'P2023002',
                    '王五': 'P2023003',
                    '赵六': 'P2023004',
                    '钱七': 'P2023005'
                };
                patientId = patientMapping[patientNameWithoutType] || '';
            }
            
            // 尝试从医生名称中提取医生ID
            let doctorId = this.getAttribute('data-doctor-id') || '';
            if (!doctorId && doctorName) {
                const doctorMapping = {
                    '张医生': 'D001',
                    '李医生': 'D002',
                    '王医生': 'D003',
                    '赵医生': 'D004'
                };
                doctorId = doctorMapping[doctorName] || '';
            }
            
            // 打开编辑模态框
            openModal(true, {
                id: scheduleId,
                patientId: patientId,
                doctorId: doctorId,
                date: scheduleDate,
                startTime: startTime,
                endTime: endTime
            });
        });
    });
    
    // 为关闭按钮添加点击事件
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    // 为取消按钮添加点击事件
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModal);
    }
    
    // 点击模态框外部关闭模态框
    window.addEventListener('click', function(event) {
        if (event.target == scheduleModal) {
            closeModal();
        }
    });
    
    // 添加表单提交事件
    const scheduleForm = document.getElementById('scheduleForm');
    if (scheduleForm) {
        scheduleForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // 获取表单数据
            const formData = new FormData(this);
            const scheduleData = {};
            formData.forEach((value, key) => {
                scheduleData[key] = value;
            });
            
            // 添加选中的治疗项目
            const selectedTreatment = document.querySelector('input[name="treatmentItem"]:checked');
            if (selectedTreatment) {
                scheduleData.treatmentId = selectedTreatment.value;
                scheduleData.treatmentName = selectedTreatment.parentElement.textContent.trim();
            }
            
            // 打印调试信息
            console.log('提交排班数据:', scheduleData);
            
            // 模拟提交成功
            showMessage('排班保存成功');
            
            // 关闭模态框
            closeModal();
            
            // 可以在这里添加页面刷新逻辑
            // window.location.reload();
        });
    }
    
    // 日期选择的处理
    const scheduleDateInput = document.getElementById('scheduleDate');
    if (scheduleDateInput) {
        // 初始化日期选择器为今天
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        scheduleDateInput.value = `${year}-${month}-${day}`;
        
        // 监听日期变化，更新可用时间段
        scheduleDateInput.addEventListener('change', function() {
            updateAvailableTimeSlots();
        });
    }
    
    // 时间选择的处理
    const startTimeInput = document.getElementById('startTime');
    const endTimeInput = document.getElementById('endTime');
    
    if (startTimeInput && endTimeInput) {
        // 监听开始时间变化
        startTimeInput.addEventListener('change', function() {
            // 确保结束时间晚于开始时间
            const startTime = this.value;
            const endTime = endTimeInput.value;
            
            if (startTime && endTime && startTime >= endTime) {
                // 计算结束时间为开始时间后一小时
                const [hours, minutes] = startTime.split(':').map(Number);
                let newHours = hours + 1;
                if (newHours > 23) {
                    newHours = 23;
                    endTimeInput.value = `${String(newHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
                } else {
                    endTimeInput.value = `${String(newHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
                }
            }
        });
    }
    
    // 更新可用时间段
    function updateAvailableTimeSlots() {
        const equipmentId = document.getElementById('equipmentId').value;
        const scheduleDate = document.getElementById('scheduleDate').value;
        
        if (equipmentId && scheduleDate) {
            // 这里应该发送请求获取设备在指定日期的占用情况
            // 由于是模拟数据，我们显示一些示例占用时间
            const equipmentTimeSlots = document.getElementById('equipmentTimeSlots');
            const timeSlotsContainer = equipmentTimeSlots.querySelector('.equipment-time-slots');
            
            // 假设的占用时间段
            const occupiedSlots = [
                { start: '09:00', end: '10:00' },
                { start: '14:00', end: '15:30' }
            ];
            
            // 显示占用时间段
            let html = '';
            if (occupiedSlots.length > 0) {
                html = '<ul class="occupied-slots-list">';
                occupiedSlots.forEach(slot => {
                    html += `<li>${slot.start} - ${slot.end}</li>`;
                });
                html += '</ul>';
            } else {
                html = '<div class="alert alert-success">该设备在当天没有被占用</div>';
            }
            
            timeSlotsContainer.innerHTML = html;
            equipmentTimeSlots.style.display = 'block';
        }
    }
    
    // 为设备编号选择添加事件
    if (equipmentId) {
        equipmentId.addEventListener('change', function() {
            updateAvailableTimeSlots();
        });
    }
}); 