// 全局变量
let drawData = null;
let isDrawing = false;
let drawInterval = null;
let currentRollingName = "";

// 控制命令常量
const CONTROL_COMMANDS = {
    START_DRAW: 'start_draw',
    STOP_DRAW: 'stop_draw',
    RESET_DRAW: 'reset_draw'
};

// DOM元素
const currentPrizeTitle = document.getElementById('currentPrizeTitle');
const currentPrize = document.getElementById('currentPrize');
const rollingName = document.getElementById('rollingName');
const startDrawBtn = document.getElementById('startDraw');
const stopDrawBtn = document.getElementById('stopDraw');
const resetDrawBtn = document.getElementById('resetDraw');
const goToAdminBtn = document.getElementById('goToAdmin');
const winnersList = document.getElementById('winnersList');
const totalParticipants = document.getElementById('totalParticipants');
const remainingParticipants = document.getElementById('remainingParticipants');
const totalWinners = document.getElementById('totalWinners');

// 初始化页面
function init() {
    // 从localStorage加载数据
    const savedData = localStorage.getItem('drawData');
    if (!savedData) {
        alert('未找到抽奖数据，请先在管理页面设置！');
        window.location.href = 'admin.html';
        return;
    }
    
    try {
        drawData = JSON.parse(savedData);
        updateDisplay();
        displayWinners();
    } catch (e) {
        console.error('加载数据失败:', e);
        alert('数据加载失败，请重新设置！');
        window.location.href = 'admin.html';
    }
    
    // 监听localStorage变化（接收控制命令）
    window.addEventListener('storage', handleStorageChange);
    
    // 定期更新抽奖状态到localStorage
    setInterval(updateDrawStatusToStorage, 500);
}

// 更新显示信息
function updateDisplay() {
    // 更新统计信息
    totalParticipants.textContent = `总参与人数：${drawData.participants.length}`;
    remainingParticipants.textContent = `剩余参与人数：${drawData.availableParticipants.length}`;
    
    // 计算已产生的获奖者总数
    let winnerCount = 0;
    drawData.prizes.forEach(prize => {
        winnerCount += prize.winners.length;
    });
    totalWinners.textContent = `已产生获奖者：${winnerCount}`;
    
    // 更新当前奖项信息
    if (drawData.currentPrizeIndex < drawData.prizes.length) {
        const prize = drawData.prizes[drawData.currentPrizeIndex];
        currentPrize.textContent = `${prize.name}（${drawData.currentWinnerCount}/${prize.quantity}）`;
        // 只有在开始抽奖前才清空名字，抽中后保持显示
        if (!isDrawing) {
            // 如果有当前滚动的名字（刚抽中），则保持显示
            if (!currentRollingName && !isDrawing) {
                rollingName.textContent = '';
            }
        }
    } else {
        currentPrize.textContent = '所有奖项已抽完！';
        rollingName.textContent = '抽奖结束';
        startDrawBtn.disabled = true;
    }
}

// 开始抽奖
function startDraw() {
    // 检查是否所有奖项都已抽完
    if (drawData.currentPrizeIndex >= drawData.prizes.length) {
        alert('所有奖项都已抽完！');
        return;
    }
    
    const prize = drawData.prizes[drawData.currentPrizeIndex];
    
    // 检查当前奖项是否已抽完
    if (drawData.currentWinnerCount >= prize.quantity) {
        alert(`${prize.name}已抽完！`);
        return;
    }
    
    // 开始抽奖
    isDrawing = true;
    startDrawBtn.disabled = true;
    stopDrawBtn.disabled = false;
    
    // 清空滚动区域
    rollingName.textContent = '';
    
    // 开始滚动名字
    drawInterval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * drawData.availableParticipants.length);
        currentRollingName = drawData.availableParticipants[randomIndex];
        rollingName.textContent = currentRollingName;
    }, 50);
}

// 停止抽奖
function stopDraw() {
    if (!isDrawing) return;
    
    // 停止滚动
    clearInterval(drawInterval);
    isDrawing = false;
    
    startDrawBtn.disabled = false;
    stopDrawBtn.disabled = true;
    
    const prize = drawData.prizes[drawData.currentPrizeIndex];
    
    // 记录获奖者
    prize.winners.push(currentRollingName);
    
    // 从可参与列表中移除获奖者
    drawData.availableParticipants = drawData.availableParticipants.filter(name => name !== currentRollingName);
    
    drawData.currentWinnerCount++;
    
    // 保存更新后的数据
    saveData();
    
    // 更新显示
    updateDisplay();
    displayWinners();
    
    // 检查当前奖项是否已抽完
    if (drawData.currentWinnerCount >= prize.quantity) {
        alert(`${prize.name}已全部抽出！`);
        drawData.currentPrizeIndex++;
        drawData.currentWinnerCount = 0;
        saveData();
        updateDisplay();
        
        // 检查是否所有奖项都已抽完
            if (drawData.currentPrizeIndex >= drawData.prizes.length) {
                alert('所有奖项都已抽完！抽奖结束！');
                // 移除逐个显示中奖者名字的功能
                rollingName.textContent = '所有奖项已抽完！';
                startDrawBtn.disabled = true;
            }
    }
}

