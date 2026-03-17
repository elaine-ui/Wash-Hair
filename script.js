// 全局变量
let currentDate = new Date();
let currentUser = null;
let currentChatFriend = null;
let currentSelectedDate = null;

// 初始化应用
function initApp() {
    // 检查是否已登录
    checkLoginStatus();
    
    // 添加登录/注册相关事件监听器
    document.getElementById('login-tab').addEventListener('click', () => switchAuthTab('login'));
    document.getElementById('register-tab').addEventListener('click', () => switchAuthTab('register'));
    document.getElementById('login-btn').addEventListener('click', login);
    document.getElementById('register-btn').addEventListener('click', register);
    document.getElementById('logout-btn').addEventListener('click', logout);
    
    // 添加设置相关事件监听器
    document.getElementById('settings-btn').addEventListener('click', openSettings);
    document.getElementById('close-settings').addEventListener('click', closeSettings);
    document.getElementById('toggle-password').addEventListener('click', togglePassword);
    document.getElementById('delete-all-records-btn').addEventListener('click', deleteAllRecords);
    document.getElementById('delete-account-btn').addEventListener('click', deleteAccount);
    
    // 添加找回密码相关事件监听器
    document.getElementById('forgot-password-btn').addEventListener('click', openForgotPassword);
    document.getElementById('send-code-btn').addEventListener('click', sendVerificationCode);
    document.getElementById('reset-password-btn').addEventListener('click', resetPassword);
    
    // 添加手机验证码登录相关事件监听器
    document.getElementById('phone-login-option').addEventListener('click', openPhoneLogin);
    document.getElementById('phone-login-send-code').addEventListener('click', sendPhoneLoginCode);
    document.getElementById('phone-login-btn').addEventListener('click', phoneLogin);
    
    // 添加日期记录详情相关事件监听器
    document.getElementById('add-event-btn').addEventListener('click', addEventToDay);
    
    // 添加好友相关事件监听器
    document.getElementById('friends-btn').addEventListener('click', openFriends);
    document.getElementById('add-friend-btn').addEventListener('click', addFriend);
    
    // 添加聊天相关事件监听器
    document.getElementById('send-message-btn').addEventListener('click', sendMessage);
    document.getElementById('chat-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // 添加应用功能事件监听器
    document.getElementById('wash-hair-btn').addEventListener('click', () => recordEvent('wash-hair'));
    document.getElementById('bowel-btn').addEventListener('click', () => recordEvent('bowel'));
    document.getElementById('prev-month').addEventListener('click', () => changeMonth(-1));
    document.getElementById('next-month').addEventListener('click', () => changeMonth(1));
    
    // 添加关闭模态框的事件监听器
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });
    
    // 点击模态框外部关闭
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
}

// 检查登录状态
function checkLoginStatus() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        try {
            currentUser = JSON.parse(user);
            showApp();
        } catch (e) {
            // 如果解析失败，清除localStorage并显示登录界面
            localStorage.removeItem('currentUser');
            currentUser = null;
            showAuth();
        }
    } else {
        showAuth();
    }
}

// 显示登录/注册界面
function showAuth() {
    document.getElementById('auth-container').style.display = 'block';
    document.getElementById('app-container').style.display = 'none';
}

// 显示主应用界面
function showApp() {
    document.getElementById('auth-container').style.display = 'none';
    document.getElementById('app-container').style.display = 'block';
    document.getElementById('current-user').textContent = `当前用户: ${currentUser.username}`;
    
    // 加载用户数据
    loadHistory();
    updateStats();
    initCalendar();
}

// 切换登录/注册标签
function switchAuthTab(tab) {
    if (tab === 'login') {
        document.getElementById('login-tab').classList.add('active');
        document.getElementById('register-tab').classList.remove('active');
        document.getElementById('login-form').style.display = 'block';
        document.getElementById('register-form').style.display = 'none';
    } else {
        document.getElementById('login-tab').classList.remove('active');
        document.getElementById('register-tab').classList.add('active');
        document.getElementById('login-form').style.display = 'none';
        document.getElementById('register-form').style.display = 'block';
    }
}

