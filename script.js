// 时光序 APP 核心功能

// 当前登录用户
let currentUser = null;

// 检查是否使用 Supabase
function useSupabase() {
    console.log('使用本地存储模式');
    return false;
}

// 初始化数据
async function initData() {
    // 如果使用 Supabase，不需要初始化本地数据
    if (useSupabase()) {
        console.log('使用 Supabase 数据库');
        return;
    }
    
    // 本地存储模式（用于测试）
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        const mockUsers = [
            { id: 1, username: 'admin', password: '123456', nickname: '管理员' },
            { id: 2, username: 'user', password: '123456', nickname: '用户' }
        ];
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(mockUsers));
    }
    
    // 初始化任务数据
    if (!localStorage.getItem(STORAGE_KEYS.TASKS)) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dayAfter = new Date(today);
        dayAfter.setDate(dayAfter.getDate() + 2);
        
        const initialTasks = [
            {
                id: 1,
                title: '完成项目报告',
                description: '整理本周工作内容，撰写项目进展报告',
                date: today.toISOString().split('T')[0],
                time: '14:00',
                priority: 'high',
                completed: false
            },
            {
                id: 2,
                title: '阅读书籍',
                description: '阅读《人类简史》第三章',
                date: today.toISOString().split('T')[0],
                time: '20:00',
                priority: 'low',
                completed: true
            },
            {
                id: 3,
                title: '健身运动',
                description: '健身房锻炼1小时',
                date: tomorrow.toISOString().split('T')[0],
                time: '08:00',
                priority: 'medium',
                completed: false
            },
            {
                id: 4,
                title: '会议准备',
                description: '准备下周会议的演示文稿',
                date: dayAfter.toISOString().split('T')[0],
                time: '10:00',
                priority: 'high',
                completed: false
            },
            {
                id: 5,
                title: '学习新技能',
                description: '在线学习Python编程',
                date: today.toISOString().split('T')[0],
                time: '19:00',
                priority: 'medium',
                completed: false
            }
        ];
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(initialTasks));
    }
    
    // 初始化心情数据
    if (!localStorage.getItem(STORAGE_KEYS.MOODS)) {
        const initialMoods = [
            {
                id: 1,
                mood: 4,
                note: '今天工作很顺利，完成了很多任务，心情不错！',
                date: new Date().toISOString().split('T')[0]
            },
            {
                id: 2,
                mood: 3,
                note: '普通的一天，平平淡淡才是真',
                date: new Date(Date.now() - 86400000).toISOString().split('T')[0]
            },
            {
                id: 3,
                mood: 5,
                note: '和朋友们聚会，非常开心！',
                date: new Date(Date.now() - 172800000).toISOString().split('T')[0]
            },
            {
                id: 4,
                mood: 2,
                note: '有点累，需要好好休息一下',
                date: new Date(Date.now() - 259200000).toISOString().split('T')[0]
            }
        ];
        localStorage.setItem(STORAGE_KEYS.MOODS, JSON.stringify(initialMoods));
    }
}

// 获取任务列表
async function getTasks() {
    if (useSupabase() && currentUser) {
        return await DB.tasks.getAll(parseInt(currentUser.id));
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
}

// 保存任务列表
async function saveTasks(tasks) {
    if (useSupabase() && currentUser) {
        // Supabase 模式下，任务会单独保存
        return true;
    }
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
}

// 获取心情记录
async function getMoods() {
    if (useSupabase() && currentUser) {
        return await DB.moods.getAll(parseInt(currentUser.id));
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MOODS) || '[]');
}

// 保存心情记录
async function saveMoods(moods) {
    if (useSupabase() && currentUser) {
        return true;
    }
    console.log('saveMoods: 保存心情到 localStorage');
    console.log('saveMoods: 心情数量:', moods.length);
    console.log('saveMoods: 心情数据:', JSON.stringify(moods));
    localStorage.setItem(STORAGE_KEYS.MOODS, JSON.stringify(moods));
    console.log('saveMoods: 保存成功');
}

// 页面切换
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            const pageId = item.dataset.page;
            pages.forEach(page => {
                page.classList.remove('active');
            });
            document.getElementById(pageId).classList.add('active');
            
            if (pageId === 'calendar-page') {
                renderCalendar(currentYear, currentMonth);
            }
            
            if (pageId === 'stats-page') {
                updateStats();
            }
            
            if (pageId === 'habit-page') {
                renderHabits();
            }
            
            if (pageId === 'notes-page') {
                const activeFilter = document.querySelector('.notes-filter-btn.active');
                renderNotes(activeFilter ? activeFilter.dataset.filter : 'all');
            }
        });
    });
}

// 任务页面功能
function setupTaskPage() {
    // 筛选功能
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterTasks(btn.dataset.filter);
        });
    });
    
    // 添加任务按钮
    document.getElementById('add-task-btn').addEventListener('click', openTaskModal);
    
    // 关闭弹窗
    document.getElementById('close-modal').addEventListener('click', closeTaskModal);
    
    // 保存任务
    document.getElementById('submit-task').addEventListener('click', submitTask);
    
    // 优先级选择
    const priorityBtns = document.querySelectorAll('.priority-btn');
    priorityBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            priorityBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // 提醒设置 - 重复提醒checkbox
    document.getElementById('reminder-repeat').addEventListener('change', function() {
        document.getElementById('reminder-interval').disabled = !this.checked;
    });

    // 初始化显示所有任务
    // 初始化显示即将到期任务
    renderUrgentSection();
    filterTasks('upcoming');
}

async function renderUrgentSection() {
    const urgentSection = document.getElementById('urgent-section');
    const tasks = await getTasks();
    const now = new Date();

    const upcomingTasks = tasks
        .filter(t => !t.completed)
        .map(t => ({
            ...t,
            taskDateTime: new Date(`${t.date}T${t.time}`)
        }))
        .filter(t => t.taskDateTime >= now)
        .sort((a, b) => a.taskDateTime.getTime() - b.taskDateTime.getTime())
        .slice(0, 2);

    if (upcomingTasks.length === 0) {
        urgentSection.innerHTML = `
            <div class="no-urgent">
                <p>🎉 目前没有即将到期的任务</p>
            </div>
        `;
        return;
    }

    urgentSection.innerHTML = upcomingTasks.map(task => {
        const diff = task.taskDateTime.getTime() - now.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        let countdownText;
        if (hours > 24) {
            const days = Math.floor(hours / 24);
            countdownText = `${days}天`;
        } else if (hours > 0) {
            countdownText = `${hours}小时${minutes}分钟`;
        } else {
            countdownText = `${minutes}分钟`;
        }

        return `
            <div class="urgent-card">
                <div class="card-header">
                    <span class="card-title">还剩</span>
                    <div>
                        <span class="countdown">${countdownText}</span>
                    </div>
                </div>
                <div class="task-title">${task.title}</div>
                <div class="task-time">${formatFullDate(task.date)} ${task.time}</div>
            </div>
        `;
    }).join('');
}

function formatFullDate(dateStr) {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
}

// 筛选任务
async function filterTasks(filter) {
    const tasks = await getTasks();
    const taskList = document.getElementById('task-list');
    
    let filteredTasks = tasks;
    
    if (filter === 'today') {
        const today = new Date().toISOString().split('T')[0];
        filteredTasks = tasks.filter(t => t.date && t.date === today);
    } else if (filter === 'upcoming') {
        const today = new Date().toISOString().split('T')[0];
        filteredTasks = tasks.filter(t => t.date && t.date > today);
    }
    
    // 按日期和时间排序（即将到期优先）
    filteredTasks.sort((a, b) => {
        const aDate = a.date || '';
        const bDate = b.date || '';
        const aTime = a.time || '';
        const bTime = b.time || '';
        if (aDate !== bDate) return bDate.localeCompare(aDate);
        return bTime.localeCompare(aTime);
    });
    
    renderTaskList(filteredTasks);
}