// 重置抽奖
function resetDraw() {
    if (confirm('确定要重置抽奖吗？这将清除所有抽奖记录！')) {
        // 重置数据
        drawData.availableParticipants = [...drawData.participants];
        drawData.currentPrizeIndex = 0;
        drawData.currentWinnerCount = 0;
        drawData.isDrawing = false;
        
        // 清空获奖者记录
        drawData.prizes.forEach(prize => {
            prize.winners = [];
        });
        
        // 保存数据
        saveData();
        
        // 更新显示
        updateDisplay();
        displayWinners();
        
        // 重置抽奖区域
        currentPrize.textContent = '';
        rollingName.textContent = '';
        startDrawBtn.disabled = false;
        stopDrawBtn.disabled = true;
        
        alert('抽奖已重置！');
    }
}

// 返回管理页面
function goToAdmin() {
    window.location.href = 'admin.html';
}

// 保存数据到localStorage
function saveData() {
    localStorage.setItem('drawData', JSON.stringify(drawData));
}

// 显示获奖者
function displayWinners() {
    winnersList.innerHTML = '';
    
    drawData.prizes.forEach(prize => {
        // 只有当该奖项有获奖者时才显示
        if (prize.winners.length > 0) {
            // 创建奖项目录容器
            const prizeContainer = document.createElement('div');
            prizeContainer.className = 'prize-container';
            
            // 创建奖项标题
            const prizeTitle = document.createElement('div');
            prizeTitle.className = 'prize-title';
            prizeTitle.textContent = `${prize.name}（${prize.quantity}名）`;
            prizeContainer.appendChild(prizeTitle);
            
            // 创建获奖者列表
            const prizeWinnersList = document.createElement('div');
            prizeWinnersList.className = 'prize-winners';
            
            // 添加获奖者
            prize.winners.forEach((winner, index) => {
                const winnerItem = document.createElement('div');
                winnerItem.className = 'winner-item';
                winnerItem.innerHTML = `
                    <span class="winner-number">${index + 1}.</span>
                    <span class="winner-name">${winner}</span>
                `;
                prizeWinnersList.appendChild(winnerItem);
            });
            
            prizeContainer.appendChild(prizeWinnersList);
            winnersList.appendChild(prizeContainer);
        }
    });
}

// 逐个显示获奖者名字
function showAllWinnersSequentially() {
    // 清空当前滚动区域
    rollingName.textContent = '';
    
    // 收集所有获奖者
    const allWinners = [];
    drawData.prizes.forEach(prize => {
        prize.winners.forEach(winner => {
            allWinners.push({
                prize: prize.name,
                name: winner
            });
        });
    });
    
    let index = 0;
    
    // 逐个显示获奖者
    const displayInterval = setInterval(() => {
        if (index < allWinners.length) {
            rollingName.textContent = `${allWinners[index].name} - ${allWinners[index].prize}`;
            index++;
        } else {
            clearInterval(displayInterval);
            rollingName.textContent = '所有获奖者已显示完毕！';
        }
    }, 1000); // 每秒显示一个获奖者
}

// 事件监听
startDrawBtn.addEventListener('click', startDraw);
stopDrawBtn.addEventListener('click', stopDraw);
resetDrawBtn.addEventListener('click', resetDraw);
goToAdminBtn.addEventListener('click', goToAdmin);

// 页面加载完成后初始化
window.addEventListener('load', init);

// 处理localStorage变化（接收控制命令）
function handleStorageChange(event) {
    if (event.key === 'draw_control') {
        const controlData = JSON.parse(event.newValue);
        if (controlData) {
            executeControlCommand(controlData.command);
            // 清除已执行的命令
            localStorage.removeItem('draw_control');
        }
    }
}

// 执行控制命令
function executeControlCommand(command) {
    switch (command) {
        case CONTROL_COMMANDS.START_DRAW:
            startDraw();
            break;
        case CONTROL_COMMANDS.STOP_DRAW:
            stopDraw();
            break;
        case CONTROL_COMMANDS.RESET_DRAW:
            resetDraw();
            break;
        default:
            console.warn('未知的控制命令:', command);
    }
}

// 更新抽奖状态到localStorage
function updateDrawStatusToStorage() {
    const statusData = {
        currentPrize: drawData.currentPrizeIndex < drawData.prizes.length ? drawData.prizes[drawData.currentPrizeIndex].name : '已结束',
        isDrawing: isDrawing,
        participants: {
            total: drawData.participants.length,
            remaining: drawData.availableParticipants.length
        },
        winners: drawData.prizes.reduce((total, prize) => total + prize.winners.length, 0)
    };
    localStorage.setItem('draw_status', JSON.stringify(statusData));
}

// 页面关闭或刷新时保存数据
window.addEventListener('beforeunload', () => {
    saveData();
});