// 登录
function login() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    
    if (!username || !password) {
        alert('请输入用户名和密码');
        return;
    }
    
    // 获取用户数据
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    const user = users[username];
    
    if (!user) {
        alert('用户名不存在');
        return;
    }
    
    if (user.password !== password) {
        alert('密码错误');
        return;
    }
    
    // 保存当前用户
    currentUser = { username };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // 显示应用
    showApp();
}

// 注册
function register() {
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const phone = document.getElementById('register-phone').value.trim();
    
    if (!username || !password || !confirmPassword) {
        alert('请填写所有字段');
        return;
    }
    
    if (password !== confirmPassword) {
        alert('两次输入的密码不一致');
        return;
    }
    
    // 获取用户数据
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    
    if (users[username]) {
        alert('用户名已存在');
        return;
    }
    
    // 检查手机号是否已被绑定
    for (const existingUsername in users) {
        if (users[existingUsername].phone === phone && phone) {
            alert('该手机号已被绑定到其他账号');
            return;
        }
    }
    
    // 添加新用户
    users[username] = { 
        password,
        phone: phone || ''
    };
    localStorage.setItem('users', JSON.stringify(users));
    
    // 初始化用户数据
    localStorage.setItem(`${username}_healthHistory`, JSON.stringify([]));
    localStorage.setItem(`${username}_friends`, JSON.stringify([]));
    localStorage.setItem(`${username}_friendRequests`, JSON.stringify([]));
    
    alert('注册成功，请登录');
    switchAuthTab('login');
}

// 退出登录
function logout() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    currentChatFriend = null;
    showAuth();
}

// 打开设置界面
function openSettings() {
    if (!currentUser) return;
    
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    const user = users[currentUser.username];
    
    document.getElementById('settings-username').textContent = currentUser.username;
    document.getElementById('settings-password').textContent = '•'.repeat(user.password.length);
    document.getElementById('settings-phone').textContent = user.phone || '未绑定';
    document.getElementById('settings-modal').style.display = 'block';
}

// 关闭设置界面
function closeSettings() {
    document.getElementById('settings-modal').style.display = 'none';
}

// 切换密码显示/隐藏
function togglePassword() {
    const passwordElement = document.getElementById('settings-password');
    const toggleButton = document.getElementById('toggle-password');
    
    if (passwordElement.classList.contains('password-hidden')) {
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        const user = users[currentUser.username];
        passwordElement.textContent = user.password;
        passwordElement.classList.remove('password-hidden');
        toggleButton.textContent = '隐藏';
    } else {
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        const user = users[currentUser.username];
        passwordElement.textContent = '•'.repeat(user.password.length);
        passwordElement.classList.add('password-hidden');
        toggleButton.textContent = '显示';
    }
}

// 切换密码输入框的显示/隐藏
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const toggleBtn = input.nextElementSibling;
    
    if (input.type === 'password') {
        input.type = 'text';
        toggleBtn.textContent = '👁️‍🗨️';
    } else {
        input.type = 'password';
        toggleBtn.textContent = '👁️';
    }
}

// 打开找回密码界面
function openForgotPassword() {
    document.getElementById('forgot-password-modal').style.display = 'block';
}

// 发送验证码
function sendVerificationCode() {
    const phone = document.getElementById('forgot-phone').value;
    if (!phone) {
        alert('请输入手机号');
        return;
    }
    
    // 模拟发送验证码
    alert('验证码已发送到您的手机');
    
    // 禁用发送按钮60秒
    const sendButton = document.getElementById('send-code-btn');
    sendButton.disabled = true;
    let countdown = 60;
    sendButton.textContent = `${countdown}秒后重新发送`;
    
    const timer = setInterval(() => {
        countdown--;
        sendButton.textContent = `${countdown}秒后重新发送`;
        if (countdown <= 0) {
            clearInterval(timer);
            sendButton.disabled = false;
            sendButton.textContent = '发送验证码';
        }
    }, 1000);
}