// 渲染任务列表
function renderTaskList(tasks) {
    const taskList = document.getElementById('task-list');
    
    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="text-center py-20">
                <i class="fas fa-inbox text-4xl text-light-brown mb-4"></i>
                <p class="text-warm-brown">暂无任务</p>
            </div>
        `;
        return;
    }
    
    taskList.innerHTML = tasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
            <div class="task-checkbox ${task.completed ? 'completed' : ''}" onclick="toggleTask(${task.id})">
                ${task.completed ? '<i class="fas fa-check"></i>' : ''}
            </div>
            <div class="task-content">
                <div class="task-title">${task.title}</div>
                <div class="task-desc">${task.description}</div>
                <div class="task-meta">
                    <span class="priority-dot ${task.priority}"></span>
                    <span>${formatDate(task.date)} ${task.time}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// 切换任务状态
async function toggleTask(taskId) {
    const tasks = await getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        const wasCompleted = task.completed;
        task.completed = !task.completed;
        
        if (useSupabase() && currentUser) {
            // Supabase 模式：更新数据库
            await DB.tasks.update(taskId, { completed: task.completed });
        } else {
            // 本地存储模式：保存到 localStorage
            await saveTasks(tasks);
        }

        if (!wasCompleted && task.completed) {
            showEncouragement(task.title);
        }

        renderUrgentSection();
        filterTasks(document.querySelector('.filter-btn.active').dataset.filter);
        updateStats();
        await scheduleReminders();
    }
}

const encouragements = [
    { icon: '🎉', title: '太棒了！', text: '你完成了一个任务，继续保持！' },
    { icon: '✨', title: '厉害！', text: '又完成了一项，真不错！' },
    { icon: '🌟', title: '太酷了！', text: '任务完成，你的效率超高！' },
    { icon: '💪', title: '加油！', text: '又前进了一步，为你骄傲！' },
    { icon: '👏', title: '太赞了！', text: '完成得很出色，继续努力！' },
    { icon: '🌈', title: '好样的！', text: '又一个任务被攻克了！' }
];

function showEncouragement(taskTitle) {
    const modal = document.getElementById('encouragement-modal');
    const random = encouragements[Math.floor(Math.random() * encouragements.length)];

    document.getElementById('encouragement-title').textContent = random.title;
    document.getElementById('encouragement-text').textContent = `"${taskTitle}" 已完成！${random.text}`;
    document.querySelector('.encouragement-icon').textContent = random.icon;

    modal.classList.add('active');
}

document.getElementById('close-encouragement').addEventListener('click', function() {
    document.getElementById('encouragement-modal').classList.remove('active');
});

document.getElementById('encouragement-modal').addEventListener('click', function(e) {
    if (e.target === this) {
        this.classList.remove('active');
    }
});

// 打开任务弹窗
function openTaskModal() {
    document.getElementById('task-modal').classList.add('active');
    // 设置默认日期为今天
    document.getElementById('task-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('task-time').value = '12:00';
}

// 关闭任务弹窗
function closeTaskModal() {
    document.getElementById('task-modal').classList.remove('active');
    // 重置表单
    document.getElementById('task-title').value = '';
    document.getElementById('task-description').value = '';
    document.getElementById('task-date').value = '';
    document.getElementById('task-time').value = '';
    document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('reminder-before').value = '0';
    document.getElementById('reminder-repeat').checked = false;
    document.getElementById('reminder-interval').value = '1';
    document.getElementById('reminder-interval').disabled = true;
}

// 提交任务
async function submitTask() {
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-description').value.trim();
    const date = document.getElementById('task-date').value;
    const time = document.getElementById('task-time').value;
    const priority = document.querySelector('.priority-btn.active')?.dataset.priority || 'medium';
    const reminderBefore = parseInt(document.getElementById('reminder-before').value);
    const reminderRepeat = document.getElementById('reminder-repeat').checked;
    const reminderInterval = parseInt(document.getElementById('reminder-interval').value);

    if (!title || !date) {
        alert('请填写标题和日期');
        return;
    }

    const newTask = {
        user_id: currentUser ? parseInt(currentUser.id) : 1,
        title,
        description,
        date,
        time,
        priority,
        completed: false,
        reminderBefore,
        reminderRepeat,
        reminderInterval
    };

    if (useSupabase() && currentUser) {
        // Supabase 模式：保存到数据库
        const createdTask = await DB.tasks.create(newTask);
        if (!createdTask) {
            alert('保存任务失败，请稍后重试');
            return;
        }
    } else {
        // 本地存储模式：保存到 localStorage
        const tasks = await getTasks();
        tasks.push(newTask);
        await saveTasks(tasks);
    }
    
    closeTaskModal();
    renderUrgentSection();
    filterTasks('upcoming');
    updateStats();
    renderCalendar(currentYear, currentMonth);
    await scheduleReminders();
}

// 调度提醒
const scheduledReminders = new Map();
const scheduledIntervals = new Map();

async function scheduleReminders() {
    // 清除所有已调度的提醒
    scheduledReminders.forEach((timeoutId) => {
        clearTimeout(timeoutId);
    });
    scheduledIntervals.forEach((intervalId) => {
        clearInterval(intervalId);
    });
    scheduledReminders.clear();
    scheduledIntervals.clear();

    const tasks = await getTasks();
    const now = new Date();

    tasks.forEach(task => {
        if (task.completed || task.reminderBefore === 0) return;

        const taskDateTime = new Date(`${task.date}T${task.time}`);
        const reminderTime = new Date(taskDateTime.getTime() - task.reminderBefore * 60 * 60 * 1000);
        const delay = reminderTime.getTime() - now.getTime();

        if (delay > 0) {
            const timeoutId = setTimeout(() => {
                showNotification(task);

                if (task.reminderRepeat) {
                    const intervalId = setInterval(() => {
                        showNotification(task);
                    }, task.reminderInterval * 60 * 60 * 1000);
                    scheduledIntervals.set(task.id, intervalId);
                }
            }, delay);
            scheduledReminders.set(task.id, timeoutId);
        }
    });
}

function showNotification(task) {
    if ('Notification' in window) {
        if (Notification.permission === 'granted') {
            createNotification(task);
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    createNotification(task);
                }
            });
        }
    } else {
        alert(`提醒：${task.title}\n${task.description || '您有任务需要处理'}`);
    }
}

function createNotification(task) {
    const notification = new Notification('时光序 - 任务提醒', {
        body: `${task.title}\n${task.description || ''}`,
        icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">📅</text></svg>',
        tag: task.id,
        requireInteraction: true
    });

    notification.onclick = () => {
        window.focus();
        notification.close();
    };
}

// 格式化日期
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (dateStr === today.toISOString().split('T')[0]) {
        return '今天';
    } else if (dateStr === tomorrow.toISOString().split('T')[0]) {
        return '明天';
    } else {
        return `${date.getMonth() + 1}月${date.getDate()}日`;
    }
}

// 日历功能
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth();

function setupCalendar() {
    document.getElementById('prev-month').addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar(currentYear, currentMonth);
    });
    
    document.getElementById('next-month').addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar(currentYear, currentMonth);
    });
    
    renderCalendar(currentYear, currentMonth);
    renderImportantDates();
}

async function renderCalendar(year, month) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDay = firstDay.getDay();
    
    const monthTitle = document.getElementById('month-title');
    monthTitle.textContent = `${year}年${month + 1}月`;
    
    const calendarDays = document.getElementById('calendar-days');
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const tasks = await getTasks();
    
    let html = '';
    
    // 上月空白
    for (let i = 0; i < startDay; i++) {
        html += '<div class="calendar-day"></div>';
    }
    
    // 当月日期
    for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const dayTasks = tasks.filter(t => t.date === dateStr);
        const isToday = dateStr === todayStr;
        
        html += `
            <div class="calendar-day ${isToday ? 'today' : ''}" data-date="${dateStr}">
                <span class="day-number">${i}</span>
                <div class="day-tasks">
                    ${dayTasks.slice(0, 3).map(t => `<span class="day-task-dot ${t.priority}"></span>`).join('')}
                </div>
            </div>
        `;
    }
    
    calendarDays.innerHTML = html;
    
    // 添加点击事件
    document.querySelectorAll('.calendar-day[data-date]').forEach(day => {
        day.addEventListener('click', () => {
            // 可以添加点击日期查看详情的功能
            const clickedDate = day.dataset.date;
            showDayDetail(clickedDate);
        });
    });
}

function showDayDetail(date) {
    const tasks = getTasks().filter(t => t.date === date);
    if (tasks.length === 0) {
        alert(`${date} 没有任务`);
        return;
    }
    
    const taskList = tasks.map(t => `${t.time} - ${t.title}`).join('\n');
    alert(`${date} 的任务：\n${taskList}`);
}

async function renderImportantDates() {
    const tasks = await getTasks();
    const today = new Date().toISOString().split('T')[0];
    
    // 获取未来7天的重要任务
    const upcomingTasks = tasks
        .filter(t => t.date >= today && !t.completed)
        .sort((a, b) => {
            if (a.date !== b.date) return a.date.localeCompare(b.date);
            return a.time.localeCompare(b.time);
        })
        .slice(0, 5);
    
    const datesList = document.getElementById('important-dates-list');
    
    if (upcomingTasks.length === 0) {
        datesList.innerHTML = `
            <div class="text-center py-10">
                <p class="text-warm-brown">暂无重要日期</p>
            </div>
        `;
        return;
    }
    
    datesList.innerHTML = upcomingTasks.map(task => {
        const date = new Date(task.date);
        return `
            <div class="date-item">
                <div class="date-badge">
                    <span>${date.getMonth() + 1}月</span>
                    <span class="day">${date.getDate()}</span>
                </div>
                <div class="date-content">
                    <div class="date-title">${task.title}</div>
                    <div class="date-desc">${task.time} · ${getPriorityText(task.priority)}</div>
                </div>
            </div>
        `;
    }).join('');
}

function getPriorityText(priority) {
    const map = { high: '高优先级', medium: '中优先级', low: '低优先级' };
    return map[priority] || priority;
}

// 统计页面功能
function setupStatsPage() {
    const timeTabs = document.querySelectorAll('.time-tab');
    
    timeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            timeTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            updateStats(tab.dataset.period);
        });
    });
    
    updateStats('daily');
}

async function updateStats(period = 'daily') {
    const tasks = await getTasks();
    const completedTasks = tasks.filter(t => t.completed);
    const uncompletedTasks = tasks.filter(t => !t.completed);
    const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

    // 更新进度条
    const progressBar = document.getElementById('completion-progress');
    const progressText = document.getElementById('completion-text');
    progressBar.style.width = `${completionRate}%`;
    progressText.textContent = `${completionRate}%`;

    // 更新饼图
    renderPriorityChart(tasks);

    // 更新完成情况统计
    document.getElementById('completed-count').textContent = completedTasks.length;
    document.getElementById('uncompleted-count').textContent = uncompletedTasks.length;

    // 更新鼓励语
    const encouragementEl = document.getElementById('encouragement-text');
    encouragementEl.textContent = getEncouragement(completedTasks.length, uncompletedTasks.length);
}

function getEncouragement(completed, uncompleted) {
    if (completed === 0 && uncompleted === 0) {
        return '还没有任务哦，去添加一些吧~';
    }
    if (uncompleted === 0) {
        return '太棒了！所有任务都已完成，你真厉害！🌟';
    }
    if (completed === 0) {
        return '有任务等着你哦，开始行动吧！💪';
    }
    const ratio = completed / (completed + uncompleted);
    if (ratio >= 0.8) {
        return '做得很好！继续保持，马上就完成了！🎉';
    }
    if (ratio >= 0.5) {
        return '不错的进展！再接再厉，你可以的！✨';
    }
    if (ratio >= 0.3) {
        return '开始了就好，每一步都是进步~🌱';
    }
    return '加油！完成一个就离目标更近一步~🌸';
}

function renderPriorityChart(tasks) {
    const canvas = document.getElementById('priority-chart');
    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;

    // 设置canvas尺寸为容器尺寸
    const canvasWidth = container.clientWidth || 280;
    const canvasHeight = container.clientHeight || 200;
    canvas.width = canvasWidth * 2;
    canvas.height = canvasHeight * 2;
    ctx.scale(2, 2);

    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;
    const radius = Math.max(30, Math.min(centerX, centerY) - 20);
    
    // 统计优先级分布
    const priorityCount = { high: 0, medium: 0, low: 0 };
    tasks.forEach(t => {
        priorityCount[t.priority]++;
    });
    
    const total = tasks.length || 1;
    const colors = {
        high: '#C75B5B',
        medium: '#E8C07D',
        low: '#8FBC8F'
    };
    
    let startAngle = -Math.PI / 2;
    
    // 绘制饼图
    Object.entries(priorityCount).forEach(([priority, count]) => {
        const sliceAngle = (count / total) * 2 * Math.PI;
        const endAngle = startAngle + sliceAngle;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = colors[priority];
        ctx.fill();
        
        // 绘制标签
        const midAngle = startAngle + sliceAngle / 2;
        const labelX = centerX + (radius * 0.7) * Math.cos(midAngle);
        const labelY = centerY + (radius * 0.7) * Math.sin(midAngle);
        
        ctx.fillStyle = '#3D3229';
        ctx.font = '12px serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${count}`, labelX, labelY);
        
        startAngle = endAngle;
    });
    
    // 绘制中心圆
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.5, 0, 2 * Math.PI);
    ctx.fillStyle = '#FAF6F1';
    ctx.fill();
    
    // 中心文字
    ctx.fillStyle = '#704214';
    ctx.font = 'bold 14px serif';
    ctx.textAlign = 'center';
    ctx.fillText('优先级', centerX, centerY - 5);
    ctx.font = '12px serif';
    ctx.fillText(`共${total}项`, centerX, centerY + 10);
}

