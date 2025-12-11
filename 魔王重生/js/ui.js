window.Game = window.Game || {};
Game.UI = {
    // ===============================
    // 📊 顶部状态栏更新
    // ===============================
    updateHeader: function() {
        // 防止数据未初始化时报错
        if (!Game.State.data.resources) return;

        const r = Game.State.data.resources;
        
        // 更新资源数量
        const elFear = document.getElementById('res-fear');
        const elIron = document.getElementById('res-iron');
        const elGold = document.getElementById('res-gold');

        if (elFear) elFear.innerText = r.fearSpores;
        if (elIron) elIron.innerText = r.magicIron;
        if (elGold) elGold.innerText = r.humanCurrency;
        
        // 更新天数
        const elTime = document.getElementById('game-time');
        if (elTime) elTime.innerText = `第 ${Game.State.data.day} 天`;
    },

    // ===============================
    // 📱 视图切换 (底部导航栏逻辑)
    // ===============================
    switchView: function(viewName) {
        // 1. 隐藏所有主要视图
        document.querySelectorAll('main > section').forEach(el => {
            el.classList.add('hidden-view');
            el.classList.remove('active-view');
        });
        
        // 2. 显示目标视图
        const target = document.getElementById(`view-${viewName}`);
        if(target) {
            target.classList.remove('hidden-view');
            target.classList.add('active-view');
        }

        // 3. 更新底部导航按钮的高亮状态
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(viewName)) {
                btn.classList.add('active');
            }
        });
    },

    // ===============================
    // 🏰 建筑列表渲染 (关键修复点)
    // ===============================
    renderBuildings: function() {
        const container = document.getElementById('building-list');
        if(!container) return;
        
        container.innerHTML = '';
        
        for (let key in Game.Config.buildings) {
            const bConfig = Game.Config.buildings[key];
            
            // === 修复开始 ===
            // 尝试获取存档里的建筑数据，如果没有（比如旧存档），就用默认值 { level: 0 }
            // 这样就不会报 reading 'level' of undefined 的错了
            const bState = Game.State.data.buildings[key] || { level: 0 };
            
            // 顺便把这个默认值写回状态里，防止其他地方报错
            if (!Game.State.data.buildings[key]) {
                Game.State.data.buildings[key] = bState;
            }
            // === 修复结束 ===
            
            const div = document.createElement('div');
            div.className = 'card'; 
            
            div.innerHTML = `
                <h3>${bConfig.name} <small style="font-size:0.7em; opacity:0.7">Lv.${bState.level}</small></h3>
                <p>${bConfig.desc}</p>
                <div style="margin-top:10px; font-size:0.8em; color:var(--color-primary);">
                    ${bState.level > 0 ? this.getProductionText(bConfig, bState.level) : '未建造'}
                </div>
            `;
            
            div.onclick = () => Game.Buildings.showDetails(key);
            
            container.appendChild(div);
        }
    },

    // 辅助：生成产出文本
    getProductionText: function(config, level) {
        let text = "";
        if (config.production.fearSpores) text += `孢子 +${config.production.fearSpores * level} `;
        if (config.production.magicIron) text += `魔铁 +${config.production.magicIron * level} `;
        if (config.production.humanCurrency) text += `金币 +${config.production.humanCurrency * level} `;
        return text || "特殊作用";
    },

    // ===============================
    // ⚙️ 系统菜单控制
    // ===============================
    toggleSystemMenu: function() {
        const modal = document.getElementById('modal-system');
        if (modal.classList.contains('hidden')) {
            modal.classList.remove('hidden');
        } else {
            modal.classList.add('hidden');
        }
    },

    // ===============================
    // 📜 事件模态框
    // ===============================
    showEventModal: function(title, descHtml, options) {
        const modal = document.getElementById('modal-event');
        document.getElementById('event-title').innerText = title;
        document.getElementById('event-desc').innerHTML = descHtml;
        const optContainer = document.getElementById('event-options');
        optContainer.innerHTML = '';

        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.innerText = opt.text;
            btn.className = "btn-action"; 
            
            btn.onclick = () => {
                if (!opt.dontClose) modal.classList.add('hidden');
                if (opt.action) opt.action();
                Game.UI.updateHeader();
            };
            optContainer.appendChild(btn);
        });
        modal.classList.remove('hidden');
    },

    // ===============================
    // 🔨 铁匠铺逻辑
    // ===============================
    openBlacksmith: function() {
        const modal = document.getElementById('modal-event');
        const modalBody = document.getElementById('event-desc');
        const modalTitle = document.getElementById('event-title');
        const modalFooter = document.getElementById('event-options');
        
        modalTitle.innerText = "⚒️ 黑暗铁匠铺";
        modalBody.innerHTML = `<div id="craft-list" class="grid-container" style="max-height:300px; overflow-y:auto; display:block;"></div>`;
        
        const list = document.getElementById('craft-list');
        
        for (let key in Game.Config.items) {
            const item = Game.Config.items[key];
            const ownCount = (Game.State.data.inventory && Game.State.data.inventory[key]) || 0;
            
            const itemDiv = document.createElement('div');
            itemDiv.className = 'card';
            itemDiv.style.padding = '10px';
            itemDiv.style.marginBottom = '10px';
            
            const canCraft = Game.State.hasResource('magicIron', item.cost.magicIron) && 
                             Game.State.hasResource('fearSpores', item.cost.fearSpores);
            
            itemDiv.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong style="color:#f8f8f2">${item.name}</strong>
                    <span style="font-size:0.8em; color:#bd93f9">库存: ${ownCount}</span>
                </div>
                <div style="font-size:0.8em; color:#aaa; margin:5px 0;">${item.desc}</div>
                <div style="font-size:0.8em; margin-bottom:5px;">
                    加成: ${item.atk > 0 ? '⚔️'+item.atk : ''} ${item.hp > 0 ? '❤️'+item.hp : ''}
                </div>
                <div style="font-size:0.8em; color:${canCraft?'#50fa7b':'#ff5555'}">
                    需要: ⛏️${item.cost.magicIron} 👿${item.cost.fearSpores}
                </div>
            `;
            
            const btn = document.createElement('button');
            btn.className = 'btn-primary';
            btn.style.width = '100%';
            btn.style.marginTop = '5px';
            btn.innerText = "打造";
            btn.disabled = !canCraft;
            if(!canCraft) btn.style.opacity = 0.5;
            
            btn.onclick = () => {
                if(Game.State.hasResource('magicIron', item.cost.magicIron) && 
                   Game.State.hasResource('fearSpores', item.cost.fearSpores)) {
                    
                    Game.State.addResource('magicIron', -item.cost.magicIron);
                    Game.State.addResource('fearSpores', -item.cost.fearSpores);
                    
                    if(!Game.State.data.inventory) Game.State.data.inventory = {};
                    if(!Game.State.data.inventory[key]) Game.State.data.inventory[key] = 0;
                    Game.State.data.inventory[key]++;
                    
                    Game.State.save();
                    Game.UI.openBlacksmith(); 
                    Game.UI.updateHeader();   
                    
                    if(navigator.vibrate) navigator.vibrate(20);
                }
            };
            
            itemDiv.appendChild(btn);
            list.appendChild(itemDiv);
        }

        modalFooter.innerHTML = '';
        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn-action';
        closeBtn.innerText = "离开铁匠铺";
        closeBtn.onclick = () => modal.classList.add('hidden');
        modalFooter.appendChild(closeBtn);

        modal.classList.remove('hidden');
    },

    // ===============================
    // 🛡️ 装备选择逻辑
    // ===============================
    openEquipModal: function(monsterIndex, slotType) {
        const monster = Game.State.data.monsters[monsterIndex];
        if (!monster.equipment) monster.equipment = {};
        const currentEquipId = monster.equipment[slotType];

        const modal = document.getElementById('modal-event');
        const modalBody = document.getElementById('event-desc');
        const modalTitle = document.getElementById('event-title');
        const modalFooter = document.getElementById('event-options');
        
        modalTitle.innerText = `选择${slotType === 'weapon' ? '武器' : '防具'}`;
        modalBody.innerHTML = `<div id="equip-list" style="display:flex; flex-direction:column; gap:10px; max-height:300px; overflow-y:auto;"></div>`;
        
        const list = document.getElementById('equip-list');

        const finishEquip = () => {
            Game.State.save();
            Game.Monsters.renderList(); 
            modal.classList.add('hidden');
        };

        if (currentEquipId) {
            const currentItemName = Game.Config.items[currentEquipId] ? Game.Config.items[currentEquipId].name : "未知物品";
            const unequipBtn = document.createElement('button');
            unequipBtn.className = 'btn-primary';
            unequipBtn.style.background = '#444';
            unequipBtn.style.border = '1px dashed #666';
            unequipBtn.innerHTML = `⬇️ 卸下: ${currentItemName}`;
            unequipBtn.onclick = () => {
                if(!Game.State.data.inventory) Game.State.data.inventory = {};
                if(!Game.State.data.inventory[currentEquipId]) Game.State.data.inventory[currentEquipId] = 0;
                Game.State.data.inventory[currentEquipId]++;
                
                monster.equipment[slotType] = null;
                finishEquip();
            };
            list.appendChild(unequipBtn);
        }

        let hasItem = false;
        const inventory = Game.State.data.inventory || {};
        
        for (let itemId in inventory) {
            const count = inventory[itemId];
            const itemConf = Game.Config.items[itemId];
            
            if (count > 0 && itemConf && itemConf.type === slotType) {
                hasItem = true;
                const btn = document.createElement('button');
                btn.className = 'btn-primary';
                btn.style.textAlign = 'left';
                btn.style.display = 'flex';
                btn.style.justifyContent = 'space-between';
                btn.style.alignItems = 'center';
                
                btn.innerHTML = `
                    <span>${itemConf.name}</span> 
                    <span style="font-size:0.8em; color:#50fa7b">
                        ${itemConf.atk>0?'⚔️'+itemConf.atk:''} ${itemConf.hp>0?'❤️'+itemConf.hp:''}
                    </span>
                `;
                
                btn.onclick = () => {
                    if (currentEquipId) inventory[currentEquipId]++;
                    inventory[itemId]--;
                    monster.equipment[slotType] = itemId;
                    finishEquip();
                };
                list.appendChild(btn);
            }
        }

        if (!hasItem) {
            list.innerHTML += `<div style="text-align:center; color:#666; padding:20px;">无可用装备，请去铁匠铺打造。</div>`;
        }

        modalFooter.innerHTML = '';
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'btn-action';
        cancelBtn.innerText = "取消";
        cancelBtn.onclick = () => modal.classList.add('hidden');
        modalFooter.appendChild(cancelBtn);

        modal.classList.remove('hidden');
    },

    // ===============================
    // ⚖️ 交易市场界面 (新增)
    // ===============================
    openMarketView: function() {
        const modal = document.getElementById('modal-event');
        const modalTitle = document.getElementById('event-title');
        const modalBody = document.getElementById('event-desc');
        const modalFooter = document.getElementById('event-options');
        
        modalTitle.innerText = "⚖️ 哥布林地下交易所";
        
        const renderMarket = () => {
            // 容错：防止旧存档没有 marketPrices
            if (!Game.State.data.marketPrices) {
                // 如果没有，手动初始化一下（简单补救）
                Game.State.data.marketPrices = { magicIron: 50, darkCrystal: 200, ancientRelic: 1000 };
                Game.State.data.marketTrends = { magicIron: 'flat', darkCrystal: 'flat', ancientRelic: 'flat' };
            }

            const prices = Game.State.data.marketPrices;
            const trends = Game.State.data.marketTrends;
            const marketConf = Game.Config.market.items;
            
            let html = `<div style="display:flex; flex-direction:column; gap:12px;">`;
            html += `<div style="font-size:0.8em; color:#888; text-align:center;">价格每日波动 | 💰 资金: <span style="color:#f1fa8c">${Game.State.data.resources.humanCurrency || 0}</span></div>`;

            for (let key in marketConf) {
                const item = marketConf[key];
                const currentPrice = prices[key] || item.basePrice;
                const trend = trends[key] || 'flat';
                
                let ownCount = 0;
                if (item.isResource) {
                    ownCount = Game.State.data.resources[key] || 0;
                } else {
                    ownCount = (Game.State.data.inventory && Game.State.data.inventory[key]) || 0;
                }

                let trendIcon = "➖";
                let trendColor = "#888";
                if (trend === 'up') { trendIcon = "🔺"; trendColor = "#ff5555"; }
                if (trend === 'down') { trendIcon = "🔻"; trendColor = "#50fa7b"; }

                const percent = Math.floor(((currentPrice - item.basePrice) / item.basePrice) * 100);
                const percentStr = (percent >= 0 ? "+" : "") + percent + "%";

                html += `
                    <div class="card" style="padding:10px; display:flex; flex-direction:column; gap:5px;">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <strong>${item.name}</strong>
                            <span style="font-size:0.9em; color:#aaa;">持有: ${ownCount}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; align-items:center; background:#00000030; padding:5px; border-radius:4px;">
                            <span style="color:#f1fa8c; font-weight:bold;">单价: 💰${currentPrice}</span>
                            <span style="font-size:0.8em; color:${trendColor}">${trendIcon} ${percentStr}</span>
                        </div>
                        <div style="display:flex; gap:10px; margin-top:5px;">
                            <button class="btn-primary" style="flex:1; background:#44475a; font-size:0.9em; padding:8px;" 
                                onclick="Game.UI.handleTrade('${key}', true)">买入</button>
                            <button class="btn-primary" style="flex:1; background:#6272a4; font-size:0.9em; padding:8px;" 
                                onclick="Game.UI.handleTrade('${key}', false)">卖出</button>
                        </div>
                    </div>
                `;
            }
            html += `</div>`;
            modalBody.innerHTML = html;
        };

        this.handleTrade = (key, isBuying) => {
            if (!Game.Market) {
                alert("Market模块未加载，请检查index.html是否引用了market.js");
                return;
            }
            const success = Game.Market.trade(key, isBuying);
            if (success) {
                if(navigator.vibrate) navigator.vibrate(20);
                Game.UI.updateHeader(); 
                renderMarket(); 
            } else {
                const btn = event.target;
                const originText = btn.innerText;
                btn.innerText = isBuying ? "资金不足" : "库存不足";
                btn.style.background = "#ff5555";
                setTimeout(() => {
                    btn.innerText = originText;
                    btn.style.background = isBuying ? "#44475a" : "#6272a4";
                }, 800);
            }
        };

        renderMarket();

        modalFooter.innerHTML = '';
        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn-action';
        closeBtn.innerText = "离开交易所";
        closeBtn.onclick = () => modal.classList.add('hidden');
        modalFooter.appendChild(closeBtn);

        modal.classList.remove('hidden');
    },

    // ===============================
    // 🔬 研究所界面
    // ===============================
    openResearchView: function() {
        const modal = document.getElementById('modal-event');
        const modalTitle = document.getElementById('event-title');
        const modalBody = document.getElementById('event-desc');
        const modalFooter = document.getElementById('event-options');
        
        modalTitle.innerText = "🔬 黑暗研究所";
        
        // 初始化研究标签页状态
        if (!Game.State.data.research) {
            Game.State.data.research = {
                unlockedProjects: [],
                activeTab: 'available' // available 或 unlocked
            };
        }
        
        const renderResearch = () => {
            const activeTab = Game.State.data.research.activeTab;
            
            let html = `
                <div style="display:flex; flex-direction:column; gap:12px;">
                    <!-- 标签页切换 -->
                    <div style="display:flex; gap:10px;">
                        <button class="btn-primary ${activeTab === 'available' ? 'active' : ''}" 
                                onclick="Game.State.data.research.activeTab = 'available'; Game.UI.openResearchView();" 
                                style="${activeTab === 'available' ? 'background:#bd93f9; color:#282a36;' : 'background:#444; color:#f8f8f2;'}">
                            📋 可研究项目
                        </button>
                        <button class="btn-primary ${activeTab === 'unlocked' ? 'active' : ''}" 
                                onclick="Game.State.data.research.activeTab = 'unlocked'; Game.UI.openResearchView();" 
                                style="${activeTab === 'unlocked' ? 'background:#bd93f9; color:#282a36;' : 'background:#444; color:#f8f8f2;'}">
                            🎉 已解锁项目
                        </button>
                    </div>
                    
                    <!-- 研究内容容器 -->
                    <div id="research-content" style="max-height:400px; overflow-y:auto; padding:10px; background:#282a36; border-radius:8px;">
                        ${this.renderResearchContent(activeTab)}
                    </div>
                </div>
            `;
            
            modalBody.innerHTML = html;
        };
        
        this.renderResearchContent = (activeTab) => {
            const allProjects = { ...Game.Config.research.monsterProjects, ...Game.Config.research.locationProjects };
            
            if (activeTab === 'available') {
                const availableProjects = Game.Research.getAvailableProjects();
                
                if (availableProjects.length === 0) {
                    return `
                        <div style="text-align:center; padding:40px; color:#6272a4; border: 2px dashed #444; border-radius:16px;">
                            <p>🔬 当前没有可研究的项目</p>
                            <p>继续发展，等待更多研究选项解锁...</p>
                        </div>
                    `;
                }
                
                let html = '';
                // 按类别分组
                const groupedProjects = {};
                availableProjects.forEach(([key, project]) => {
                    if (!groupedProjects[project.category]) {
                        groupedProjects[project.category] = [];
                    }
                    groupedProjects[project.category].push({ key, project });
                });
                
                Object.entries(groupedProjects).forEach(([category, projects]) => {
                    html += `
                        <div style="margin-bottom:20px;">
                            <h3 style="color:#bd93f9; margin-bottom:10px;">${category}</h3>
                            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:15px;">
                    `;
                    
                    projects.forEach(({ key, project }) => {
                        const costFear = project.baseCost.fearSpores || 0;
                        const costIron = project.baseCost.magicIron || 0;
                        const canAfford = Game.State.hasResource('fearSpores', costFear) && Game.State.hasResource('magicIron', costIron);
                        
                        html += `
                            <div class="card" style="border-color:#50fa7b;">
                                <h4 style="color:#50fa7b; margin-bottom:5px;">${project.name}</h4>
                                <p style="font-size:0.9em; color:#b0b0b0; margin-bottom:10px;">${project.desc}</p>
                                <p style="font-size:0.8em; opacity:0.8; margin-bottom:15px;">
                                    需要天数: ${project.requiredDay}天<br>
                                    消耗资源: ${costFear} 孢子, ${costIron} 魔铁
                                </p>
                                <button class="btn-primary" 
                                        onclick="Game.Research.startResearch('${key}'); Game.UI.openResearchView();" 
                                        style="${canAfford ? '' : 'background:#666; cursor:not-allowed; opacity:0.7;'}"
                                        ${!canAfford ? 'disabled' : ''}>
                                    开始研究
                                </button>
                            </div>
                        `;
                    });
                    
                    html += `
                            </div>
                        </div>
                    `;
                });
                
                return html;
            } else {
                // 已解锁项目
                const unlockedProjects = Game.State.data.research.unlockedProjects;
                
                if (unlockedProjects.length === 0) {
                    return `
                        <div style="text-align:center; padding:40px; color:#6272a4; border: 2px dashed #444; border-radius:16px;">
                            <p>📋 你还没有解锁任何研究项目</p>
                            <p>开始研究，解锁更多强大的魔物和功能！</p>
                        </div>
                    `;
                }
                
                let html = '';
                // 按类别分组
                const groupedProjects = {};
                unlockedProjects.forEach(key => {
                    const project = allProjects[key];
                    if (!groupedProjects[project.category]) {
                        groupedProjects[project.category] = [];
                    }
                    groupedProjects[project.category].push({ key, project });
                });
                
                Object.entries(groupedProjects).forEach(([category, projects]) => {
                    html += `
                        <div style="margin-bottom:20px;">
                            <h3 style="color:#ffb86c; margin-bottom:10px;">${category}</h3>
                            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:15px;">
                    `;
                    
                    projects.forEach(({ key, project }) => {
                        html += `
                            <div class="card" style="border-color:#ffb86c; background-color:#ffb86c10;">
                                <h4 style="color:#ffb86c; margin-bottom:5px;">${project.name}</h4>
                                <p style="font-size:0.9em; color:#b0b0b0; margin-bottom:10px;">${project.desc}</p>
                                <p style="font-size:0.8em; opacity:0.8;">
                                    🎉 已解锁
                                </p>
                            </div>
                        `;
                    });
                    
                    html += `
                            </div>
                        </div>
                    `;
                });
                
                return html;
            }
        };
        
        renderResearch();
        
        modalFooter.innerHTML = '';
        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn-action';
        closeBtn.innerText = "离开研究所";
        closeBtn.onclick = () => modal.classList.add('hidden');
        modalFooter.appendChild(closeBtn);
        
        modal.classList.remove('hidden');
    },
    
    // 辅助功能
    closeAllOverlays: function() {
        document.getElementById('modal-event').classList.add('hidden');
        document.getElementById('building-details').classList.add('hidden');
        document.getElementById('modal-system').classList.add('hidden');
    }
};