// 重置密码
function resetPassword() {
    const username = document.getElementById('forgot-username').value;
    const phone = document.getElementById('forgot-phone').value;
    const code = document.getElementById('forgot-code').value;
    const newPassword = document.getElementById('forgot-new-password').value;
    const confirmPassword = document.getElementById('forgot-confirm-password').value;
    
    if (!username || !phone || !code || !newPassword || !confirmPassword) {
        alert('请填写所有字段');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('两次输入的密码不一致');
        return;
    }
    
    // 获取用户数据
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    
    if (!users[username]) {
        alert('用户名不存在');
        return;
    }
    
    if (users[username].phone !== phone) {
        alert('手机号与账号绑定的手机号不一致');
        return;
    }
    
    // 模拟验证验证码
    if (code !== '123456') {
        alert('验证码错误');
        return;
    }
    
    // 更新密码
    users[username].password = newPassword;
    localStorage.setItem('users', JSON.stringify(users));
    
    alert('密码重置成功，请登录');
    closeAllModals();
    switchAuthTab('login');
}

// 打开手机验证码登录界面
function openPhoneLogin() {
    document.getElementById('phone-login-modal').style.display = 'block';
}

// 发送手机登录验证码
function sendPhoneLoginCode() {
    const phone = document.getElementById('phone-login-phone').value;
    if (!phone) {
        alert('请输入手机号');
        return;
    }
    
    // 模拟发送验证码
    alert('验证码已发送到您的手机');
    
    // 禁用发送按钮60秒
    const sendButton = document.getElementById('phone-login-send-code');
    sendButton.disabled = true;
    let countdown = 60;
    sendButton.textContent = `${countdown}秒后重新发送`;
    
    const timer = setInterval(() => {
        countdown--;
        sendButton.textContent = `${countdown}秒后重新发送`;
        if (countdown <= 0) {
            clearInterval(timer);
            sendButton.disabled = false;
            sendButton.textContent = '发送验证码';
        }
    }, 1000);
}

// 手机验证码登录
function phoneLogin() {
    const phone = document.getElementById('phone-login-phone').value;
    const code = document.getElementById('phone-login-code').value;
    
    if (!phone || !code) {
        alert('请填写手机号和验证码');
        return;
    }
    
    // 模拟验证验证码
    if (code !== '123456') {
        alert('验证码错误');
        return;
    }
    
    // 查找绑定该手机号的用户
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    let foundUser = null;
    
    for (const username in users) {
        if (users[username].phone === phone) {
            foundUser = username;
            break;
        }
    }
    
    if (!foundUser) {
        alert('该手机号未绑定任何账号');
        return;
    }
    
    // 登录成功
    currentUser = { username: foundUser };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    closeAllModals();
    showApp();
}



// 记录事件
function recordEvent(type) {
    if (!currentUser) return;
    
    // 获取当前时间
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const timestamp = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    
    // 创建事件对象
    const event = {
        id: Date.now(),
        type: type,
        timestamp: timestamp,
        mood: ''
    };
    
    // 获取现有历史记录
    const history = getHistory();
    // 添加新事件
    history.unshift(event); // 新事件添加到开头
    // 保存到localStorage
    localStorage.setItem(`${currentUser.username}_healthHistory`, JSON.stringify(history));
    
    // 更新UI
    loadHistory();
    updateStats();
    renderCalendar();
}

// 获取历史记录
function getHistory() {
    if (!currentUser) return [];
    const history = localStorage.getItem(`${currentUser.username}_healthHistory`);
    return history ? JSON.parse(history) : [];
}

// 加载历史记录到UI
function loadHistory() {
    const history = getHistory();
    const historyList = document.getElementById('history-list');
    
    // 清空历史记录列表
    historyList.innerHTML = '';
    
    // 添加历史记录项
    history.forEach(event => {
        const item = document.createElement('div');
        item.className = `history-item ${event.type}`;
        
        const typeText = event.type === 'wash-hair' ? '洗头' : '排便';
        item.innerHTML = `
            <span>${typeText}</span>
            <span>${event.timestamp}</span>
        `;
        
        historyList.appendChild(item);
    });
}

