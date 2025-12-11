window.Game = window.Game || {};
Game.Monsters = {
    // ==========================================    
    // 🎨 渲染逻辑 (适配装备槽 UI)
    // ==========================================    
    renderList: function() {
        const list = document.getElementById('monster-list');
        if (!list) return;
        
        list.innerHTML = '';
        const monsters = Game.State.data.monsters || [];

        // 1. 遍历并渲染卡片
        monsters.forEach((m, index) => {
            // 获取配置信息
            const rConfig = Game.Config.rarity[m.rarityKey];
            const stats = this.calculateStats(m);
            // 计算升级费用: 基础值 * (1.5 ^ (等级-1))
            const cost = Math.floor(Game.Config.monsterUpgrade.baseCost * Math.pow(1.5, m.level - 1));

            // --- 获取当前装备信息 ---
            const equip = m.equipment || {};
            // 如果 Game.Config.items 还没加载或找不到ID，显示默认文本
            const wItem = equip.weapon && Game.Config.items ? Game.Config.items[equip.weapon] : null;
            const aItem = equip.armor && Game.Config.items ? Game.Config.items[equip.armor] : null;

            const wName = wItem ? wItem.name : "无武器";
            const aName = aItem ? aItem.name : "无防具";

            const div = document.createElement('div');
            div.className = 'card';
            
            // 动态设置样式：边框颜色和微弱的背景色
            div.style.borderColor = rConfig.color;
            div.style.backgroundColor = `${rConfig.color}10`; // Hex颜色加10表示约6%透明度

            // 构建卡片 HTML
            div.innerHTML = `
                <h4 style="color:${rConfig.color}; display:flex; justify-content:space-between; align-items:center;">
                    <span>${m.name}</span>
                    <span style="font-size:0.7em; background:${rConfig.color}; color:#282a36; padding:2px 6px; border-radius:10px;">${rConfig.name}</span>
                </h4>
                
                <div class="stats-box" style="background:rgba(0,0,0,0.3); padding:8px; border-radius:8px; margin:8px 0; font-size:0.85em;">
                    <div style="display:flex; justify-content:space-between;">
                        <span>❤️ HP: ${stats.maxHp}</span>
                        <span>⚔️ ATK: ${stats.atk}</span>
                    </div>
                    <div style="margin-top:4px; color:#bd93f9; display:flex; justify-content:space-between;">
                        <span>⚡ 暴击: ${(stats.critRate * 100).toFixed(0)}%</span>
                    </div>
                </div>

                <div style="display:flex; gap:5px; margin-bottom:10px;">
                    <button class="btn-equip" style="flex:1; background:rgba(0,0,0,0.3); border:1px solid #444; color:${wItem?'#f1fa8c':'#888'}; padding:6px; border-radius:4px; cursor:pointer; font-size:0.8em;" 
                        onclick="Game.UI.openEquipModal(${index}, 'weapon')">
                        ⚔️ ${wName}
                    </button>
                    <button class="btn-equip" style="flex:1; background:rgba(0,0,0,0.3); border:1px solid #444; color:${aItem?'#8be9fd':'#888'}; padding:6px; border-radius:4px; cursor:pointer; font-size:0.8em;" 
                        onclick="Game.UI.openEquipModal(${index}, 'armor')">
                        🛡️ ${aName}
                    </button>
                </div>

                <button class="btn-train" onclick="Game.Monsters.upgrade(${index}, ${cost})">
                    <div style="font-weight:bold;">Lv.${m.level} ➪ Lv.${m.level + 1}</div>
                    <div style="font-size:0.8em; opacity:0.8;">-${cost} 孢子</div>
                </button>
            `;
            list.appendChild(div);
        });

        // 2. 更新顶部的总战力面板
        this.renderTotalPower(monsters);

        // 3. 空状态处理
        if (monsters.length === 0) {
            list.innerHTML = `
                <div style="grid-column:1/-1; text-align:center; padding:40px; color:#6272a4; border: 2px dashed #444; border-radius:16px;">
                    <p>👻 你的军团空空如也...</p>
                    <p>点击下方按钮招募第一个手下！</p>
                </div>
            `;
        }

        // 4. 绑定招募按钮 (防止页面重置后事件丢失)
        const btnRecruit = document.getElementById('btn-recruit');
        if(btnRecruit) {
            // 移除旧事件监听器 (通过克隆节点)
            const newBtn = btnRecruit.cloneNode(true);
            btnRecruit.parentNode.replaceChild(newBtn, btnRecruit);
            newBtn.onclick = () => this.recruit();
        }
    },

    // ==========================================
    // 🛡️ 战力计算与显示
    // ==========================================
    renderTotalPower: function(monsters) {
        let total = 0;
        // 计算所有魔物的攻击力总和作为简易战力
        monsters.forEach(m => {
            const stats = this.calculateStats(m);
            total += stats.atk;
        });
        
        const panel = document.getElementById('total-power-panel');
        if (panel) {
            panel.innerHTML = `
                <div style="font-size:0.8em; color:#888; text-transform:uppercase; letter-spacing:1px;">Army Power</div>
                <div style="font-size:2em; line-height:1; text-shadow:0 2px 10px rgba(255, 85, 85, 0.4);">
                    ${total.toLocaleString()}
                </div>
            `;
        }
    },

    // 获取军团总战力 (供 Events.js 和 Combat.js 调用)
    getTotalArmyPower: function() {
        const monsters = Game.State.data.monsters || [];
        let total = 0;
        monsters.forEach(m => total += this.calculateStats(m).atk);
        return total;
    },

    // ==========================================
    // 📊 核心数值：属性计算器 (含装备加成)
    // ==========================================
    calculateStats: function(monster) {
        // 防止数据错误
        if (!monster || !monster.type) return { maxHp: 1, atk: 1, critRate: 0, critDmg: 1 };

        const base = Game.Config.monsters[monster.type];
        const rMult = monster.rarityMult || 1; 

        // 1. 基础数值公式: (基础数值 + (等级-1)*成长值) * 稀有度倍率
        // 假设 HP成长是10，ATK成长是5
        let hp = Math.floor((base.hp + (monster.level - 1) * 10) * rMult);
        let atk = Math.floor((base.atk + (monster.level - 1) * 5) * rMult);
        
        // 2. 装备加成计算
        if (monster.equipment && Game.Config.items) {
            // 武器加成
            if (monster.equipment.weapon) {
                const w = Game.Config.items[monster.equipment.weapon];
                if (w) {
                    atk += (w.atk || 0);
                    hp += (w.hp || 0);
                }
            }
            // 防具加成
            if (monster.equipment.armor) {
                const a = Game.Config.items[monster.equipment.armor];
                if (a) {
                    hp += (a.hp || 0);
                    atk += (a.atk || 0);
                }
            }
        }
        
        // 神级(legend)额外获得20%暴击率
        const extraCrit = monster.rarityKey === 'legend' ? 0.2 : 0;

        return {
            maxHp: hp,
            atk: atk,
            critRate: base.critRate + extraCrit,
            critDmg: base.critDmg
        };
    },

    // ==========================================
    // 🆙 升级系统 (特训)
    // ==========================================
    upgrade: function(index, cost) {
        if (Game.State.hasResource('fearSpores', cost)) {
            // 扣除资源
            Game.State.addResource('fearSpores', -cost);
            
            // 提升等级
            Game.State.data.monsters[index].level++;
            
            // 保存并刷新
            Game.State.save();
            this.renderList();
            
            // 简单的震动反馈 (如果设备支持)
            if(navigator.vibrate) navigator.vibrate(30);
            
        } else {
            alert(`资源不足！需要 ${cost} 恐惧孢子。`);
        }
    },

    // ==========================================
    // 🎰 招募系统 (抽卡 Gacha)
    // ==========================================
    recruit: function() {
        const cost = 500;
        
        // 1. 检查资源
        if (!Game.State.hasResource('fearSpores', cost)) {
            alert(`招募需要 ${cost} 恐惧孢子！快去生产更多恐惧吧！`);
            return;
        }

        // 2. 扣款
        Game.State.addResource('fearSpores', -cost);

        // 3. 随机抽取怪物类型 (Slime, Goblin, Skeleton...)
        const types = Object.keys(Game.Config.monsters);
        // 排除掉不能招募的类型 (cost 为 0 或 undefined 的通常是特殊单位如魔王)
        const recruitableTypes = types.filter(t => Game.Config.monsters[t].cost > 0);
        const typeKey = recruitableTypes[Math.floor(Math.random() * recruitableTypes.length)];
        const baseInfo = Game.Config.monsters[typeKey];

        // 4. 随机抽取稀有度 (权重算法)
        const rand = Math.random();
        let rKey = 'common';
        let acc = 0;
        
        // 遍历 Config 中的 rarity 定义
        for (let k in Game.Config.rarity) {
            acc += Game.Config.rarity[k].chance;
            if (rand < acc) {
                rKey = k;
                break;
            }
        }
        
        const rConfig = Game.Config.rarity[rKey];

        // 5. 生成新数据
        const newMonster = {
            type: typeKey,
            name: baseInfo.name, 
            level: 1,
            rarityKey: rKey,
            rarityMult: rConfig.mult,
            // 初始化空的装备栏
            equipment: { weapon: null, armor: null }
        };

        // 6. 存入状态
        Game.State.data.monsters.push(newMonster);
        Game.State.save();
        
        // 7. 刷新界面
        this.renderList();

        // 8. 抽卡结果弹窗 (调用 UI 模块)
        // 根据稀有度显示不同的表情
        let emoji = "🎉";
        if (rKey === 'rare') emoji = "✨";
        if (rKey === 'epic') emoji = "🔥";
        if (rKey === 'legend') emoji = "👑 🤯";

        Game.UI.showEventModal(
            `${emoji} 招募成功！`,
            `你获得了一只 <strong style="color:${rConfig.color}">${rConfig.name}</strong> 的 <strong>${baseInfo.name}</strong>！<br>战斗力倍率: x${rConfig.mult}`,
            [{ text: "收入麾下", action: () => {} }]
        );
    }
};