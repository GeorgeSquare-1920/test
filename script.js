// 全局变量
let participants = []; // 参与人员列表
let availableParticipants = []; // 可参与抽奖的人员列表
let prizes = []; // 奖项列表
let currentPrizeIndex = 0; // 当前抽奖奖项索引
let currentWinnerCount = 0; // 当前奖项已抽出人数
let isDrawing = false; // 是否正在抽奖
let drawInterval = null; // 抽奖定时器
let currentRollingName = "";

// DOM元素
const participantsTextarea = document.getElementById('participants');
const loadParticipantsBtn = document.getElementById('loadParticipants');
const participantCount = document.getElementById('participantCount');
const fileUpload = document.getElementById('fileUpload');
const loadFromFileBtn = document.getElementById('loadFromFile');
const prizeList = document.getElementById('prizeList');
const addPrizeBtn = document.getElementById('addPrize');
const startDrawBtn = document.getElementById('startDraw');
const stopDrawBtn = document.getElementById('stopDraw');
const resetDrawBtn = document.getElementById('resetDraw');
const currentPrize = document.getElementById('currentPrize');
const rollingName = document.getElementById('rollingName');
const winnersList = document.getElementById('winnersList');

// 加载人员名单
loadParticipantsBtn.addEventListener('click', () => {
    const text = participantsTextarea.value.trim();
    participants = text.split('\n').filter(name => name.trim() !== '').map(name => name.trim());
    availableParticipants = [...participants];
    participantCount.textContent = `参与人数：${participants.length}`;
    alert(`成功加载${participants.length}人！`);
});

// 从文件加载人员名单
function loadFromFile() {
    const file = fileUpload.files[0];
    if (!file) {
        alert('请先选择一个.txt文件！');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const text = e.target.result;
        participantsTextarea.value = text;
        
        // 自动加载名单
        participants = text.split('\n').filter(name => name.trim() !== '').map(name => name.trim());
        availableParticipants = [...participants];
        participantCount.textContent = `参与人数：${participants.length}`;
        alert(`成功从文件加载${participants.length}人！`);
    };
    
    reader.readAsText(file, 'utf-8');
}

// 从文件加载按钮事件
loadFromFileBtn.addEventListener('click', loadFromFile);

// 添加奖项
addPrizeBtn.addEventListener('click', () => {
    const prizeItem = document.createElement('div');
    prizeItem.className = 'prize-item';
    prizeItem.innerHTML = `
        <input type="text" placeholder="奖项名称" class="prize-name">
        <input type="number" placeholder="数量" class="prize-quantity" min="1" value="1">
        <button class="remove-prize">删除</button>
    `;
    prizeList.appendChild(prizeItem);
    
    // 添加删除按钮事件
    prizeItem.querySelector('.remove-prize').addEventListener('click', () => {
        prizeItem.remove();
    });
});

// 删除奖项事件委托
prizeList.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-prize')) {
        e.target.parentElement.remove();
    }
});

// 收集奖项信息
function collectPrizes() {
    const prizeItems = document.querySelectorAll('.prize-item');
    prizes = [];
    
    prizeItems.forEach(item => {
        const name = item.querySelector('.prize-name').value.trim();
        const quantity = parseInt(item.querySelector('.prize-quantity').value);
        
        if (name && quantity > 0) {
            prizes.push({ name, quantity, winners: [] });
        }
    });
    
    return prizes.length > 0;
}

// 开始抽奖
startDrawBtn.addEventListener('click', () => {
    // 验证人员名单
    if (participants.length === 0) {
        alert('请先加载参与人员名单！');
        return;
    }
    
    // 验证奖项设置
    if (!collectPrizes()) {
        alert('请设置至少一个有效奖项！');
        return;
    }
    
    // 检查是否所有奖项都已抽完
    if (currentPrizeIndex >= prizes.length) {
        alert('所有奖项都已抽完！');
        return;
    }
    
    const prize = prizes[currentPrizeIndex];
    
    // 检查当前奖项是否已抽完
    if (currentWinnerCount >= prize.quantity) {
        alert(`${prize.name}已抽完！`);
        return;
    }
    
    // 开始抽奖
    isDrawing = true;
    startDrawBtn.disabled = true;
    stopDrawBtn.disabled = false;
    
    currentPrize.textContent = `当前奖项：${prize.name}`;
    
    // 开始滚动名字
    drawInterval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * availableParticipants.length);
        currentRollingName = availableParticipants[randomIndex];
        rollingName.textContent = currentRollingName;
    }, 50);
});

// 停止抽奖
stopDrawBtn.addEventListener('click', () => {
    if (!isDrawing) return;
    
    // 停止滚动
    clearInterval(drawInterval);
    isDrawing = false;
    
    startDrawBtn.disabled = false;
    stopDrawBtn.disabled = true;
    
    const prize = prizes[currentPrizeIndex];
    
    // 记录获奖者
    prize.winners.push(currentRollingName);
    
    // 从可参与列表中移除获奖者
    availableParticipants = availableParticipants.filter(name => name !== currentRollingName);
    
    currentWinnerCount++;
    
    // 显示中奖结果
    displayWinner(prize.name, currentRollingName);
    
    // 检查当前奖项是否已抽完
    if (currentWinnerCount >= prize.quantity) {
        alert(`${prize.name}已全部抽出！`);
        currentPrizeIndex++;
        currentWinnerCount = 0;
        
        // 检查是否所有奖项都已抽完
        if (currentPrizeIndex >= prizes.length) {
            alert('所有奖项都已抽完！抽奖结束！');
            currentPrize.textContent = '';
            rollingName.textContent = '抽奖结束！';
        } else {
            currentPrize.textContent = `下一个奖项：${prizes[currentPrizeIndex].name}`;
        }
    } else {
        currentPrize.textContent = `当前奖项：${prize.name}（已抽${currentWinnerCount}/${prize.quantity}人）`;
    }
});

// 重置抽奖
resetDrawBtn.addEventListener('click', () => {
    if (isDrawing) {
        clearInterval(drawInterval);
        isDrawing = false;
    }
    
    currentPrizeIndex = 0;
    currentWinnerCount = 0;
    
    availableParticipants = [...participants];
    
    // 重置奖项获奖者列表
    prizes.forEach(prize => {
        prize.winners = [];
    });
    
    // 重置界面
    startDrawBtn.disabled = false;
    stopDrawBtn.disabled = true;
    currentPrize.textContent = '';
    rollingName.textContent = '';
    winnersList.innerHTML = '';
    
    alert('抽奖已重置！');
});

// 显示获奖者
function displayWinner(prizeName, winnerName) {
    const winnerItem = document.createElement('div');
    winnerItem.className = 'winner-item';
    winnerItem.innerHTML = `
        <span class="winner-prize">${prizeName}</span>
        <span class="winner-name">${winnerName}</span>
    `;
    winnersList.appendChild(winnerItem);
    
    // 添加动画效果
    setTimeout(() => {
        winnerItem.style.backgroundColor = '#e8f4f8';
    }, 100);
}

// 初始化事件
window.addEventListener('load', () => {
    // 为初始奖项添加删除按钮事件
    document.querySelector('.remove-prize').addEventListener('click', () => {
        document.querySelector('.prize-item').remove();
    });
});