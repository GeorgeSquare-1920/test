// 抽奖控制后台脚本
// 使用localStorage实现与抽奖页面的通信

// DOM元素
const startDrawBtn = document.getElementById('startDraw');
const stopDrawBtn = document.getElementById('stopDraw');
const resetDrawBtn = document.getElementById('resetDraw');
const goToAdminBtn = document.getElementById('goToAdmin');
const currentPrizeInfo = document.getElementById('currentPrizeInfo');
const drawStatus = document.getElementById('drawStatus');
const totalParticipants = document.getElementById('totalParticipants');
const remainingParticipants = document.getElementById('remainingParticipants');
const totalWinners = document.getElementById('totalWinners');

// 控制命令
const CONTROL_COMMANDS = {
    START_DRAW: 'start_draw',
    STOP_DRAW: 'stop_draw',
    RESET_DRAW: 'reset_draw'
};

// 初始化
function init() {
    // 绑定事件监听
    startDrawBtn.addEventListener('click', handleStartDraw);
    stopDrawBtn.addEventListener('click', handleStopDraw);
    resetDrawBtn.addEventListener('click', handleResetDraw);
    goToAdminBtn.addEventListener('click', handleGoToAdmin);
    
    // 监听localStorage变化（从抽奖页面获取状态）
    window.addEventListener('storage', handleStorageChange);
    
    // 初始化状态显示
    updateStatusFromStorage();
    
    // 定期更新状态
    setInterval(updateStatusFromStorage, 1000);
}

// 处理开始抽奖
function handleStartDraw() {
    sendControlCommand(CONTROL_COMMANDS.START_DRAW);
    startDrawBtn.disabled = true;
    stopDrawBtn.disabled = false;
    drawStatus.textContent = '抽奖状态：正在进行';
}

// 处理停止抽奖
function handleStopDraw() {
    sendControlCommand(CONTROL_COMMANDS.STOP_DRAW);
    startDrawBtn.disabled = false;
    stopDrawBtn.disabled = true;
    drawStatus.textContent = '抽奖状态：已停止';
}

// 处理重置
function handleResetDraw() {
    if (confirm('确定要重置抽奖吗？这将清除所有抽奖数据。')) {
        sendControlCommand(CONTROL_COMMANDS.RESET_DRAW);
        startDrawBtn.disabled = false;
        stopDrawBtn.disabled = true;
        drawStatus.textContent = '抽奖状态：已重置';
    }
}

// 处理返回管理
function handleGoToAdmin() {
    window.location.href = 'admin.html';
}

// 发送控制命令到抽奖页面
function sendControlCommand(command) {
    localStorage.setItem('draw_control', JSON.stringify({
        command: command,
        timestamp: Date.now()
    }));
}

// 处理localStorage变化
function handleStorageChange(event) {
    if (event.key === 'draw_status') {
        updateStatusFromStorage();
    }
}

// 从localStorage更新状态
function updateStatusFromStorage() {
    // 获取抽奖状态
    const drawStatusData = localStorage.getItem('draw_status');
    if (drawStatusData) {
        const status = JSON.parse(drawStatusData);
        currentPrizeInfo.textContent = `当前奖项：${status.currentPrize || '无'}`;
        
        // 更新参与人数和获奖者信息
        if (status.participants) {
            totalParticipants.textContent = `总参与人数：${status.participants.total || 0}`;
            remainingParticipants.textContent = `剩余参与人数：${status.participants.remaining || 0}`;
        }
        
        if (status.winners) {
            totalWinners.textContent = `已产生获奖者：${status.winners.length || 0}`;
        }
    }
}

// 页面加载完成后初始化
window.addEventListener('load', init);