function renderTrendChart(period) {
    const canvas = document.getElementById('trend-chart');
    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;

    // 设置canvas尺寸为容器尺寸
    const canvasWidth = container.clientWidth || 280;
    const canvasHeight = container.clientHeight || 200;
    canvas.width = canvasWidth * 2;
    canvas.height = canvasHeight * 2;
    ctx.scale(2, 2);

    const width = canvasWidth;
    const height = canvasHeight;
    const padding = 15;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    // 生成模拟数据
    const days = 7;
    const labels = [];
    const data = [];
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(`${date.getMonth() + 1}/${date.getDate()}`);
        // 模拟数据：50%-100%之间的随机数
        data.push(Math.floor(Math.random() * 51) + 50);
    }
    
    // 清空画布
    ctx.clearRect(0, 0, width, height);
    
    // 绘制网格
    ctx.strokeStyle = 'rgba(139, 115, 85, 0.1)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 4; i++) {
        const y = padding + (chartHeight / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
    }
    
    // 绘制折线
    const maxValue = 100;
    const minValue = 0;
    const stepX = chartWidth / (days - 1);
    
    ctx.beginPath();
    ctx.strokeStyle = '#8B7355';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    data.forEach((value, index) => {
        const x = padding + stepX * index;
        const y = padding + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.stroke();
    
    // 绘制数据点
    data.forEach((value, index) => {
        const x = padding + stepX * index;
        const y = padding + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;
        
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = '#8B7355';
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(139, 115, 85, 0.2)';
        ctx.fill();
    });
    
    // 绘制标签
    ctx.fillStyle = '#8B7355';
    ctx.font = '11px serif';
    ctx.textAlign = 'center';
    
    labels.forEach((label, index) => {
        const x = padding + stepX * index;
        ctx.fillText(label, x, height - 10);
    });
}

// 心情页面功能
function setupMoodPage() {
    const moodBtns = document.querySelectorAll('.mood-btn');
    
    moodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            moodBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
        });
    });
    
    document.getElementById('save-mood-btn').addEventListener('click', saveMood);
    
    renderMoodHistory();
}