// 更新统计信息
function updateStats() {
    const history = getHistory();
    
    // 计算洗头次数
    const washHairCount = history.filter(event => event.type === 'wash-hair').length;
    // 计算排便次数
    const bowelCount = history.filter(event => event.type === 'bowel').length;
    
    // 更新UI
    document.getElementById('wash-hair-count').textContent = washHairCount;
    document.getElementById('bowel-count').textContent = bowelCount;
}

// 初始化日历
function initCalendar() {
    renderCalendar();
}

// 渲染日历
function renderCalendar() {
    const calendar = document.getElementById('calendar');
    const currentMonthElement = document.getElementById('current-month');
    
    // 设置当前月份显示
    currentMonthElement.textContent = `${currentDate.getFullYear()}年${currentDate.getMonth() + 1}月`;
    
    // 清空日历
    calendar.innerHTML = '';
    
    // 添加星期标题
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    weekdays.forEach(day => {
        const header = document.createElement('div');
        header.className = 'calendar-header';
        header.textContent = day;
        calendar.appendChild(header);
    });
    
    // 获取当月第一天
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    // 获取当月第一天是星期几
    const startDay = firstDay.getDay();
    // 获取当月天数
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    // 获取上个月天数
    const daysInPrevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate();
    
    // 添加上个月的日期
    for (let i = startDay; i > 0; i--) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day other-month';
        dayElement.textContent = daysInPrevMonth - i + 1;
        calendar.appendChild(dayElement);
    }
    
    // 添加当月的日期
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === currentDate.getFullYear() && today.getMonth() === currentDate.getMonth();
    
    for (let i = 1; i <= daysInMonth; i++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        
        // 标记今天
        if (isCurrentMonth && today.getDate() === i) {
            dayElement.classList.add('today');
        }
        
        dayElement.textContent = i;
        
        // 添加当天的事件
        const dayEvents = document.createElement('div');
        dayEvents.className = 'day-events';
        
        // 获取当天的事件
        const events = getEventsForDate(currentDate.getFullYear(), currentDate.getMonth() + 1, i);
        
        // 添加事件标记
        events.forEach(event => {
            const eventDot = document.createElement('span');
            eventDot.className = `event-dot event-${event.type}`;
            dayEvents.appendChild(eventDot);
        });
        
        dayElement.appendChild(dayEvents);
        
        // 添加点击事件
        dayElement.addEventListener('click', () => {
            const selectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
            openDayDetails(selectedDate);
        });
        
        calendar.appendChild(dayElement);
    }
    
    // 添加下个月的日期
    const remainingDays = 42 - (startDay + daysInMonth); // 6行7列共42个格子
    for (let i = 1; i <= remainingDays; i++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day other-month';
        dayElement.textContent = i;
        calendar.appendChild(dayElement);
    }
}

// 获取指定日期的事件
function getEventsForDate(year, month, day) {
    const history = getHistory();
    const formattedMonth = month.toString().padStart(2, '0');
    const formattedDay = day.toString().padStart(2, '0');
    const dateString = `${year}-${formattedMonth}-${formattedDay}`;
    
    return history.filter(event => {
        const eventDate = event.timestamp.substring(0, 10);
        return eventDate === dateString;
    });
}

// 切换月份
function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
}

// 打开日期记录详情
function openDayDetails(date) {
    if (!currentUser) return;
    
    currentSelectedDate = date;
    
    // 设置模态框标题
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    document.getElementById('day-details-title').textContent = `${year}年${month}月${day}日 记录`;
    
    // 加载当天的记录
    loadDayEvents(date);
    
    // 显示模态框
    document.getElementById('day-details-modal').style.display = 'block';
}

