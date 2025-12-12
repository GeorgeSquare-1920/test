// 全局变量
let participants = []; // 参与人员列表
let prizes = []; // 奖项列表

// DOM元素
const participantsTextarea = document.getElementById('participants');
const loadParticipantsBtn = document.getElementById('loadParticipants');
const participantCount = document.getElementById('participantCount');
const fileUpload = document.getElementById('fileUpload');
const loadFromFileBtn = document.getElementById('loadFromFile');
const prizeList = document.getElementById('prizeList');
const addPrizeBtn = document.getElementById('addPrize');
const saveDataBtn = document.getElementById('saveData');
const goToDrawBtn = document.getElementById('goToDraw');
const statusMessage = document.getElementById('statusMessage');

// 加载人员名单
loadParticipantsBtn.addEventListener('click', () => {
    const text = participantsTextarea.value.trim();
    participants = text.split('\n').filter(name => name.trim() !== '').map(name => name.trim());
    participantCount.textContent = `参与人数：${participants.length}`;
    showStatus(`成功加载${participants.length}人！`, 'success');
});

// 从文件加载人员名单
function loadFromFile() {
    const file = fileUpload.files[0];
    if (!file) {
        showStatus('请先选择一个.txt文件！', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const text = e.target.result;
        participantsTextarea.value = text;
        
        // 自动加载名单
        participants = text.split('\n').filter(name => name.trim() !== '').map(name => name.trim());
        participantCount.textContent = `参与人数：${participants.length}`;
        showStatus(`成功从文件加载${participants.length}人！`, 'success');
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

// 保存数据到localStorage
function saveData() {
    // 验证人员名单
    if (participants.length === 0) {
        showStatus('请先加载参与人员名单！', 'error');
        return;
    }
    
    // 验证奖项设置
    if (!collectPrizes()) {
        showStatus('请设置至少一个有效奖项！', 'error');
        return;
    }
    
    // 创建抽奖数据对象
    const drawData = {
        participants: participants,
        availableParticipants: [...participants],
        prizes: prizes,
        currentPrizeIndex: 0,
        currentWinnerCount: 0,
        isDrawing: false,
        winners: []
    };
    
    // 保存到localStorage
    localStorage.setItem('drawData', JSON.stringify(drawData));
    
    showStatus('数据保存成功！', 'success');
}

// 跳转到抽奖页面
function goToDraw() {
    // 先保存数据
    if (participants.length === 0 || !collectPrizes()) {
        showStatus('请先设置参与人员和奖项！', 'error');
        return;
    }
    
    saveData();
    window.location.href = 'draw.html';
}

// 显示状态信息
function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.style.color = type === 'success' ? '#4ecdc4' : '#ff6b6b';
    statusMessage.style.fontWeight = 'bold';
    
    // 3秒后清除状态信息
    setTimeout(() => {
        statusMessage.textContent = '';
    }, 3000);
}

// 事件监听
loadFromFileBtn.addEventListener('click', loadFromFile);
saveDataBtn.addEventListener('click', saveData);
goToDrawBtn.addEventListener('click', goToDraw);

// 初始化页面
window.addEventListener('load', () => {
    // 为初始奖项添加删除按钮事件
    document.querySelector('.remove-prize').addEventListener('click', () => {
        document.querySelector('.prize-item').remove();
    });
    
    // 尝试从localStorage加载数据
    const savedData = localStorage.getItem('drawData');
    if (savedData) {
        try {
            const drawData = JSON.parse(savedData);
            participants = drawData.participants;
            participantsTextarea.value = participants.join('\n');
            participantCount.textContent = `参与人数：${participants.length}`;
            
            // 加载奖项
            if (drawData.prizes && drawData.prizes.length > 0) {
                // 清空现有奖项
                prizeList.innerHTML = '';
                
                drawData.prizes.forEach(prize => {
                    const prizeItem = document.createElement('div');
                    prizeItem.className = 'prize-item';
                    prizeItem.innerHTML = `
                        <input type="text" placeholder="奖项名称" class="prize-name" value="${prize.name}">
                        <input type="number" placeholder="数量" class="prize-quantity" min="1" value="${prize.quantity}">
                        <button class="remove-prize">删除</button>
                    `;
                    prizeList.appendChild(prizeItem);
                    
                    // 添加删除按钮事件
                    prizeItem.querySelector('.remove-prize').addEventListener('click', () => {
                        prizeItem.remove();
                    });
                });
            }
        } catch (e) {
            console.error('加载数据失败:', e);
        }
    }
});