async function saveMood() {
    console.log('=== 开始保存心情 ===');
    console.log('useSupabase:', useSupabase());
    console.log('currentUser:', JSON.stringify(currentUser));
    
    const selectedMood = document.querySelector('.mood-btn.selected');
    
    if (!selectedMood) {
        alert('请选择今天的心情');
        return;
    }
    
    const mood = parseInt(selectedMood.dataset.mood);
    const note = document.getElementById('mood-note').value.trim();
    const date = new Date().toISOString().split('T')[0];
    
    console.log('心情数据:', { mood, note, date });
    
    const moods = await getMoods();
    const existingMood = moods.find(m => m.date === date);
    
    if (existingMood) {
        existingMood.mood = mood;
        existingMood.note = note;
        
        if (useSupabase() && currentUser) {
            // Supabase 模式：更新数据库
            console.log('更新心情到 Supabase');
            await DB.moods.update(existingMood.id, { mood, note });
        } else {
            // 本地存储模式：保存到 localStorage
            console.log('保存心情到本地存储');
            await saveMoods(moods);
        }
    } else {
        const newMood = {
            user_id: currentUser ? parseInt(currentUser.id) : 1,
            mood,
            note,
            date
        };
        
        console.log('新心情数据:', JSON.stringify(newMood));
        
        if (useSupabase() && currentUser) {
            // Supabase 模式：保存到数据库
            console.log('保存心情到 Supabase');
            const createdMood = await DB.moods.create(newMood);
            console.log('创建结果:', createdMood);
            if (!createdMood) {
                alert('保存心情失败，请稍后重试');
                return;
            }
        } else {
            // 本地存储模式：保存到 localStorage
            console.log('保存心情到本地存储');
            moods.push(newMood);
            await saveMoods(moods);
        }
    }
    
    renderMoodHistory();
    
    // 重置选择
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
    document.getElementById('mood-note').value = '';
    
    alert('心情已保存！');
}