// 加载当天的记录
function loadDayEvents(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    const events = getEventsForDate(year, month, day);
    const eventsList = document.getElementById('day-events-list');
    
    eventsList.innerHTML = '';
    
    if (events.length === 0) {
        eventsList.innerHTML = '<p>当天暂无记录</p>';
        return;
    }
    
    events.forEach(event => {
        const eventItem = document.createElement('div');
        eventItem.className = `event-item ${event.type}`;
        
        const typeText = event.type === 'wash-hair' ? '洗头' : '排便';
        const time = event.timestamp.substring(11, 16);
        const mood = event.mood ? ` - 心情: ${event.mood}` : '';
        
        const eventInfo = document.createElement('div');
        eventInfo.className = 'event-info';
        eventInfo.innerHTML = `
            <span class="event-type">${typeText}</span>
            <span class="event-time">${time}</span>
            ${mood ? `<span class="event-mood">${mood}</span>` : ''}
        `;
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-event-btn';
        deleteBtn.textContent = '删除';
        deleteBtn.addEventListener('click', () => deleteEvent(event.id));
        
        eventItem.appendChild(eventInfo);
        eventItem.appendChild(deleteBtn);
        eventsList.appendChild(eventItem);
    });
}

// 删除记录
function deleteEvent(eventId) {
    if (!currentUser || !currentSelectedDate) return;
    
    if (confirm('确定要删除这条记录吗？')) {
        const history = getHistory();
        const updatedHistory = history.filter(event => event.id !== eventId);
        localStorage.setItem(`${currentUser.username}_healthHistory`, JSON.stringify(updatedHistory));
        
        // 重新加载当天的记录
        loadDayEvents(currentSelectedDate);
        
        // 更新UI
        loadHistory();
        updateStats();
        renderCalendar();
    }
}

// 向当天添加记录
function addEventToDay() {
    if (!currentUser || !currentSelectedDate) return;
    
    const type = document.getElementById('event-type').value;
    const time = document.getElementById('event-time').value;
    const mood = document.getElementById('event-mood').value;
    
    if (!time) {
        alert('请选择时间');
        return;
    }
    
    // 格式化日期和时间
    const year = currentSelectedDate.getFullYear();
    const month = String(currentSelectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentSelectedDate.getDate()).padStart(2, '0');
    const timestamp = `${year}-${month}-${day} ${time}`;
    
    // 创建事件对象
    const event = {
        id: Date.now(),
        type: type,
        timestamp: timestamp,
        mood: mood || ''
    };
    
    // 获取现有历史记录
    const history = getHistory();
    // 添加新事件
    history.unshift(event);
    // 保存到localStorage
    localStorage.setItem(`${currentUser.username}_healthHistory`, JSON.stringify(history));
    
    // 重新加载当天的记录
    loadDayEvents(currentSelectedDate);
    
    // 清空输入框
    document.getElementById('event-time').value = '12:00';
    document.getElementById('event-mood').value = '';
    
    // 更新UI
    loadHistory();
    updateStats();
    renderCalendar();
    
    alert('记录添加成功');
}

// 打开好友界面
function openFriends() {
    if (!currentUser) return;
    
    // 加载好友列表
    loadFriends();
    // 加载好友请求
    loadFriendRequests();
    
    document.getElementById('friends-modal').style.display = 'block';
}

// 加载好友列表
function loadFriends() {
    const friends = getFriends();
    const friendsList = document.getElementById('friends-list');
    
    friendsList.innerHTML = '';
    
    if (friends.length === 0) {
        friendsList.innerHTML = '<p>暂无好友</p>';
        return;
    }
    
    friends.forEach(friend => {
        const friendItem = document.createElement('div');
        friendItem.className = 'friend-item';
        friendItem.innerHTML = `
            <span>${friend}</span>
            <div class="friend-actions">
                <button onclick="openChat('${friend}')">聊天</button>
                <button onclick="removeFriend('${friend}')">删除</button>
            </div>
        `;
        friendsList.appendChild(friendItem);
    });
}

// 加载好友请求
function loadFriendRequests() {
    const requests = getFriendRequests();
    const requestsList = document.getElementById('friend-requests');
    
    requestsList.innerHTML = '';
    
    if (requests.length === 0) {
        requestsList.innerHTML = '<p>暂无好友请求</p>';
        return;
    }
    
    requests.forEach(request => {
        const requestItem = document.createElement('div');
        requestItem.className = 'request-item';
        requestItem.innerHTML = `
            <span>${request}</span>
            <div class="request-actions">
                <button class="accept-btn" onclick="acceptFriendRequest('${request}')">接受</button>
                <button class="reject-btn" onclick="rejectFriendRequest('${request}')">拒绝</button>
            </div>
        `;
        requestsList.appendChild(requestItem);
    });
}

