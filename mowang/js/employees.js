window.Game = window.Game || {};
Game.Employees = {
    // ==========================================
    // 📋 显示俘虏管理界面
    // ==========================================
    showCaptives: function() {
        const contentDiv = document.getElementById('employee-content');
        const captives = Game.State.data.captives || [];
        
        if (captives.length === 0) {
            contentDiv.innerHTML = '<div style="text-align: center; color: #aaa; padding: 50px;">暂无俘虏</div>';
            return;
        }
        
        let html = '<div style="display: flex; flex-direction: column; gap: 10px;">';
        
        captives.forEach((captive, index) => {
            const personalityColors = {
                greedy: '#ffb86c',
                brave: '#50fa7b',
                cowardly: '#bd93f9',
                curious: '#f1fa8c'
            };
            
            const personalityNames = {
                greedy: '贪婪',
                brave: '勇敢',
                cowardly: '懦弱',
                curious: '好奇'
            };
            
            html += `
                <div class="card" style="padding: 15px; background: linear-gradient(135deg, #282a36, #44475a);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <div>
                            <strong style="color: ${personalityColors[captive.personality] || '#ccc'};">${captive.name}</strong>
                            <span style="font-size: 0.8em; color: #aaa;"> Lv.${captive.level}</span>
                            <span style="margin-left: 5px; padding: 2px 6px; background: rgba(0,0,0,0.3); border-radius: 10px; font-size: 0.7em;">${personalityNames[captive.personality]}</span>
                        </div>
                        <span style="font-size: 0.8em; color: #aaa;">第${captive.capturedDay}天捕获</span>
                    </div>
                    
                    <div style="display: flex; gap: 10px; margin-top: 10px;">
                        <button class="btn-primary" style="flex: 1; background: linear-gradient(45deg, #ff5555, #bd2020); font-size: 0.85em; padding: 8px;" 
                            onclick="Game.Employees.convertCaptive(${index}, 'intimidate')">
                            🔪 恐吓 (500孢子)
                        </button>
                        <button class="btn-primary" style="flex: 1; background: linear-gradient(45deg, #f1fa8c, #bdb76b); font-size: 0.85em; padding: 8px;" 
                            onclick="Game.Employees.convertCaptive(${index}, 'bribe')">
                            💰 贿赂 (500金币)
                        </button>
                        <button class="btn-primary" style="flex: 1; background: linear-gradient(45deg, #bd93f9, #8b4513); font-size: 0.85em; padding: 8px;" 
                            onclick="Game.Employees.convertCaptive(${index}, 'brainwash')">
                            🧠 洗脑 (2000孢子)
                        </button>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        contentDiv.innerHTML = html;
    },
    
    // ==========================================  
    // 🔄 转化俘虏为员工
    // ==========================================
    convertCaptive: function(index, method) {
        const captives = Game.State.data.captives || [];
        const captive = captives[index];
        
        if (!captive) return;
        
        let success = false;
        let cost = {};
        
        // 根据转化方式判断消耗和成功率
        switch(method) {
            case 'intimidate':
                cost.fearSpores = 500;
                success = Math.random() < 0.7; // 70%成功率
                break;
            case 'bribe':
                cost.humanCurrency = 500;
                success = Math.random() < 0.8; // 80%成功率
                break;
            case 'brainwash':
                cost.fearSpores = 2000;
                success = Math.random() < 0.95; // 95%成功率
                break;
        }
        
        // 检查资源是否足够
        let canAfford = true;
        for (let resType in cost) {
            if (!Game.State.hasResource(resType, cost[resType])) {
                canAfford = false;
                break;
            }
        }
        
        if (!canAfford) {
            alert('资源不足！');
            return;
        }
        
        // 扣除资源
        for (let resType in cost) {
            Game.State.addResource(resType, -cost[resType]);
        }
        
        if (success) {
            // 转化成功，添加到员工列表
            const employee = {
                id: `employee_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
                name: captive.name,
                level: captive.level,
                personality: captive.personality,
                personalityName: captive.personalityName,
                assignedLocation: null,
                convertedDay: Game.State.data.day,
                conversionMethod: method
            };
            
            if (!Game.State.data.employees) {
                Game.State.data.employees = [];
            }
            
            Game.State.data.employees.push(employee);
            
            // 从俘虏列表中移除
            Game.State.data.captives.splice(index, 1);
            
            // 保存游戏状态
            Game.State.save();
            
            // 更新界面
            this.showCaptives();
            Game.UI.updateHeader();
            
            alert(`${captive.name}已被成功转化为员工！`);
        } else {
            alert('转化失败！');
            this.showCaptives();
        }
    },
    
    // ==========================================  
    // 📋 显示员工列表
    // ==========================================
    showEmployees: function() {
        const contentDiv = document.getElementById('employee-content');
        const employees = Game.State.data.employees || [];
        
        if (employees.length === 0) {
            contentDiv.innerHTML = '<div style="text-align: center; color: #aaa; padding: 50px;">暂无员工</div>';
            return;
        }
        
        let html = '<div style="display: flex; flex-direction: column; gap: 10px;">';
        
        employees.forEach((employee, index) => {
            const personalityColors = {
                greedy: '#ffb86c',
                brave: '#50fa7b',
                cowardly: '#bd93f9',
                curious: '#f1fa8c'
            };
            
            const personalityNames = {
                greedy: '贪婪',
                brave: '勇敢',
                cowardly: '懦弱',
                curious: '好奇'
            };
            
            html += `
                <div class="card" style="padding: 15px; background: linear-gradient(135deg, #282a36, #44475a);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <div>
                            <strong style="color: ${personalityColors[employee.personality] || '#ccc'};">${employee.name}</strong>
                            <span style="font-size: 0.8em; color: #aaa;"> Lv.${employee.level}</span>
                            <span style="margin-left: 5px; padding: 2px 6px; background: rgba(0,0,0,0.3); border-radius: 10px; font-size: 0.7em;">${personalityNames[employee.personality]}</span>
                        </div>
                        <span style="font-size: 0.8em; color: #aaa;">${employee.assignedLocation ? `已分配: ${employee.assignedLocation}` : '未分配'}</span>
                    </div>
                    
                    <div style="display: flex; gap: 10px; margin-top: 10px;">
                        <button class="btn-primary" style="flex: 1; background: linear-gradient(45deg, #50fa7b, #228b22); font-size: 0.85em; padding: 8px;" 
                            onclick="Game.Employees.assignLocation(${index})">
                            🏰 分配地点
                        </button>
                        <button class="btn-primary" style="flex: 1; background: linear-gradient(45deg, #ff5555, #bd2020); font-size: 0.85em; padding: 8px;" 
                            onclick="Game.Employees.fireEmployee(${index})">
                            🚪 解雇
                        </button>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        contentDiv.innerHTML = html;
    },
    
    // ==========================================  
    // 🏰 分配员工到地点
    // ==========================================
    assignLocation: function(index) {
        const employees = Game.State.data.employees || [];
        const employee = employees[index];
        
        if (!employee) return;
        
        const modal = document.getElementById('modal-event');
        const modalTitle = document.getElementById('event-title');
        const modalBody = document.getElementById('event-desc');
        const modalFooter = document.getElementById('event-options');
        
        modalTitle.innerText = `分配${employee.name}到地点`;
        
        const locations = [
            { key: 'twistedForest', name: '扭曲森林', desc: '增加资源产出' },
            { key: 'phantomTheater', name: '幻影剧场', desc: '增加魔物士气' },
            { key: 'abyssGate', name: '深渊之门', desc: '增加防御能力' },
            { key: 'goblinMarket', name: '哥布林市场', desc: '增加贸易收益' }
        ];
        
        let html = '<div style="display: flex; flex-direction: column; gap: 10px;">';
        
        locations.forEach(location => {
            // 检查该地点是否已有员工
            const isOccupied = employees.some(emp => emp.assignedLocation === location.key);
            
            html += `
                <div class="card" style="padding: 15px; background: ${isOccupied ? '#44475a80' : '#282a36'}; cursor: pointer;" 
                    onclick="${isOccupied ? '' : `Game.Employees.confirmAssignment(${index}, '${location.key}')`}">
                    <h4 style="margin: 0 0 5px 0;">${location.name}</h4>
                    <p style="margin: 0; font-size: 0.85em; color: #aaa;">${location.desc}</p>
                    ${isOccupied ? '<div style="margin-top: 5px; font-size: 0.8em; color: #ff5555;">已被分配</div>' : ''}
                </div>
            `;
        });
        
        html += '</div>';
        modalBody.innerHTML = html;
        
        modalFooter.innerHTML = '';
        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn-action';
        closeBtn.innerText = '取消';
        closeBtn.onclick = () => modal.classList.add('hidden');
        modalFooter.appendChild(closeBtn);
        
        modal.classList.remove('hidden');
    },
    
    // ==========================================  
    // ✅ 确认分配
    // ==========================================
    confirmAssignment: function(index, location) {
        const employees = Game.State.data.employees || [];
        const employee = employees[index];
        
        if (!employee) return;
        
        // 更新员工分配地点
        employee.assignedLocation = location;
        
        // 保存游戏状态
        Game.State.save();
        
        // 关闭模态框
        document.getElementById('modal-event').classList.add('hidden');
        
        // 更新界面
        this.showEmployees();
        
        alert(`${employee.name}已分配到${this.getLocationName(location)}！`);
    },
    
    // ==========================================  
    // 🚪 解雇员工
    // ==========================================
    fireEmployee: function(index) {
        const employees = Game.State.data.employees || [];
        
        if (confirm(`确定要解雇${employees[index].name}吗？`)) {
            employees.splice(index, 1);
            Game.State.save();
            this.showEmployees();
        }
    },
    
    // ==========================================  
    // 📌 获取地点名称
    // ==========================================
    getLocationName: function(locationKey) {
        const locationNames = {
            twistedForest: '扭曲森林',
            phantomTheater: '幻影剧场',
            abyssGate: '深渊之门',
            goblinMarket: '哥布林市场'
        };
        
        return locationNames[locationKey] || locationKey;
    },
    
    // ==========================================  
    // 🌟 获取员工对地点的效果
    // ==========================================
    getLocationEffect: function(locationKey, employee) {
        if (!employee) return 0;
        
        // 根据员工人格和地点计算效果
        const effects = {
            twistedForest: {
                greedy: 0.2,   // 贪婪：增加资源产出
                brave: 0.1,    // 勇敢：略微增加产出
                cowardly: -0.1, // 懦弱：降低产出
                curious: 0.15   // 好奇：发现额外资源
            },
            phantomTheater: {
                greedy: -0.1,   // 贪婪：降低士气
                brave: 0.15,    // 勇敢：提升士气
                cowardly: 0.1,   // 懦弱：需要激励
                curious: 0.2     // 好奇：创造新节目
            },
            abyssGate: {
                greedy: -0.15,  // 贪婪：偷取资源
                brave: 0.2,     // 勇敢：增强防御
                cowardly: -0.2,  // 懦弱：降低防御
                curious: 0.1     // 好奇：探索深渊
            },
            goblinMarket: {
                greedy: 0.25,   // 贪婪：擅长交易
                brave: 0.1,     // 勇敢：保护市场
                cowardly: -0.1, // 懦弱：容易受骗
                curious: 0.15   // 好奇：发现新商品
            }
        };
        
        return effects[locationKey] && effects[locationKey][employee.personality] ? effects[locationKey][employee.personality] : 0;
    }
};