async function renderMoodHistory() {
    const moods = await getMoods();
    const historyList = document.getElementById('mood-history-list');
    
    // 按日期倒序排序（添加安全检查）
    moods.sort((a, b) => {
        if (!a.date || !b.date) return 0;
        return b.date.localeCompare(a.date);
    });
    
    if (moods.length === 0) {
        historyList.innerHTML = `
            <div class="text-center py-20">
                <i class="fas fa-heart text-4xl text-light-brown mb-4"></i>
                <p class="text-warm-brown">还没有心情记录</p>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = moods.map(mood => {
        const date = new Date(mood.date);
        const formattedDate = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
        const moodEmoji = getMoodEmoji(mood.mood);
        
        return `
            <div class="history-item">
                <div class="history-mood">${moodEmoji}</div>
                <div class="history-content">
                    <div class="history-date">${formattedDate}</div>
                    <div class="history-note">${mood.note || '心情不错'}</div>
                </div>
            </div>
        `;
    }).join('');
}

function getMoodEmoji(mood) {
    const emojis = {
        5: '😀',
        4: '😊',
        3: '😐',
        2: '😟',
        1: '😢'
    };
    return emojis[mood] || '😐';
}

// 登录功能
function setupLogin() {
    // 密码显示/隐藏切换
    const passwordToggle = document.getElementById('password-toggle');
    const passwordInput = document.getElementById('login-password');
    
    passwordToggle.addEventListener('click', () => {
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        passwordToggle.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });
    
    // 登录按钮点击事件
    const loginBtn = document.getElementById('login-btn');
    loginBtn.addEventListener('click', handleLogin);
    
    // 回车键登录
    document.getElementById('login-password').addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            handleLogin();
        }
    });
    
    // 注册链接点击事件
    document.getElementById('register-link').addEventListener('click', (e) => {
        e.preventDefault();
        showRegisterPage();
    });
    
    // 忘记密码链接点击事件
    document.querySelector('.forgot-password').addEventListener('click', (e) => {
        e.preventDefault();
        alert('请联系管理员重置密码！');
    });
}

// 注册功能
function setupRegister() {
    console.log('=== setupRegister 函数被调用 ===');
    
    // 密码显示切换
    const passwordToggle = document.getElementById('register-password-toggle');
    const passwordInput = document.getElementById('register-password');
    
    passwordToggle.addEventListener('click', () => {
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        passwordToggle.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });
    
    const passwordToggle2 = document.getElementById('register-password-confirm-toggle');
    const passwordInput2 = document.getElementById('register-password-confirm');
    
    passwordToggle2.addEventListener('click', () => {
        const type = passwordInput2.type === 'password' ? 'text' : 'password';
        passwordInput2.type = type;
        passwordToggle2.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });
    
    // 注册按钮点击事件
    const registerBtn = document.getElementById('register-btn');
    registerBtn.addEventListener('click', handleRegister);
    
    // 回车键注册
    document.getElementById('register-password-confirm').addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            handleRegister();
        }
    });
    
    // 返回登录链接点击事件
    document.getElementById('back-to-login').addEventListener('click', (e) => {
        e.preventDefault();
        showLoginPage();
    });
}

function showLoginPage() {
    document.getElementById('register-page').classList.remove('active');
    document.getElementById('login-page').classList.add('active');
}

function showRegisterPage() {
    document.getElementById('login-page').classList.remove('active');
    document.getElementById('register-page').classList.add('active');
}

async function handleRegister() {
    console.log('=== 开始注册 ===');
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value.trim();
    const passwordConfirm = document.getElementById('register-password-confirm').value.trim();
    const agreeTerms = document.getElementById('agree-terms').checked;
    
    console.log('用户名:', username);
    console.log('密码长度:', password.length);
    console.log('是否同意条款:', agreeTerms);
    console.log('使用 Supabase:', useSupabase());
    
    // 验证输入
    if (!username) {
        alert('请输入用户名');
        return;
    }
    
    if (!password) {
        alert('请输入密码');
        return;
    }
    
    if (password.length < 6) {
        alert('密码长度至少6位');
        return;
    }
    
    if (password !== passwordConfirm) {
        alert('两次输入的密码不一致');
        return;
    }
    
    if (!agreeTerms) {
        alert('请同意服务条款');
        return;
    }
    
    let existingUser;
    
    if (useSupabase()) {
        // Supabase 模式：检查用户名是否已存在
        console.log('检查用户名是否已存在...');
        existingUser = await DB.users.findByUsername(username);
        console.log('查询结果:', existingUser);
    } else {
        // 本地存储模式：检查用户名是否已存在
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        existingUser = users.find(u => u.username === username);
    }
    
    if (existingUser) {
        alert('用户名已存在');
        return;
    }
    
    // 创建新用户
    const newUser = {
        username,
        password
    };
    
    if (useSupabase()) {
        // Supabase 模式：保存到数据库（id 自动生成）
        console.log('尝试创建用户:', newUser);
        const createdUser = await DB.users.create(newUser);
        console.log('创建结果:', createdUser);
        if (!createdUser) {
            alert('注册失败，请检查控制台错误信息');
            console.error('注册失败，请检查 Supabase 配置和网络连接');
            return;
        }
        console.log('用户创建成功！');
    } else {
        // 本地存储模式：保存到 localStorage（需要手动生成 ID）
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        const userWithId = {
            ...newUser,
            id: Date.now()
        };
        users.push(userWithId);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }
    
    // 显示注册成功消息
    alert(`注册成功！请使用您的账号登录`);
    
    // 返回登录页面
    showLoginPage();
    
    // 清空注册表单
    document.getElementById('register-username').value = '';
    document.getElementById('register-password').value = '';
    document.getElementById('register-password-confirm').value = '';
    document.getElementById('agree-terms').checked = false;
}

async function handleLogin() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    
    if (!username || !password) {
        alert('请输入用户名和密码');
        return;
    }
    
    let user;
    
    if (useSupabase()) {
        // Supabase 模式：从数据库验证用户
        user = await DB.users.findByUsername(username);
        if (user && user.password === password) {
            currentUser = user;
        }
    } else {
        // 本地存储模式：从 localStorage 验证用户
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        user = users.find(u => u.username === username && u.password === password);
        if (user) {
            currentUser = user;
        }
    }
    
    if (user) {
        // 登录成功
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
        
        // 记住我
        if (document.getElementById('remember-me').checked) {
            localStorage.setItem('remember_username', username);
        } else {
            localStorage.removeItem('remember_username');
        }
        
        // 隐藏登录页面，显示主页面
        document.getElementById('login-page').classList.remove('active');
        document.getElementById('task-page').classList.add('active');
        
        // 初始化主页面功能
        await initData();
        setupNavigation();
        setupTaskPage();
        setupCalendar();
        setupStatsPage();
        setupMoodPage();
        scheduleReminders();
        
        // 显示欢迎消息
        alert(`欢迎回来，${user.username}！`);
    } else {
        alert('用户名或密码错误');
    }
}

// 检查是否已登录
function checkLogin() {
    const currentUserData = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    
    if (currentUserData) {
        // 已登录，设置当前用户
        currentUser = JSON.parse(currentUserData);
        
        // 隐藏登录页面
        document.getElementById('login-page').classList.remove('active');
        document.getElementById('task-page').classList.add('active');
        return true;
    }
    
    // 未登录，检查是否有记住的用户名
    const rememberUsername = localStorage.getItem('remember_username');
    if (rememberUsername) {
        document.getElementById('login-username').value = rememberUsername;
        document.getElementById('remember-me').checked = true;
    }
    
    return false;
}

// 退出登录
function handleLogout() {
    console.log('退出登录按钮被点击');
    if (confirm('确定要退出登录吗？')) {
        console.log('确认退出登录');
        // 清除登录状态
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        currentUser = null;
        
        // 隐藏所有页面
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // 同时隐藏注册页面
        document.getElementById('register-page').classList.remove('active');
        
        // 显示登录页面
        const loginPage = document.getElementById('login-page');
        loginPage.classList.add('active');
        console.log('登录页面已显示', loginPage.classList);
        
        // 关闭用户菜单
        document.querySelectorAll('.user-dropdown').forEach(dropdown => {
            dropdown.classList.remove('active');
        });
        
        // 清空表单
        document.getElementById('login-username').value = '';
        document.getElementById('login-password').value = '';
    }
}

// 设置用户菜单
function setupUserMenu() {
    // 点击用户菜单按钮
    document.querySelectorAll('.user-menu-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const dropdown = btn.nextElementSibling;
            dropdown.classList.toggle('active');
        });
    });
    
    // 点击其他地方关闭菜单
    document.addEventListener('click', () => {
        document.querySelectorAll('.user-dropdown').forEach(dropdown => {
            dropdown.classList.remove('active');
        });
    });
    
    // 更新用户名显示
    const currentUserData = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (currentUserData) {
        const user = JSON.parse(currentUserData);
        document.querySelectorAll('#current-username, .current-username-display').forEach(el => {
            el.textContent = user.username || '用户';
        });
    }
}

// 新增存储键
const STORAGE_KEYS = {
    CURRENT_USER: 'timeline_current_user',
    USERS: 'timeline_users',
    TASKS: 'timeline_tasks',
    MOODS: 'timeline_moods',
    TAGS: 'timeline_tags',
    HABITS: 'timeline_habits',
    HABIT_RECORDS: 'timeline_habit_records',
    NOTES: 'timeline_notes',
    PLANS: 'timeline_plans'
};

// 标签功能
async function getTags() {
    if (useSupabase() && currentUser) {
        return await DB.tags.getAll(parseInt(currentUser.id));
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TAGS) || '[]');
}

async function saveTags(tags) {
    if (useSupabase() && currentUser) {
        return true;
    }
    localStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(tags));
}

// 习惯功能
async function getHabits() {
    if (useSupabase() && currentUser) {
        return await DB.habits.getAll(parseInt(currentUser.id));
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.HABITS) || '[]');
}

async function saveHabits(habits) {
    if (useSupabase() && currentUser) {
        return true;
    }
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
}

async function getHabitRecords() {
    if (useSupabase() && currentUser) {
        return await DB.habitRecords.getAll(parseInt(currentUser.id));
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.HABIT_RECORDS) || '[]');
}

async function saveHabitRecords(records) {
    if (useSupabase() && currentUser) {
        return true;
    }
    localStorage.setItem(STORAGE_KEYS.HABIT_RECORDS, JSON.stringify(records));
}

// 备忘录功能
async function getNotes() {
    if (useSupabase() && currentUser) {
        return await DB.notes.getAll(parseInt(currentUser.id));
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTES) || '[]');
}

async function saveNotes(notes) {
    if (useSupabase() && currentUser) {
        return true;
    }
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
}

// 初始化新功能数据
async function initNewFeaturesData() {
    if (!localStorage.getItem(STORAGE_KEYS.TAGS)) {
        const initialTags = [
            { id: 1, name: '工作', color: '#C75B5B' },
            { id: 2, name: '生活', color: '#8FBC8F' },
            { id: 3, name: '学习', color: '#87CEEB' },
            { id: 4, name: '健康', color: '#E8C07D' },
            { id: 5, name: '娱乐', color: '#DDA0DD' }
        ];
        localStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(initialTags));
    }

    if (!localStorage.getItem(STORAGE_KEYS.HABITS)) {
        const initialHabits = [
            { id: 1, name: '早起', icon: '🌅', color: '#FFB6C1', target_days: 7, reminder_time: '07:00' },
            { id: 2, name: '阅读', icon: '📚', color: '#87CEEB', target_days: 5, reminder_time: '20:00' },
            { id: 3, name: '运动', icon: '🏃', color: '#8FBC8F', target_days: 3, reminder_time: '18:00' }
        ];
        localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(initialHabits));
    }

    if (!localStorage.getItem(STORAGE_KEYS.HABIT_RECORDS)) {
        const today = new Date();
        const records = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            if (i < 3) {
                records.push({ habit_id: 1, date: dateStr, completed: true });
                records.push({ habit_id: 2, date: dateStr, completed: i % 2 === 0 });
            }
        }
        localStorage.setItem(STORAGE_KEYS.HABIT_RECORDS, JSON.stringify(records));
    }

    if (!localStorage.getItem(STORAGE_KEYS.NOTES)) {
        const initialNotes = [
            {
                id: 1,
                title: '购物清单',
                content: '牛奶、面包、鸡蛋、水果',
                category: '生活',
                pinned: true,
                color: '#FFE4B5',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                id: 2,
                title: '会议要点',
                content: '1. 项目进度汇报\n2. 下周计划讨论\n3. 资源分配问题',
                category: '工作',
                pinned: false,
                color: '#FFFFFF',
                created_at: new Date(Date.now() - 86400000).toISOString(),
                updated_at: new Date(Date.now() - 86400000).toISOString()
            }
        ];
        localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(initialNotes));
    }
}

// 搜索功能
function setupSearch() {
    const searchInput = document.getElementById('task-search');
    const searchClear = document.getElementById('search-clear');

    searchInput.addEventListener('input', async (e) => {
        const query = e.target.value.trim();
        searchClear.style.display = query ? 'block' : 'none';
        
        if (query) {
            await filterTasks('all', query);
        } else {
            const activeFilter = document.querySelector('.filter-btn.active');
            await filterTasks(activeFilter ? activeFilter.dataset.filter : 'upcoming');
        }
    });

    searchClear.addEventListener('click', () => {
        searchInput.value = '';
        searchClear.style.display = 'none';
        const activeFilter = document.querySelector('.filter-btn.active');
        filterTasks(activeFilter ? activeFilter.dataset.filter : 'upcoming');
    });
}

// 更新筛选任务函数支持搜索
async function filterTasks(filter, searchQuery = '') {
    const tasks = await getTasks();
    const taskList = document.getElementById('task-list');
    
    let filteredTasks = tasks;
    
    if (filter === 'today') {
        const today = new Date().toISOString().split('T')[0];
        filteredTasks = tasks.filter(t => t.date && t.date === today);
    } else if (filter === 'upcoming') {
        const today = new Date().toISOString().split('T')[0];
        filteredTasks = tasks.filter(t => t.date && t.date > today);
    }
    
    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filteredTasks = filteredTasks.filter(t => 
            t.title.toLowerCase().includes(query) ||
            (t.description && t.description.toLowerCase().includes(query))
        );
    }
    
    filteredTasks.sort((a, b) => {
        const aDate = a.date || '';
        const bDate = b.date || '';
        const aTime = a.time || '';
        const bTime = b.time || '';
        if (aDate !== bDate) return bDate.localeCompare(aDate);
        return bTime.localeCompare(bTime);
    });
    
    renderTaskList(filteredTasks);
}

// 更新任务渲染支持标签
function renderTaskList(tasks) {
    const taskList = document.getElementById('task-list');
    
    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="text-center py-20">
                <i class="fas fa-inbox text-4xl text-light-brown mb-4"></i>
                <p class="text-warm-brown">暂无任务</p>
            </div>
        `;
        return;
    }
    
    taskList.innerHTML = tasks.map(task => {
        const tagHtml = task.tags && task.tags.length > 0 ? 
            `<div class="task-tags" style="margin-top: 4px;">
                ${task.tags.map(tag => `<span class="tag-item" style="background:${tag.color}20; color:${tag.color}; border-color:${tag.color};">${tag.name}</span>`).join('')}
            </div>` : '';
        
        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-checkbox ${task.completed ? 'completed' : ''}" onclick="toggleTask(${task.id})">
                    ${task.completed ? '<i class="fas fa-check"></i>' : ''}
                </div>
                <div class="task-content">
                    <div class="task-title">${task.title}</div>
                    <div class="task-desc">${task.description}</div>
                    ${tagHtml}
                    <div class="task-meta">
                        <span class="priority-dot ${task.priority}"></span>
                        <span>${formatDate(task.date)} ${task.time}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 习惯追踪页面设置
function setupHabitPage() {
    document.getElementById('add-habit-btn').addEventListener('click', openHabitModal);
    document.getElementById('close-habit-modal').addEventListener('click', closeHabitModal);
    document.getElementById('submit-habit').addEventListener('click', submitHabit);
    
    document.querySelectorAll('.color-option').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('selected'));
            btn.classList.add('selected');
        });
    });
    
    document.getElementById('reminder-toggle').addEventListener('click', function() {
        this.classList.toggle('active');
        const timeInput = document.getElementById('habit-reminder-time');
        if (this.classList.contains('active')) {
            timeInput.style.opacity = '1';
        } else {
            timeInput.style.opacity = '0.5';
        }
    });
    
    document.getElementById('create-plan-btn').addEventListener('click', openPlanModal);
    document.getElementById('close-plan-modal').addEventListener('click', closePlanModal);
    document.getElementById('plan-next-btn').addEventListener('click', planNextStep);
    document.getElementById('plan-prev-btn').addEventListener('click', planPrevStep);
    document.getElementById('plan-create-btn').addEventListener('click', createPlan);
    
    document.querySelectorAll('.plan-type-btn').forEach(btn => {
        btn.addEventListener('click', () => selectPlanType(btn.dataset.type));
    });
    
    renderPlans();
    renderHabits();
}