// 添加好友
function addFriend() {
    const username = document.getElementById('add-friend-username').value;
    
    if (!username) {
        alert('请输入用户名');
        return;
    }
    
    if (username === currentUser.username) {
        alert('不能添加自己为好友');
        return;
    }
    
    // 检查用户是否存在
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (!users[username]) {
        alert('用户不存在');
        return;
    }
    
    // 检查是否已经是好友
    const friends = getFriends();
    if (friends.includes(username)) {
        alert('已经是好友');
        return;
    }
    
    // 发送好友请求
    const friendRequests = JSON.parse(localStorage.getItem(`${username}_friendRequests`) || '[]');
    if (!friendRequests.includes(currentUser.username)) {
        friendRequests.push(currentUser.username);
        localStorage.setItem(`${username}_friendRequests`, JSON.stringify(friendRequests));
        alert('好友请求已发送');
    } else {
        alert('好友请求已发送，等待对方接受');
    }
    
    document.getElementById('add-friend-username').value = '';
}

// 接受好友请求
function acceptFriendRequest(username) {
    // 添加到好友列表
    const friends = getFriends();
    if (!friends.includes(username)) {
        friends.push(username);
        localStorage.setItem(`${currentUser.username}_friends`, JSON.stringify(friends));
    }
    
    // 从请求列表中移除
    const requests = getFriendRequests();
    const updatedRequests = requests.filter(req => req !== username);
    localStorage.setItem(`${currentUser.username}_friendRequests`, JSON.stringify(updatedRequests));
    
    // 同时将当前用户添加到对方的好友列表
    const friendFriends = JSON.parse(localStorage.getItem(`${username}_friends`) || '[]');
    if (!friendFriends.includes(currentUser.username)) {
        friendFriends.push(currentUser.username);
        localStorage.setItem(`${username}_friends`, JSON.stringify(friendFriends));
    }
    
    // 重新加载好友列表和请求
    loadFriends();
    loadFriendRequests();
    alert('添加好友成功');
}

// 拒绝好友请求
function rejectFriendRequest(username) {
    // 从请求列表中移除
    const requests = getFriendRequests();
    const updatedRequests = requests.filter(req => req !== username);
    localStorage.setItem(`${currentUser.username}_friendRequests`, JSON.stringify(updatedRequests));
    
    // 重新加载请求
    loadFriendRequests();
    alert('已拒绝好友请求');
}

// 删除好友
function removeFriend(username) {
    if (confirm(`确定要删除好友 ${username} 吗？`)) {
        // 从好友列表中移除
        const friends = getFriends();
        const updatedFriends = friends.filter(friend => friend !== username);
        localStorage.setItem(`${currentUser.username}_friends`, JSON.stringify(updatedFriends));
        
        // 同时从对方的好友列表中移除
        const friendFriends = JSON.parse(localStorage.getItem(`${username}_friends`) || '[]');
        const updatedFriendFriends = friendFriends.filter(friend => friend !== currentUser.username);
        localStorage.setItem(`${username}_friends`, JSON.stringify(updatedFriendFriends));
        
        // 重新加载好友列表
        loadFriends();
        alert('删除好友成功');
    }
}

