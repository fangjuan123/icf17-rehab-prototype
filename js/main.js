// 消息提示函数
function showMessage(message, type = 'success') {
  const messageElement = document.createElement('div');
  messageElement.className = `message message-${type}`;
  messageElement.textContent = message;
  document.body.appendChild(messageElement);
  
  // 2秒后自动消失
  setTimeout(() => {
    messageElement.style.opacity = '0';
    messageElement.style.transform = 'translateX(-50%) translateY(-20px)';
    setTimeout(() => {
      document.body.removeChild(messageElement);
    }, 300);
  }, 2000);
}

// 表单验证函数
function validateForm(formElement) {
  const inputs = formElement.querySelectorAll('[required]');
  let isValid = true;
  
  inputs.forEach(input => {
    if (!input.value.trim()) {
      const label = formElement.querySelector(`label[for="${input.id}"]`);
      const fieldName = label ? label.textContent : '此字段';
      showMessage(`${fieldName}不能为空`, 'error');
      input.focus();
      isValid = false;
    }
  });
  
  return isValid;
}

// 统一数据操作API
// 请确保mockDataManager.js已在main.js之前引入

// 格式化日期
function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
}

// 计算年龄
function calculateAge(birthDateStr) {
  if (!birthDateStr) return '-';
  
  const birthDate = new Date(birthDateStr);
  if (isNaN(birthDate.getTime())) return '-';
  
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  
  // 检查是否已过生日
  if (
    today.getMonth() < birthDate.getMonth() || 
    (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  
  return age;
}

// 计算天数差
function daysBetween(startDateStr, endDateStr = null) {
  const startDate = new Date(startDateStr);
  const endDate = endDateStr ? new Date(endDateStr) : new Date();
  
  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return '-';
  
  const diffTime = Math.abs(endDate - startDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
  // 为所有导航项添加点击事件
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', function() {
      // 移除其他项的active类
      navItems.forEach(i => i.classList.remove('active'));
      // 为当前项添加active类
      this.classList.add('active');
      
      // 获取页面URL
      const pageUrl = this.getAttribute('data-page');
      if (pageUrl) {
        window.location.href = pageUrl;
      }
    });
  });
  
  // 处理表单提交
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      // 表单验证
      if (!validateForm(this)) {
        return;
      }
      
      // 获取表单数据
      const formData = new FormData(this);
      const data = {};
      formData.forEach((value, key) => {
        data[key] = value;
      });
      
      // 获取提交URL
      const submitUrl = this.getAttribute('data-submit-url') || '';
      
      // 显示加载状态
      const submitBtn = this.querySelector('[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = '提交中...';
      
      // 发送请求
      request(submitUrl, 'POST', data)
        .then(response => {
          showMessage(response.message || '操作成功');
          
          // 如果有成功跳转URL
          const successUrl = this.getAttribute('data-success-url');
          if (successUrl) {
            setTimeout(() => {
              window.location.href = successUrl;
            }, 1000);
          }
          
          // 如果需要重置表单
          if (this.getAttribute('data-reset-on-success') === 'true') {
            this.reset();
          }
        })
        .catch(error => {
          showMessage(error.message || '操作失败', 'error');
        })
        .finally(() => {
          // 恢复按钮状态
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        });
    });
  });
  
  // 为表格中的操作按钮添加事件
  const actionButtons = document.querySelectorAll('[data-action]');
  actionButtons.forEach(button => {
    button.addEventListener('click', function() {
      const action = this.getAttribute('data-action');
      const id = this.getAttribute('data-id');
      const url = this.getAttribute('data-url');
      
      if (action === 'delete') {
        if (confirm('确定要删除此项吗？')) {
          request(url, 'DELETE')
            .then(() => {
              showMessage('删除成功');
              // 移除对应的表格行
              const row = this.closest('tr');
              if (row) {
                row.remove();
              }
            })
            .catch(error => {
              showMessage(error.message || '删除失败', 'error');
            });
        }
      } else if (action === 'edit') {
        window.location.href = url;
      } else if (action === 'view') {
        window.location.href = url;
      }
    });
  });
}); 