async function renderHabits() {
    const habits = await getHabits();
    const records = await getHabitRecords();
    const habitsList = document.getElementById('habits-list');
    
    if (habits.length === 0) {
        habitsList.innerHTML = `
            <div class="text-center py-20">
                <i class="fas fa-star text-4xl text-light-brown mb-4"></i>
                <p class="text-warm-brown">还没有习惯，添加一个吧</p>
            </div>
        `;
        return;
    }
    
    habitsList.innerHTML = habits.map(habit => {
        const streak = calculateStreak(habit.id, records);
        const calendarHtml = renderHabitCalendar(habit.id, records);
        const reminderHtml = habit.reminder_enabled && habit.reminder_time ? 
            `<div class="habit-reminder"><i class="fas fa-bell"></i> 每天${habit.reminder_time}提醒</div>` : '';
        
        return `
            <div class="habit-card">
                <div class="habit-header">
                    <div class="habit-info">
                        <div class="habit-icon" style="background:${habit.color}">${habit.icon}</div>
                        <div>
                            <div class="habit-name">${habit.name}</div>
                            <div style="font-size:12px; color:var(--warm-brown);">目标：${habit.target_days}天/周</div>
                        </div>
                    </div>
                    <div class="habit-progress-info">
                        <div class="habit-progress-text">连续</div>
                        <div class="habit-streak">${streak}</div>
                    </div>
                </div>
                ${reminderHtml}
                <div class="habit-calendar">
                    ${calendarHtml}
                </div>
            </div>
        `;
    }).join('');

    document.querySelectorAll('.habit-day-box').forEach(box => {
        box.addEventListener('click', async () => {
            const habitId = parseInt(box.dataset.habitId);
            const date = box.dataset.date;
            await toggleHabitRecord(habitId, date);
        });
    });
}

function calculateStreak(habitId, records) {
    const habitRecords = records
        .filter(r => r.habit_id === habitId && r.completed)
        .map(r => r.date)
        .sort();
    
    if (habitRecords.length === 0) return 0;
    
    let streak = 0;
    const today = new Date();
    let checkDate = new Date(today);
    
    while (true) {
        const dateStr = checkDate.toISOString().split('T')[0];
        if (habitRecords.includes(dateStr)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }
    
    return streak;
}

function renderHabitCalendar(habitId, records) {
    const today = new Date();
    const days = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const isCompleted = records.some(r => r.habit_id === habitId && r.date === dateStr && r.completed);
        const isToday = i === 0;
        
        days.push(`
            <div class="habit-day-box ${isCompleted ? 'completed' : ''} ${isToday ? 'today' : ''}" 
                 data-habit-id="${habitId}" data-date="${dateStr}">
                ${date.getDate()}
            </div>
        `);
    }
    
    return days.join('');
}

async function toggleHabitRecord(habitId, date) {
    const records = await getHabitRecords();
    const existing = records.find(r => r.habit_id === habitId && r.date === date);
    
    if (existing) {
        existing.completed = !existing.completed;
    } else {
        records.push({ habit_id: habitId, date, completed: true });
    }
    
    await saveHabitRecords(records);
    await renderHabits();
}

function openHabitModal() {
    document.getElementById('habit-modal').classList.add('active');
    document.getElementById('habit-name').value = '';
    document.getElementById('habit-target-days').value = 7;
    document.getElementById('habit-reminder-time').value = '09:00';
    document.getElementById('habit-reminder-time').style.opacity = '0.5';
    document.getElementById('reminder-toggle').classList.remove('active');
    document.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('selected'));
}

function closeHabitModal() {
    document.getElementById('habit-modal').classList.remove('active');
}

async function submitHabit() {
    const name = document.getElementById('habit-name').value.trim();
    const targetDays = parseInt(document.getElementById('habit-target-days').value);
    const selectedColorBtn = document.querySelector('.color-option.selected');
    const color = selectedColorBtn ? selectedColorBtn.dataset.color : '#FFB6C1';
    const reminderTime = document.getElementById('habit-reminder-time').value;
    const reminderEnabled = document.getElementById('reminder-toggle').classList.contains('active');
    
    if (!name) {
        alert('请输入习惯名称');
        return;
    }
    
    const icons = ['🌟', '💪', '📚', '🏃', '🎯', '✨'];
    const icon = icons[Math.floor(Math.random() * icons.length)];
    
    const newHabit = {
        id: Date.now(),
        name,
        icon,
        color,
        target_days: targetDays || 7,
        reminder_time: reminderEnabled ? reminderTime : '',
        reminder_enabled: reminderEnabled
    };
    
    const habits = await getHabits();
    habits.push(newHabit);
    await saveHabits(habits);
    
    closeHabitModal();
    await renderHabits();
}

