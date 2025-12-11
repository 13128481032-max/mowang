window.Game = window.Game || {};

Game.Config = {
    // ==========================================
    // 💎 基础资源设定
    // ==========================================
    initialResources: {
        fearSpores: 200,  // 恐惧孢子 (基础货币)
        magicIron: 0,     // 魔铁矿 (稀有资源)
        humanCurrency: 0  // 人类货币 (特殊用途)
    },

    // ==========================================
    // ⚖️ 贸易系统配置 (新功能)
    // ==========================================
    market: {
        // 每日价格波动范围 (0.8 ~ 1.2 代表跌20%或涨20%)
        minFluctuation: 0.8,
        maxFluctuation: 1.2,
        
        // 商品定义
        items: {
            // 魔铁是特殊资源，允许在市场买卖
            magicIron: {
                name: "魔铁矿",
                basePrice: 50,    // 基础单价 (金币)
                volatility: 0.1,  // 波动性 (低波动)
                isResource: true  // 标记为基础资源
            },
            // 纯投机商品
            darkCrystal: {
                name: "暗影结晶",
                basePrice: 200,
                volatility: 0.3,  // 高波动
                desc: "蕴含不稳定能量的结晶，价格起伏很大。"
            },
            ancientRelic: {
                name: "旧时代遗物",
                basePrice: 1000,
                volatility: 0.5,  // 极高波动 (赌博性质)
                desc: "没人知道这破烂值多少钱，看收藏家心情。"
            }
        }
    },

    // ==========================================
    // ⚔️ 勇者与战斗设定
    // ==========================================
    hero: {
        // --- 属性成长 ---
        baseHp: 100,         // 初始血量
        hpGrowth: 20,        // 每天成长的血量
        baseAtk: 15,         // 初始攻击
        atkGrowth: 3,        // 每天成长的攻击
        
        // --- 出现概率 (动态难度) ---
        baseChance: 0.05,    // 初始概率 5%
        chanceGrowth: 0.002, // 每天增加 0.2%
        maxChance: 0.50,     // 封顶 50%
        
        // --- 战利品 ---
        loot: { 
            fearSpores: 500, 
            humanCurrency: 100,
            magicIron: 50    // 击败勇者必掉魔铁，解决前期卡资源问题
        },

        // --- 决战时刻 ---
        finalBattleDay: 100  // 第100天触发最终BOSS战
    },

    // ==========================================
    // 👑 最终 BOSS 设定
    // ==========================================
    finalBoss: {
        name: "传说中的勇者·光之子",
        hp: 8000, 
        atk: 350,
        desc: "身披金光的神选之子，人类最后的希望。击败他，你的命运将尘埃落定。"
    },

    // ==========================================
    // 🎬 结局文案 (重制版：史诗剧情)
    // ==========================================
    endings: {
        // 结局 A: 仁慈的共存者 (高人类声望 + 高魔物忠诚)
        // 触发条件：两边都讨好，达成了完美的平衡
        utopia: {
            title: "🏆 真结局：跨越种族的黎明",
            color: "#50fa7b", // 绿色
            desc: `
                <div class="end-quote">“我也曾以为光与暗无法相融，直到我看见那座在此刻熠熠生辉的城市。” —— 人类历史学家</div>
                <br>
                <strong>【战局回顾】</strong><br>
                最终决战并非以血流成河告终。当你站在光之子面前时，身后不仅有誓死效忠的魔物军团，还有被你恩惠过的人类商队与平民为你们求情。光之子放下了圣剑，因为他意识到，杀了你才是毁灭和平的罪人。<br><br>
                <strong>【世界线的变动】</strong><br>
                地下城不再是禁地，而成了世界上最大的“经济特区”。<br>
                哥布林成为了最优秀的工程师，史莱姆乐园成了人类儿童的度假胜地。你作为连接两个种族的桥梁，被世人尊称为“永夜的贤王”。<br><br>
                <hr style="border-color:#444; opacity:0.5;">
                <span style="font-size:0.9em; color:#888;">后日谈：听说光之子失业后，现在正在你的黑市里当保安队长...</span>
            `
        },

        // 结局 B: 孤独的暴君 (低人类声望 + 低魔物忠诚)
        // 触发条件：只顾着生产资源，不顾死活，剥削魔物且掠夺人类
        tyrant: {
            title: "🥀 坏结局：孤寂的灰烬王座",
            color: "#6272a4", // 灰紫色
            desc: `
                <div class="end-quote">“他赢得了世界，却输掉了所有能分享胜利的人。”</div>
                <br>
                <strong>【战局回顾】</strong><br>
                光之子倒在了血泊中，但你的魔物军团也伤亡殆尽。幸存的几个手下看着你冷漠的眼神，在深夜里卷款逃跑了。人类恐惧你，魔物怨恨你。<br><br>
                <strong>【世界线的变动】</strong><br>
                你坐在空荡荡的王座上，统治着一片死寂的废墟。没有反抗，也没有赞美。你获得了永恒的生命，却只能与王座上的灰尘为伴。你偶尔会想起刚醒来的那个下午，如果那时多一点仁慈，结局会不会不同？<br><br>
                <hr style="border-color:#444; opacity:0.5;">
                <span style="font-size:0.9em; color:#888;">后日谈：几百年后，冒险者发现魔王大殿里只有一具落寞的枯骨，紧紧抱着一袋没人花的金币。</span>
            `
        },

        // 结局 C: 真正的魔王 (低人类声望 + 高魔物忠诚)
        // 触发条件：对魔物极好，对人类残暴。传统的反派路线。
        demonKing: {
            title: "🔥 霸主结局：深渊降临",
            color: "#ff5555", // 红色
            desc: `
                <div class="end-quote">“恐惧是最好的统治工具。现在，凡人们，跪下。”</div>
                <br>
                <strong>【战局回顾】</strong><br>
                你撕碎了光之子，将他的圣剑折断插在城头。魔物们为你欢呼，那声音震碎了云层。你的名字成为了人类止小儿夜啼的诅咒。<br><br>
                <strong>【世界线的变动】</strong><br>
                人类文明的火种熄灭了，世界迎来了由于你统治的“黑暗纪元”。<br>
                你建立了一个以力量为尊的帝国，所有反抗者都被无情碾碎。虽然残暴，但魔物们视你为千古一帝，誓死追随你的荣光。<br><br>
                <hr style="border-color:#444; opacity:0.5;">
                <span style="font-size:0.9em; color:#888;">后日谈：你在这个世界玩腻了，听说隔壁异世界还有个勇者？准备进军！</span>
            `
        },

        // 结局 D: 被背叛的傀儡 (高人类声望 + 低魔物忠诚)
        // 触发条件：讨好人类，但是压榨魔物。
        puppet: {
            title: "🤡 荒诞结局：被驯化的吉祥物",
            color: "#f1fa8c", // 黄色
            desc: `
                <div class="end-quote">“看啊！那就是传说中的魔王！现在买票还可以合影哦！”</div>
                <br>
                <strong>【战局回顾】</strong><br>
                决战前夕，你的魔物大军因为长期被克扣工资和缺乏尊严，集体罢工并打开了城门。人类长驱直入——但他们没杀你，因为你平时“太友善”了，加上长得还不错。<br><br>
                <strong>【世界线的变动】</strong><br>
                你失去了魔王的权柄，被人类商会包装成了“洗心革面的魔王偶像”。<br>
                你每天的工作是巡回演出、握手会、带货直播。虽然衣食无忧，但每当深夜看着镜子里那个画着小丑妆的自己，你是否听到了深渊的嘲笑？<br><br>
                <hr style="border-color:#444; opacity:0.5;">
                <span style="font-size:0.9em; color:#888;">后日谈：你的自传《我当魔王那些年》成为了年度畅销书榜首。</span>
            `
        }
    },
    // ==========================================
    // 👹 魔物稀有度体系
    // ==========================================
    rarity: {
        common:  { name: "普通", color: "#b0b0b0", mult: 1.0, chance: 0.60 },
        rare:    { name: "稀有", color: "#50fa7b", mult: 1.5, chance: 0.30 }, // 30%
        epic:    { name: "史诗", color: "#bd93f9", mult: 2.5, chance: 0.09 }, // 9%
        legend:  { name: "神级", color: "#ffb86c", mult: 5.0, chance: 0.01 }  // 1%
    },

    monsterUpgrade: {
        baseCost: 200,       // 升级基础花费
        costMultiplier: 1.5, // 消耗递增倍率
        powerPerLevel: 10    // 每级攻击力加成
    },

    // ==========================================
    // ⚔️ 装备数据 (新功能)
    // ==========================================
    items: {
        // --- 武器 ---
        rustSword: {
            name: "生锈铁剑", type: "weapon", atk: 15, hp: 0,
            desc: "虽然生锈了，但砍人还是很疼的。",
            cost: { magicIron: 10, fearSpores: 100 }
        },
        darkBlade: {
            name: "暗黑合金刃", type: "weapon", atk: 50, hp: 0,
            desc: "注入了暗黑魔力的锋利兵器。",
            cost: { magicIron: 50, fearSpores: 500 }
        },
        hellScythe: {
            name: "地狱魔镰", type: "weapon", atk: 120, hp: 0,
            desc: "只有高阶魔物才能驾驭的收割者。",
            cost: { magicIron: 150, fearSpores: 2000 }
        },
        
        // --- 防具 ---
        boneArmor: {
            name: "白骨甲胄", type: "armor", atk: 0, hp: 100,
            desc: "用剩的的冒险者骨头和魔铁做的，很环保。",
            cost: { magicIron: 10, fearSpores: 100 }
        },
        ironPlate: {
            name: "魔铁重甲", type: "armor", atk: 0, hp: 350,
            desc: "厚重坚硬，提供可靠的保护。",
            cost: { magicIron: 50, fearSpores: 500 }
        },
        demonCloak: {
            name: "魔王披风", type: "armor", atk: 10, hp: 800,
            desc: "散发着不祥气息的披风，甚至能增加攻击。",
            cost: { magicIron: 150, fearSpores: 2000 }
        }
    },

    // ==========================================    
    // 🐉 魔物原型库    
    // ==========================================    
    monsters: {
        // 特殊：玩家初始身份
        demonLord: { 
            name: "魔王本尊", 
            hp: 200, atk: 50, critRate: 0.3, critDmg: 2.0, cost: 0 // cost 0 代表不可招募
        },
        // 可招募单位
        slime: { 
            name: "史莱姆", 
            hp: 30, atk: 5, critRate: 0.1, critDmg: 1.5, cost: 500 
        },
        goblin: { 
            name: "哥布林", 
            hp: 50, atk: 12, critRate: 0.2, critDmg: 2.0, cost: 800 
        },
        skeleton: { 
            name: "骷髅兵", 
            hp: 40, atk: 18, critRate: 0.05, critDmg: 1.2, cost: 700 
        },
        // 可研究解锁的魔物
        darkElf: { 
            name: "暗精灵", 
            hp: 60, atk: 25, critRate: 0.3, critDmg: 2.0, cost: 1500 
        },
        vampire: { 
            name: "吸血鬼", 
            hp: 80, atk: 35, critRate: 0.25, critDmg: 2.2, cost: 2500 
        },
        werewolf: { 
            name: "狼人", 
            hp: 100, atk: 30, critRate: 0.15, critDmg: 1.8, cost: 2000 
        }
    },

    // ==========================================    
    // 🏰 建筑数据    
    // ==========================================    
    buildings: {        
        twistedForest: {            
            id: 'twistedForest',            
            name: '扭曲林地',            
            desc: '魔物栖息的基础，产出微量孢子。',            
            baseCost: { fearSpores: 100, magicIron: 0 },            
            production: { fearSpores: 10 }            // 每日产出
        },        
        phantomTheater: {            
            id: 'phantomTheater',            
            name: '幻影剧场',            
            desc: '制造恐惧幻象，大幅增加孢子产量。',            
            baseCost: { fearSpores: 300, magicIron: 50 },            
            production: { fearSpores: 50 }
        },        
        goblinMarket: {            
            id: 'goblinMarket',            
            name: '哥布林黑市',            
            desc: '走私商人的聚集地，可以买卖物资，通过差价获利。',            
            baseCost: { fearSpores: 800, magicIron: 20 },            
            production: { humanCurrency: 10 }            // 黑市每天还会产出一点保护费(金币)
        },        
        abyssGate: {            
            id: 'abyssGate',            
            name: '深渊传送阵',            
            desc: '连接外部世界，产出珍贵的魔铁。',            
            // Lv1 不消耗魔铁，防止死循环            
            baseCost: { fearSpores: 1200, magicIron: 0 },              
            production: { magicIron: 5 }
        },        
        researchLab: {            
            id: 'researchLab',            
            name: '暗黑研究所',            
            desc: '进行魔物与地点研究的场所，解锁新的魔物类型和建筑选项。',            
            baseCost: { fearSpores: 2000, magicIron: 100 },            
            production: { magicIron: 2 }            // 每日产出少量魔铁
        }
    },
    
    // ==========================================    
    // 🔬 研究系统配置    
    // ==========================================    
    research: {
        // 可研究的魔物角色
        monsterProjects: {
            darkElf: {
                name: '暗精灵',
                type: 'monster',
                desc: '来自幽暗森林的神秘种族，擅长隐匿和魔法攻击。',
                baseCost: { fearSpores: 1500, magicIron: 50 },
                unlocks: 'darkElf',
                requiredDay: 10,
                category: '魔物'
            },
            vampire: {
                name: '吸血鬼',
                type: 'monster',
                desc: '永生的暗夜贵族，拥有强大的恢复能力和魅惑技能。',
                baseCost: { fearSpores: 3000, magicIron: 150 },
                unlocks: 'vampire',
                requiredDay: 20,
                category: '魔物'
            },
            werewolf: {
                name: '狼人',
                type: 'monster',
                desc: '可以在人形和狼形之间切换的强大战士。',
                baseCost: { fearSpores: 2500, magicIron: 100 },
                unlocks: 'werewolf',
                requiredDay: 15,
                category: '魔物'
            }
        },
        
        // 可研究的地点和陷阱
        locationProjects: {
            spikeTrap: {
                name: '尖刺陷阱',
                type: 'trap',
                desc: '基础的物理陷阱，对闯入者造成伤害。',
                baseCost: { fearSpores: 800, magicIron: 20 },
                unlocks: 'spikeTrap',
                requiredDay: 5,
                category: '陷阱'
            },
            teleportCircle: {
                name: '传送法阵',
                type: 'mechanism',
                desc: '可以将敌人传送到危险区域的魔法装置。',
                baseCost: { fearSpores: 2000, magicIron: 80 },
                unlocks: 'teleportCircle',
                requiredDay: 18,
                category: '机关'
            },
            monsterTavern: {
                name: '魔物酒馆',
                type: 'building',
                desc: '吸引各地魔物前来的娱乐场所，增加魔物忠诚。',
                baseCost: { fearSpores: 3500, magicIron: 120 },
                unlocks: 'monsterTavern',
                requiredDay: 25,
                category: '建筑'
            },
            hauntedMansion: {
                name: '闹鬼豪宅',
                type: 'tourist',
                desc: '人类冒险者喜爱探索的恐怖景点，增加金币收入。',
                baseCost: { fearSpores: 4000, magicIron: 150 },
                unlocks: 'hauntedMansion',
                requiredDay: 30,
                category: '旅游'
            }
        }
    }
};