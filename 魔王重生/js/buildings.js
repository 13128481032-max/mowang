window.Game = window.Game || {};
Game.Buildings = {
    // 当前选中的建筑ID
    currentSelected: null,

    // ==========================================
    // 🏗️ 显示建筑详情 (唤起底部弹层)
    // ==========================================
    showDetails: function(buildingId) {
        this.currentSelected = buildingId;
        
        // 1. 获取配置和当前状态
        const config = Game.Config.buildings[buildingId];
        // 容错处理：防止新加建筑导致旧存档报错
        if (!Game.State.data.buildings[buildingId]) {
            Game.State.data.buildings[buildingId] = { level: 0 };
        }
        const state = Game.State.data.buildings[buildingId];
        
        // 2. 计算升级成本 (线性增长公式)
        // 每一级增加一倍的基础造价
        const costFear = config.baseCost.fearSpores * (state.level + 1);
        const costIron = config.baseCost.magicIron * (state.level + 1);

        // 3. 获取UI元素
        const sheet = document.getElementById('building-details');
        const nameEl = document.getElementById('detail-name');
        const descEl = document.getElementById('detail-desc');
        const upgradeBtn = document.getElementById('btn-upgrade');

        // 4. 填充基础文本
        nameEl.innerText = `${config.name} (Lv.${state.level})`;
        
        // 计算员工对建筑的影响效果
        const employees = Game.State.data.employees || [];
        const assignedEmployee = employees.find(emp => emp.assignedLocation === buildingId);
        let effectMultiplier = 1.0;
        let effectDesc = "";
        
        if (assignedEmployee) {
            // 获取员工对该地点的效果
            const employeeEffect = Game.Employees.getLocationEffect(buildingId, assignedEmployee);
            effectMultiplier = 1.0 + employeeEffect;
            
            const effectPercent = Math.round(employeeEffect * 100);
            const effectColor = effectPercent > 0 ? '#50fa7b' : '#ff5555';
            const effectSign = effectPercent > 0 ? '+' : '';
            
            effectDesc = `<br>👨‍💼 员工效果: <span style="color: ${effectColor};">${effectSign}${effectPercent}%</span> (${assignedEmployee.name}, ${assignedEmployee.personalityName})`;
        }
        
        // 动态生成产出描述
        let productionText = "";
        if (config.production.fearSpores) {
            const baseProduction = config.production.fearSpores * (state.level || 1);
            const adjustedProduction = Math.round(baseProduction * effectMultiplier);
            productionText += `👿 孢子产量: +${adjustedProduction}/天 (基础: ${baseProduction})${effectDesc}<br>`;
        }
        if (config.production.magicIron) {
            const baseProduction = config.production.magicIron * (state.level || 1);
            const adjustedProduction = Math.round(baseProduction * effectMultiplier);
            productionText += `⛏️ 魔铁产量: +${adjustedProduction}/天 (基础: ${baseProduction})${effectDesc}<br>`;
        }
        if (config.production.humanCurrency) {
            const baseProduction = config.production.humanCurrency * (state.level || 1);
            const adjustedProduction = Math.round(baseProduction * effectMultiplier);
            productionText += `💰 金币税收: +${adjustedProduction}/天 (基础: ${baseProduction})${effectDesc}<br>`;
        }
        if (state.level === 0) {
            productionText = "⚠️ 当前未建造，无产出<br>";
        }

        descEl.innerHTML = `${config.desc}<br><br>${productionText}<br>----------<br>下一级需要:<br>👿 ${costFear} 孢子` + (costIron > 0 ? `<br>⛏️ ${costIron} 魔铁` : "");

        // 5. 处理升级按钮逻辑
        // 克隆按钮以清除旧的事件监听器
        const newUpgradeBtn = upgradeBtn.cloneNode(true);
        upgradeBtn.parentNode.replaceChild(newUpgradeBtn, upgradeBtn);

        // 检查资源是否足够
        const canAfford = Game.State.hasResource('fearSpores', costFear) && 
                          Game.State.hasResource('magicIron', costIron);

        // 设置升级按钮状态
        newUpgradeBtn.disabled = !canAfford;
        newUpgradeBtn.innerText = canAfford ? "立即升级" : "资源不足";
        
        if (!canAfford) newUpgradeBtn.classList.add('disabled');
        else newUpgradeBtn.classList.remove('disabled');

        // 绑定点击事件
        if (canAfford) {
            newUpgradeBtn.onclick = () => this.upgradeBuilding(buildingId, costFear, costIron);
        }

        // ==========================================
        // 🔮 特殊功能按钮区域
        // ==========================================
        
        // 清理所有旧的特殊按钮
        const oldExtraBtns = sheet.querySelectorAll('.btn-extra-action, .btn-market-action');
        oldExtraBtns.forEach(btn => btn.remove());

        // A. 深渊传送阵 -> 暗黑炼金
        if (buildingId === 'abyssGate' && state.level > 0) {
            const alchemyBtn = document.createElement('button');
            alchemyBtn.className = 'btn-primary btn-extra-action'; 
            alchemyBtn.style.backgroundColor = '#6272a4';
            alchemyBtn.style.marginTop = '10px';
            alchemyBtn.style.border = '1px solid #bd93f9';
            
            const cost = 500;
            const gain = 10;
            alchemyBtn.innerHTML = `🔮 暗黑炼金 <span style="font-size:0.8em">(-${cost}孢子 ➡ +${gain}魔铁)</span>`;
            
            alchemyBtn.onclick = () => {
                if (Game.State.hasResource('fearSpores', cost)) {
                    Game.State.addResource('fearSpores', -cost);
                    Game.State.addResource('magicIron', gain);
                    
                    if(navigator.vibrate) navigator.vibrate(30);
                    Game.UI.updateHeader();
                    this.showDetails(buildingId); // 刷新以免升级状态不对
                } else {
                    alert("恐惧孢子不足，无法进行炼金！");
                }
            };
            newUpgradeBtn.parentNode.insertBefore(alchemyBtn, newUpgradeBtn.nextSibling);
        }

        // B. 哥布林黑市 -> 交易市场 (新增)
        if (buildingId === 'goblinMarket' && state.level > 0) {
            const marketBtn = document.createElement('button');
            marketBtn.className = 'btn-primary btn-market-action';
            marketBtn.style.backgroundColor = '#ffb86c'; // 橙色
            marketBtn.style.color = '#282a36';
            marketBtn.style.marginTop = '10px';
            marketBtn.style.border = '1px solid #ff79c6';
            
            marketBtn.innerHTML = `⚖️ 进入交易市场`;
            
            marketBtn.onclick = () => {
                // 关闭详情页，打开市场页
                sheet.classList.add('hidden');
                if (Game.UI.openMarketView) {
                    Game.UI.openMarketView();
                } else {
                    console.error("UI模块缺少 openMarketView 方法");
                }
            };
            
            newUpgradeBtn.parentNode.insertBefore(marketBtn, newUpgradeBtn.nextSibling);
        }
        
        // C. 暗黑研究所 -> 研究界面 (新增)
        if (buildingId === 'researchLab' && state.level > 0) {
            const researchBtn = document.createElement('button');
            researchBtn.className = 'btn-primary btn-extra-action';
            researchBtn.style.backgroundColor = '#bd93f9'; // 紫色
            researchBtn.style.color = '#282a36';
            researchBtn.style.marginTop = '10px';
            researchBtn.style.border = '1px solid #8be9fd';
            
            researchBtn.innerHTML = `🔬 进入研究界面`;
            
            researchBtn.onclick = () => {
                // 关闭详情页，打开研究页
                sheet.classList.add('hidden');
                if (Game.UI.openResearchView) {
                    Game.UI.openResearchView();
                } else {
                    console.error("UI模块缺少 openResearchView 方法");
                }
            };
            
            newUpgradeBtn.parentNode.insertBefore(researchBtn, newUpgradeBtn.nextSibling);
        }

        // 6. 显示底部弹层
        sheet.classList.remove('hidden');
    },

    // ==========================================
    // ⬆️ 升级核心逻辑
    // ==========================================
    upgradeBuilding: function(id, costFear, costIron) {
        if (Game.State.hasResource('fearSpores', costFear) && 
            Game.State.hasResource('magicIron', costIron)) {
            
            // 1. 扣除资源
            Game.State.addResource('fearSpores', -costFear);
            Game.State.addResource('magicIron', -costIron);
            
            // 2. 提升等级
            Game.State.data.buildings[id].level++;
            
            // 3. 保存并刷新
            Game.State.save();
            Game.UI.updateHeader();
            Game.UI.renderBuildings();
            
            // 4. 刷新当前的详情弹层 (更新下一级价格)
            this.showDetails(id);
            
            // 5. 反馈
            if(navigator.vibrate) navigator.vibrate([50, 50, 50]);
            console.log(`[系统] ${id} 升级至 Lv.${Game.State.data.buildings[id].level}`);
            
            // 如果是传送阵刚升到1级
            if (id === 'abyssGate' && Game.State.data.buildings[id].level === 1) {
                alert("深渊传送阵已激活！\n解锁【暗黑炼金】功能。");
            }
            // 如果是黑市刚升到1级
            if (id === 'goblinMarket' && Game.State.data.buildings[id].level === 1) {
                alert("哥布林黑市已开张！\n现在你可以点击【进入交易市场】来倒买倒卖物资了。");
            }

        } else {
            alert("资源不足，无法升级！");
        }
    }
};