// 计划功能
let currentPlanStep = 1;
let selectedPlanType = '';
let planData = {};

function openPlanModal() {
    currentPlanStep = 1;
    selectedPlanType = '';
    planData = {};
    document.getElementById('plan-modal').classList.add('active');
    updateWizardStep(1);
}

function closePlanModal() {
    document.getElementById('plan-modal').classList.remove('active');
}

function updateWizardStep(step) {
    currentPlanStep = step;
    
    document.querySelectorAll('.wizard-step').forEach(s => s.classList.remove('active'));
    document.querySelector(`.wizard-step[data-step="${step}"]`).classList.add('active');
    
    document.querySelectorAll('.wizard-page').forEach(p => p.style.display = 'none');
    document.getElementById(`wizard-page-${step}`).style.display = 'block';
    
    const prevBtn = document.getElementById('plan-prev-btn');
    const nextBtn = document.getElementById('plan-next-btn');
    const createBtn = document.getElementById('plan-create-btn');
    
    if (step === 1) {
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'block';
        createBtn.style.display = 'none';
        document.querySelectorAll('.exam-field').forEach(f => f.style.display = 'none');
        document.querySelectorAll('.hobby-field').forEach(f => f.style.display = 'none');
    } else if (step === 2) {
        prevBtn.style.display = 'block';
        nextBtn.style.display = 'block';
        createBtn.style.display = 'none';
        if (selectedPlanType === 'exam') {
            document.querySelectorAll('.exam-field').forEach(f => f.style.display = 'block');
            document.querySelectorAll('.hobby-field').forEach(f => f.style.display = 'none');
        } else {
            document.querySelectorAll('.exam-field').forEach(f => f.style.display = 'none');
            document.querySelectorAll('.hobby-field').forEach(f => f.style.display = 'block');
        }
    } else {
        prevBtn.style.display = 'block';
        nextBtn.style.display = 'none';
        createBtn.style.display = 'block';
        generatePlanPreview();
    }
}

function selectPlanType(type) {
    selectedPlanType = type;
    document.querySelectorAll('.plan-type-btn').forEach(b => b.style.borderColor = '');
    document.querySelector(`.plan-type-btn[data-type="${type}"]`).style.borderColor = 'var(--warm-brown)';
}

function planNextStep() {
    if (currentPlanStep === 1) {
        if (!selectedPlanType) {
            alert('请选择计划类型');
            return;
        }
        updateWizardStep(2);
    } else if (currentPlanStep === 2) {
        const name = document.getElementById('plan-name').value.trim();
        if (!name) {
            alert('请输入计划名称');
            return;
        }
        
        planData = {
            name,
            type: selectedPlanType,
            dailyHours: parseFloat(document.getElementById('plan-daily-hours').value) || 2,
            duration: parseInt(document.getElementById('plan-duration').value) || 8
        };
        
        if (selectedPlanType === 'exam') {
            planData.examDate = document.getElementById('plan-exam-date').value;
            planData.subjects = document.getElementById('plan-subjects').value.split(',').map(s => s.trim()).filter(s => s);
            if (!planData.examDate) {
                alert('请选择考试日期');
                return;
            }
            if (planData.subjects.length === 0) {
                alert('请输入考试科目');
                return;
            }
        } else {
            planData.skill = document.getElementById('plan-skill').value.trim();
            planData.level = document.getElementById('plan-level').value;
            if (!planData.skill) {
                alert('请输入目标技能');
                return;
            }
        }
        
        updateWizardStep(3);
    }
}

function planPrevStep() {
    updateWizardStep(currentPlanStep - 1);
}

function generatePlanPreview() {
    const content = document.getElementById('plan-preview-content');
    let html = `
        <div class="plan-preview-item">
            <span class="label">计划名称</span>
            <span class="value">${planData.name}</span>
        </div>
        <div class="plan-preview-item">
            <span class="label">计划类型</span>
            <span class="value">${planData.type === 'exam' ? '备考计划' : '培养爱好'}</span>
        </div>
        <div class="plan-preview-item">
            <span class="label">每日学习时间</span>
            <span class="value">${planData.dailyHours}小时</span>
        </div>
        <div class="plan-preview-item">
            <span class="label">目标时长</span>
            <span class="value">${planData.duration}周</span>
        </div>
    `;
    
    if (planData.type === 'exam') {
        html += `
            <div class="plan-preview-item">
                <span class="label">考试日期</span>
                <span class="value">${planData.examDate}</span>
            </div>
            <div class="plan-preview-item">
                <span class="label">考试科目</span>
                <span class="value">${planData.subjects.join('、')}</span>
            </div>
        `;
    } else {
        html += `
            <div class="plan-preview-item">
                <span class="label">目标技能</span>
                <span class="value">${planData.skill}</span>
            </div>
            <div class="plan-preview-item">
                <span class="label">当前水平</span>
                <span class="value">${planData.level === 'beginner' ? '零基础' : planData.level === 'intermediate' ? '入门' : '进阶'}</span>
            </div>
        `;
    }
    
    html += '<div class="plan-preview-milestones">';
    html += '<h5>计划里程碑</h5>';
    
    const milestones = planData.type === 'exam' ? generateExamMilestones() : generateHobbyMilestones();
    milestones.forEach((m, i) => {
        html += `<div class="milestone-item">第${i + 1}周: ${m}</div>`;
    });
    
    html += '</div>';
    
    content.innerHTML = html;
}

function generateExamMilestones() {
    const milestones = [];
    const weeks = planData.duration;
    const subjects = planData.subjects;
    
    for (let i = 1; i <= weeks; i++) {
        if (i <= Math.floor(weeks * 0.3)) {
            milestones.push(`基础阶段：复习${subjects.join('、')}基础知识`);
        } else if (i <= Math.floor(weeks * 0.7)) {
            milestones.push(`强化阶段：专项练习与模拟测试`);
        } else {
            milestones.push(`冲刺阶段：综合复习与错题整理`);
        }
    }
    
    return milestones;
}

function generateHobbyMilestones() {
    const milestones = [];
    const weeks = planData.duration;
    const skill = planData.skill;
    
    for (let i = 1; i <= weeks; i++) {
        if (i <= Math.floor(weeks * 0.25)) {
            milestones.push(`入门：学习${skill}基础概念与工具使用`);
        } else if (i <= Math.floor(weeks * 0.5)) {
            milestones.push(`练习：基础技能训练与简单作品创作`);
        } else if (i <= Math.floor(weeks * 0.75)) {
            milestones.push(`进阶：深入学习技巧与完整作品制作`);
        } else {
            milestones.push(`巩固：综合练习与作品展示`);
        }
    }
    
    return milestones;
}