// 打开聊天界面
function openChat(friend) {
    currentChatFriend = friend;
    document.getElementById('chat-friend-name').textContent = `与 ${friend} 聊天`;
    
    // 加载聊天记录
    loadChatMessages();
    
    document.getElementById('chat-modal').style.display = 'block';
    
    // 滚动到底部
    const chatMessages = document.getElementById('chat-messages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 加载聊天记录
function loadChatMessages() {
    if (!currentUser || !currentChatFriend) return;
    
    const messages = getMessages();
    const chatMessages = document.getElementById('chat-messages');
    
    chatMessages.innerHTML = '';
    
    if (!messages || messages.length === 0) {
        return;
    }
    
    messages.forEach(msg => {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${msg.sender === currentUser.username ? 'sent' : 'received'}`;
        
        const now = new Date();
        const messageTime = new Date(msg.timestamp);
        const timeString = messageTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        
        messageElement.innerHTML = `
            <div>${msg.content}</div>
            <div class="message-time">${timeString}</div>
        `;
        chatMessages.appendChild(messageElement);
    });
}

// 发送消息
function sendMessage() {
    if (!currentUser || !currentChatFriend) return;
    
    const content = document.getElementById('chat-input').value.trim();
    if (!content) return;
    
    // 创建消息对象
    const message = {
        id: Date.now(),
        sender: currentUser.username,
        content: content,
        timestamp: new Date().toISOString()
    };
    
    // 保存消息
    const messages = getMessages();
    messages.push(message);
    localStorage.setItem(`${currentUser.username}_messages_${currentChatFriend}`, JSON.stringify(messages));
    
    // 同时保存到对方的消息记录
    const friendMessages = JSON.parse(localStorage.getItem(`${currentChatFriend}_messages_${currentUser.username}`) || '[]');
    friendMessages.push(message);
    localStorage.setItem(`${currentChatFriend}_messages_${currentUser.username}`, JSON.stringify(friendMessages));
    
    // 清空输入框
    document.getElementById('chat-input').value = '';
    
    // 重新加载聊天记录
    loadChatMessages();
    
    // 滚动到底部
    const chatMessages = document.getElementById('chat-messages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 获取好友列表
function getFriends() {
    if (!currentUser) return [];
    const friends = localStorage.getItem(`${currentUser.username}_friends`);
    return friends ? JSON.parse(friends) : [];
}

// 获取好友请求
function getFriendRequests() {
    if (!currentUser) return [];
    const requests = localStorage.getItem(`${currentUser.username}_friendRequests`);
    return requests ? JSON.parse(requests) : [];
}

// 获取聊天消息
function getMessages() {
    if (!currentUser || !currentChatFriend) return [];
    const messages = localStorage.getItem(`${currentUser.username}_messages_${currentChatFriend}`);
    return messages ? JSON.parse(messages) : [];
}

// 关闭所有模态框
function closeAllModals() {
    document.getElementById('settings-modal').style.display = 'none';
    document.getElementById('forgot-password-modal').style.display = 'none';
    document.getElementById('phone-login-modal').style.display = 'none';
    document.getElementById('day-details-modal').style.display = 'none';
    document.getElementById('friends-modal').style.display = 'none';
    document.getElementById('chat-modal').style.display = 'none';
    currentChatFriend = null;
    currentSelectedDate = null;
}

// 一键删除所有记录
function deleteAllRecords() {
    if (!currentUser) return;
    
    // 二次确认
    if (confirm('确定要删除所有记录吗？此操作不可恢复！')) {
        if (confirm('再次确认：确定要删除所有记录吗？')) {
            // 清空健康记录
            localStorage.setItem(`${currentUser.username}_healthHistory`, JSON.stringify([]));
            
            // 更新UI
            loadHistory();
            updateStats();
            renderCalendar();
            
            alert('所有记录已删除');
        }
    }
}

// 注销用户
function deleteAccount() {
    if (!currentUser) return;
    
    // 二次确认
    if (confirm('确定要注销用户吗？此操作不可恢复，所有数据将被删除！')) {
        if (confirm('再次确认：确定要注销用户吗？')) {
            // 获取所有用户数据
            const users = JSON.parse(localStorage.getItem('users') || '{}');
            
            // 删除用户相关的所有数据
            delete users[currentUser.username];
            localStorage.setItem('users', JSON.stringify(users));
            
            // 删除用户的其他数据
            localStorage.removeItem(`${currentUser.username}_healthHistory`);
            localStorage.removeItem(`${currentUser.username}_friends`);
            localStorage.removeItem(`${currentUser.username}_friendRequests`);
            
            // 删除与该用户相关的所有消息记录
            const allKeys = Object.keys(localStorage);
            allKeys.forEach(key => {
                if (key.startsWith(`${currentUser.username}_messages_`)) {
                    localStorage.removeItem(key);
                }
            });
            
            // 退出登录
            logout();
            
            alert('用户已成功注销');
        }
    }
}

// 初始化应用
initApp();