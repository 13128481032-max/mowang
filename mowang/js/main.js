window.Game = window.Game || {};
Game.Main = {
    // ==========================================
    // 🚀 游戏初始化入口
    // ==========================================
    init: function() {
        console.log("正在初始化魔王城...");
        
        // 1. 检查是否有存档
        const hasSave = localStorage.getItem('demonKingSave');
        
        // 2. 初始化核心数据
        Game.State.init();
        
        // 3. 定义进入游戏的主逻辑
        const enterGame = () => {
            // 刷新所有界面组件
            Game.UI.updateHeader();
            Game.UI.renderBuildings();
            Game.Monsters.renderList();
            Game.UI.switchView('buildings');
            
            console.log("游戏加载完成。当前天数:", Game.State.data.day);
            
            // 如果是新游戏，给一点初始提示
            if (!hasSave) {
                // 延迟一点显示提示，避免和开场动画冲突
                setTimeout(() => {
                    // 使用自定义弹窗代替 alert 会更好看，但这里用 alert 保持简单兼容
                    alert("💡 提示：点击【领地建设】中的【深渊传送阵】可以查看详细信息。\n作为魔王，你需要先积攒一些恐惧孢子！");
                }, 500);
            }
        };

        // 4. 根据存档状态决定流程
        if (hasSave) {
            // A. 有存档 -> 直接进入游戏，跳过动画
            enterGame();
        } else {
            // B. 无存档 (新游戏) -> 播放开场动画
            
            // 先隐藏主界面元素，防止动画播放时背景杂乱
            const topBar = document.getElementById('top-bar');
            const mainContent = document.getElementById('main-content');
            const bottomBar = document.getElementById('bottom-bar');
            
            if(topBar) topBar.style.opacity = 0;
            if(mainContent) mainContent.style.opacity = 0;
            if(bottomBar) bottomBar.style.opacity = 0;

            // 启动开场动画
            if (Game.Intro && Game.Intro.start) {
                Game.Intro.start(() => {
                    // 动画播放完毕的回调
                    
                    // 恢复主界面显示 (带一点渐变效果会更好，这里直接恢复)
                    if(topBar) { topBar.style.transition = 'opacity 1s'; topBar.style.opacity = 1; }
                    if(mainContent) { mainContent.style.transition = 'opacity 1s'; mainContent.style.opacity = 1; }
                    if(bottomBar) { bottomBar.style.transition = 'opacity 1s'; bottomBar.style.opacity = 1; }
                    
                    // 正式进入游戏
                    enterGame();
                });
            } else {
                // 如果 Intro 模块没加载成功，直接进入
                console.warn("Intro模块未加载，跳过动画");
                if(topBar) topBar.style.opacity = 1;
                if(mainContent) mainContent.style.opacity = 1;
                if(bottomBar) bottomBar.style.opacity = 1;
                enterGame();
            }
        }
    },

    // ==========================================
    // 🌙 核心循环：结束本日
    // ==========================================
    endDay: function() {
        // 1. 计算今日所有建筑的产出
        const production = this.calculateProduction();
        
        // 2. 将产出资源添加到仓库
        if (production.fearSpores > 0) {
            Game.State.addResource('fearSpores', production.fearSpores);
        }
        if (production.magicIron > 0) {
            Game.State.addResource('magicIron', production.magicIron);
        }
        if (production.humanCurrency > 0) {
            Game.State.addResource('humanCurrency', production.humanCurrency);
        }

        // --- 新增：触发市场价格波动 ---
        // 必须在 State.save() 之前调用
        if (Game.Market) {
            Game.Market.fluctuatePrices();
        }
        // 3. 生成“日报总结” (HTML格式，用于显示在事件弹窗中)
        // 使用不同的颜色高亮不同的资源，增强视觉反馈
        let summaryText = `<br><hr style="border-color:#333; margin:15px 0 10px 0;">`;
        summaryText += `<strong>📅 第 ${Game.State.data.day} 天 - 资源结算:</strong><br>`;
        
        if (production.fearSpores > 0) {
            summaryText += `<span style="color:#ff79c6">👿 恐惧孢子 +${production.fearSpores}</span><br>`;
        }
        if (production.magicIron > 0) {
            summaryText += `<span style="color:#bd93f9">⛏️ 魔铁矿 +${production.magicIron}</span><br>`;
        }
        if (production.humanCurrency > 0) {
            summaryText += `<span style="color:#f1fa8c">💰 金币 +${production.humanCurrency}</span><br>`;
        }
        
        // 如果完全没有产出 (例如所有建筑都是0级)
        if (production.fearSpores === 0 && production.magicIron === 0 && production.humanCurrency === 0) {
            summaryText += `<span style="color:#666">...今日无任何产出...</span><br>`;
        }

        // 4. 推进游戏时间
        Game.State.data.day++;
        
        // 5. 调用事件系统 (将日报文本传进去)
        // 事件系统会决定是触发勇者、随机事件，还是只显示这个日报
        Game.Events.dailyCheck(summaryText);

        // 6. 保存游戏状态并刷新UI
        Game.State.save();
        Game.UI.updateHeader();
    },

    // ==========================================
    // 💾 手动保存功能
    // ==========================================
    manualSave: function() {
        Game.State.save();
        // 视觉反馈
        alert("✅ 游戏进度已保存！");
        // 关闭系统菜单
        Game.UI.toggleSystemMenu();
    },

    // ==========================================
    // 🏭 辅助函数：计算产出
    // ==========================================
    calculateProduction: function() {
        let dailyFear = 0;
        let dailyIron = 0;
        let dailyGold = 0;

        const bData = Game.State.data.buildings; // 玩家的建筑数据
        const bConf = Game.Config.buildings;     // 建筑的配置数据 (产出公式)
        const employees = Game.State.data.employees || []; // 员工数据

        // 辅助函数：计算单个建筑的产出，考虑员工效果
        const calculateBuildingProduction = (buildingId) => {
            if (!bData[buildingId] || bData[buildingId].level <= 0) return { fear: 0, iron: 0, gold: 0 };
            
            // 基础产出
            const baseFear = bConf[buildingId].production.fearSpores || 0;
            const baseIron = bConf[buildingId].production.magicIron || 0;
            const baseGold = bConf[buildingId].production.humanCurrency || 0;
            
            // 等级影响
            const levelMultiplier = bData[buildingId].level;
            
            // 员工影响
            const assignedEmployee = employees.find(emp => emp.assignedLocation === buildingId);
            let employeeEffect = 0;
            if (assignedEmployee) {
                employeeEffect = Game.Employees.getLocationEffect(buildingId, assignedEmployee);
            }
            const effectMultiplier = 1.0 + employeeEffect;
            
            // 计算最终产出
            return {
                fear: Math.round(baseFear * levelMultiplier * effectMultiplier),
                iron: Math.round(baseIron * levelMultiplier * effectMultiplier),
                gold: Math.round(baseGold * levelMultiplier * effectMultiplier)
            };
        };
        
        // 1. 扭曲林地 (产出孢子)
        const twistedForestProd = calculateBuildingProduction('twistedForest');
        dailyFear += twistedForestProd.fear;
        dailyIron += twistedForestProd.iron;
        dailyGold += twistedForestProd.gold;
        
        // 2. 幻影剧场 (产出大量孢子)
        const phantomTheaterProd = calculateBuildingProduction('phantomTheater');
        dailyFear += phantomTheaterProd.fear;
        dailyIron += phantomTheaterProd.iron;
        dailyGold += phantomTheaterProd.gold;
        
        // 3. 深渊传送阵 (产出魔铁)
        const abyssGateProd = calculateBuildingProduction('abyssGate');
        dailyFear += abyssGateProd.fear;
        dailyIron += abyssGateProd.iron;
        dailyGold += abyssGateProd.gold;
        
        // 4. 哥布林市场 (产出金币)
        const goblinMarketProd = calculateBuildingProduction('goblinMarket');
        dailyFear += goblinMarketProd.fear;
        dailyIron += goblinMarketProd.iron;
        dailyGold += goblinMarketProd.gold;

        return { 
            fearSpores: dailyFear, 
            magicIron: dailyIron,
            humanCurrency: dailyGold
        };
    }
};

// 浏览器加载完毕后启动游戏
window.onload = function() {
    Game.Main.init();
};