async function createPlan() {
    const plan = {
        id: Date.now(),
        ...planData,
        startDate: new Date().toISOString().split('T')[0],
        endDate: calculateEndDate(planData.duration),
        status: 'in_progress',
        progress: 0,
        generatedHabits: [],
        generatedTasks: [],
        milestones: planData.type === 'exam' ? generateExamMilestones() : generateHobbyMilestones(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    const plans = await getPlans();
    plans.push(plan);
    await savePlans(plans);
    
    await generatePlanHabits(plan);
    await generatePlanTasks(plan);
    
    closePlanModal();
    await renderPlans();
    await renderHabits();
    const tasks = await getTasks();
    renderTaskList(tasks);
}

function calculateEndDate(weeks) {
    const date = new Date();
    date.setDate(date.getDate() + weeks * 7);
    return date.toISOString().split('T')[0];
}

async function generatePlanHabits(plan) {
    const habits = await getHabits();
    const habitName = plan.type === 'exam' ? '备考学习' : `练习${plan.skill}`;
    
    const habit = {
        id: Date.now(),
        name: habitName,
        icon: plan.type === 'exam' ? '📚' : '🎯',
        color: plan.type === 'exam' ? '#3B82F6' : '#EC4899',
        target_days: plan.duration * 7,
        reminder_time: '',
        reminder_enabled: false
    };
    
    habits.push(habit);
    await saveHabits(habits);
    
    plan.generatedHabits.push(habit.id);
    const plans = await getPlans();
    const idx = plans.findIndex(p => p.id === plan.id);
    if (idx !== -1) {
        plans[idx] = plan;
        await savePlans(plans);
    }
}

async function generatePlanTasks(plan) {
    const tasks = await getTasks();
    const tags = await getTags();
    let studyTag = tags.find(t => t.name === '学习');
    if (!studyTag) {
        studyTag = { id: Date.now(), name: '学习', color: '#87CEEB' };
        tags.push(studyTag);
        await saveTags(tags);
    }
    
    const baseDate = new Date();
    
    for (let i = 0; i < plan.duration; i++) {
        const date = new Date(baseDate);
        date.setDate(date.getDate() + i * 7);
        
        const task = {
            id: Date.now() + i,
            title: `${plan.name} - 第${i + 1}周计划`,
            description: plan.milestones[i] || '按计划学习',
            due_date: date.toISOString().split('T')[0],
            priority: 'high',
            completed: false,
            tags: [studyTag],
            createdAt: new Date().toISOString()
        };
        
        tasks.push(task);
    }
    
    await saveTasks(tasks);
    
    plan.generatedTasks = tasks.slice(-plan.duration).map(t => t.id);
    const plans = await getPlans();
    const idx = plans.findIndex(p => p.id === plan.id);
    if (idx !== -1) {
        plans[idx] = plan;
        await savePlans(plans);
    }
}

async function getPlans() {
    if (useSupabase() && currentUser) {
        return await DB.plans.getAll(parseInt(currentUser.id));
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PLANS) || '[]');
}

async function savePlans(plans) {
    if (useSupabase() && currentUser) {
        return true;
    }
    localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(plans));
}

async function renderPlans() {
    const plans = await getPlans();
    const container = document.getElementById('plans-list');
    
    if (plans.length === 0) {
        container.innerHTML = '';
        return;
    }
    
    let html = '';
    plans.forEach(plan => {
        const startDate = new Date(plan.startDate);
        const endDate = new Date(plan.endDate);
        const today = new Date();
        const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        const elapsedDays = Math.max(0, Math.floor((today - startDate) / (1000 * 60 * 60 * 24)));
        const progress = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
        
        let statusClass = 'in-progress';
        let statusText = '进行中';
        if (progress >= 100) {
            statusClass = 'completed';
            statusText = '已完成';
        } else if (today > endDate) {
            statusClass = 'expired';
            statusText = '已过期';
        }
        
        html += `
            <div class="plan-card">
                <div class="plan-header">
                    <div class="plan-title">
                        <i class="fas ${plan.type === 'exam' ? 'fa-graduation-cap' : 'fa-palette'}"></i>
                        ${plan.name}
                    </div>
                    <span class="plan-status ${statusClass}">${statusText}</span>
                </div>
                <div class="plan-info">
                    <span><i class="fas fa-calendar"></i> ${formatDate(plan.startDate)} - ${formatDate(plan.endDate)}</span>
                    <span><i class="fas fa-clock"></i> ${plan.dailyHours}小时/天</span>
                </div>
                <div class="plan-progress">
                    <div class="plan-progress-bar">
                        <div class="plan-progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <div class="plan-progress-text">进度: ${progress}% (${elapsedDays}/${totalDays}天)</div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
}

// 备忘录页面设置
function setupNotesPage() {
    document.getElementById('add-note-btn').addEventListener('click', openNoteModal);
    document.getElementById('close-note-modal').addEventListener('click', closeNoteModal);
    document.getElementById('submit-note').addEventListener('click', submitNote);
    
    document.getElementById('note-pin-btn').addEventListener('click', function() {
        this.classList.toggle('active');
    });
    
    const filterBtns = document.querySelectorAll('.notes-filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderNotes(btn.dataset.filter);
        });
    });
    
    renderNotes('all');
}

async function renderNotes(filter = 'all') {
    const notes = await getNotes();
    
    let filteredNotes = notes;
    if (filter === 'pinned') {
        filteredNotes = notes.filter(n => n.pinned);
    }
    
    filteredNotes.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return new Date(b.updated_at) - new Date(a.updated_at);
    });
    
    const notesGrid = document.getElementById('notes-grid');
    
    if (filteredNotes.length === 0) {
        notesGrid.innerHTML = `
            <div class="text-center py-20" style="grid-column: 1/-1;">
                <i class="fas fa-sticky-note text-4xl text-light-brown mb-4"></i>
                <p class="text-warm-brown">还没有备忘录</p>
            </div>
        `;
        return;
    }
    
    notesGrid.innerHTML = filteredNotes.map(note => {
        const date = new Date(note.updated_at);
        const formattedDate = `${date.getMonth() + 1}/${date.getDate()}`;
        
        return `
            <div class="note-card ${note.pinned ? 'pinned' : ''}" 
                 style="background:${note.color || '#FFFFFF'};"
                 onclick="openNoteModal(${note.id})">
                <div class="note-title">${note.title}</div>
                <div class="note-content-preview">${note.content || ''}</div>
                <div class="note-meta">
                    <span>${note.category || '默认'}</span>
                    <span>${formattedDate}</span>
                </div>
            </div>
        `;
    }).join('');
}

let editingNoteId = null;

function openNoteModal(noteId = null) {
    editingNoteId = noteId;
    const modal = document.getElementById('note-modal');
    const title = document.getElementById('note-title');
    const content = document.getElementById('note-content');
    const pinBtn = document.getElementById('note-pin-btn');
    
    modal.classList.add('active');
    
    if (noteId) {
        const notes = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTES) || '[]');
        const note = notes.find(n => n.id === noteId);
        if (note) {
            title.value = note.title;
            content.value = note.content || '';
            pinBtn.classList.toggle('active', note.pinned);
        }
    } else {
        title.value = '';
        content.value = '';
        pinBtn.classList.remove('active');
    }
}

function closeNoteModal() {
    document.getElementById('note-modal').classList.remove('active');
    editingNoteId = null;
}

async function submitNote() {
    const title = document.getElementById('note-title').value.trim();
    const content = document.getElementById('note-content').value.trim();
    const pinned = document.getElementById('note-pin-btn').classList.contains('active');
    
    if (!title) {
        alert('请输入标题');
        return;
    }
    
    const notes = await getNotes();
    const now = new Date().toISOString();
    
    if (editingNoteId) {
        const index = notes.findIndex(n => n.id === editingNoteId);
        if (index !== -1) {
            notes[index] = {
                ...notes[index],
                title,
                content,
                pinned,
                updated_at: now
            };
        }
    } else {
        const colors = ['#FFFFFF', '#FEF3C7', '#DBEAFE', '#D1FAE5', '#FCE7F3', '#E0E7FF'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        notes.push({
            id: Date.now(),
            title,
            content,
            category: 'default',
            pinned,
            color,
            created_at: now,
            updated_at: now
        });
    }
    
    await saveNotes(notes);
    closeNoteModal();
    
    const activeFilter = document.querySelector('.notes-filter-btn.active');
    await renderNotes(activeFilter ? activeFilter.dataset.filter : 'all');
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', async () => {
    setupLogin();
    setupRegister();
    setupUserMenu();
    
    const isLoggedIn = checkLogin();
    
    if (isLoggedIn) {
        await initData();
        await initNewFeaturesData();
        setupNavigation();
        setupTaskPage();
        setupCalendar();
        setupStatsPage();
        setupMoodPage();
        setupHabitPage();
        setupNotesPage();
        setupSearch();
        await scheduleReminders();
    }
});