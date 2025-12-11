window.Game = window.Game || {};
Game.State = {
    // 游戏核心数据容器
    data: {},

    // ==========================================
    // 📥 初始化与读档
    // ==========================================
    init: function() {
        const saved = localStorage.getItem('demonKingSave');
        if (saved) {
            try {
                this.data = JSON.parse(saved);
                
                // --- 存档兼容性修复 ---
                if (!this.data.hiddenStats) {
                    this.data.hiddenStats = { humanRep: 0, monsterLoy: 0 };
                }
                if (!this.data.monsters) {
                    this.data.monsters = [];
                }
                // 修复：确保旧存档也有 inventory
                if (!this.data.inventory) {
                    this.data.inventory = {};
                }
                // 修复：确保旧存档也有 storyChains
                if (!this.data.storyChains) {
                    this.data.storyChains = {};
                }
                // 修复：确保旧存档也有 marketPrices
                if (!this.data.marketPrices) {
                     // 默认市场价格
                    this.data.marketPrices = { magicIron: 50, darkCrystal: 200, ancientRelic: 1000 };
                    this.data.marketTrends = { magicIron: 'flat', darkCrystal: 'flat', ancientRelic: 'flat' };
                }

                console.log("✅ 存档加载成功", this.data);
            } catch (e) {
                console.error("存档损坏，重置游戏", e);
                this.resetData();
            }
        } else {
            this.resetData();
            console.log("🆕 新游戏已创建");
        }
    },

    // ==========================================
    // 🔄 重置数据 (新游戏)
    // ==========================================
    resetData: function() {
        this.data = {
            // 基础信息
            day: 1,
            season: 'spring',
            
            // 资源
            resources: { ...Game.Config.initialResources },
            
            // 建筑状态
            buildings: {
                twistedForest: { level: 1 },
                phantomTheater: { level: 0 },
                abyssGate: { level: 0 },
                goblinMarket: { level: 0 } // 确保包含黑市
            },
            
            // 物品库存 (装备/材料)
            inventory: {}, 

            // 市场状态
            marketPrices: {
                magicIron: Game.Config.market.items.magicIron.basePrice,
                darkCrystal: Game.Config.market.items.darkCrystal.basePrice,
                ancientRelic: Game.Config.market.items.ancientRelic.basePrice
            },
            marketTrends: {
                magicIron: 'flat', darkCrystal: 'flat', ancientRelic: 'flat'
            },

            // 魔物军团
            monsters: [
                {
                    type: "demonLord",      
                    name: "魔王·阿撒兹勒",   
                    level: 1,
                    rarityKey: "legend",    
                    rarityMult: 5.0,        
                    intimacy: 100           
                }
            ],
            
            // 隐形数值 (结局判定)
            hiddenStats: {
                humanRep: 0,   // 人类声望
                monsterLoy: 0  // 魔物忠诚
            },
            
            // === 剧情链进度记录 ===
            storyChains: {
                goblinLove: 0,    // 哥布林之恋
                skeletonHair: 0,  // 骷髅生发
                susChef: 0,       // 可疑厨师
                dragonEgg: 0      // 龙蛋抉择
            },
            
            // 已触发的一次性事件ID
            eventsTriggered: [],
            
            // 勇者系统
            lastHeroType: null,
            
            // 俘虏系统
            captives: [],
            
            // 员工系统
            employees: [],
            
            // 研究系统
            research: {
                // 已解锁的研究项目
                unlockedProjects: []
            }
        };
        this.save();
    },

    // ==========================================
    // 💾 存档与系统操作
    // ==========================================
    save: function() {
        localStorage.setItem('demonKingSave', JSON.stringify(this.data));
    },

    resetGame: function() {
        if(confirm("⚠️ 警告：确定要删除所有进度重新开始吗？\n(此操作无法撤销)")) {
            localStorage.removeItem('demonKingSave');
            location.reload();
        }
    },

    // ==========================================
    // ⚖️ 数值操作接口
    // ==========================================
    
    // 修改资源
    addResource: function(type, amount) {
        if (!this.data.resources[type]) this.data.resources[type] = 0;
        this.data.resources[type] += amount;
        
        if (this.data.resources[type] < 0) this.data.resources[type] = 0;

        if (window.Game && Game.UI && Game.UI.updateHeader) {
            Game.UI.updateHeader();
        }
    },

    // 检查资源
    hasResource: function(type, amount) {
        return (this.data.resources[type] || 0) >= amount;
    },

    // 修改隐形数值 (声望/忠诚)
    adjustHiddenStats: function(changeH, changeM) {
        if (!this.data.hiddenStats) this.data.hiddenStats = { humanRep: 0, monsterLoy: 0 };

        this.data.hiddenStats.humanRep += changeH;
        this.data.hiddenStats.monsterLoy += changeM;

        console.log(`[隐形数值] 人类:${this.data.hiddenStats.humanRep}, 忠诚:${this.data.hiddenStats.monsterLoy}`);
        this.save();
    },

    // ==========================================
    // 📖 剧情推进接口 (修复报错的关键函数)
    // ==========================================
    advanceStory: function(storyKey) {
        // 确保对象存在
        if (!this.data.storyChains) this.data.storyChains = {};
        
        // 如果之前没有记录，初始化为0
        if (typeof this.data.storyChains[storyKey] === 'undefined') {
            this.data.storyChains[storyKey] = 0;
        }
        
        // 进度+1
        this.data.storyChains[storyKey]++;
        
        this.save();
        console.log(`[剧情] ${storyKey} 推进至第 ${this.data.storyChains[storyKey]} 集`);
    }
};