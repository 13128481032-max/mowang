window.Game = window.Game || {};
Game.Events = {
    // ==========================================
    // 📅 每日检测入口 (Main.js 调用的就是这个)
    // ==========================================
    dailyCheck: function(summaryText) {
        // 容错：防止数据未初始化
        if (!Game.State.data) return;
        
        const currentDay = Game.State.data.day;
        const hConf = Game.Config.hero;

        // === 1. 终局判定：检查是否到达决战日 ===
        if (hConf.finalBattleDay && currentDay >= hConf.finalBattleDay) {
            this.triggerFinalBattle();
            return;
        }

        // === 2. 勇者生成机制 ===
        // 确保每回合都有不同勇者前来
        const roll = Math.random();
        
        // --- 判定 A: 勇者来袭 (100%概率，每回合必来) ---
        this.triggerHeroAttack(summaryText);
        return;
    },

    // ==========================================
    // 👑 最终决战 (The Final Battle)
    // ==========================================
    triggerFinalBattle: function() {
        const boss = Game.Config.finalBoss;
        
        const title = `🛑 最终决战：命运之日`;
        const desc = `
            <div style="text-align:center; color:#ff5555; font-size:1.2em; font-weight:bold; margin-bottom:10px;">第 ${Game.State.data.day} 天</div>
            天空变成了血红色，大地在颤抖。
            <strong>${boss.name}</strong> 站在地下城的入口，身后是整个人类联军。
            <br><br>
            <span style="color:#ffb86c; font-size:1.1em;">HP: ??? (深不可测) / ATK: ???</span>
            <br><br>
            <em style="color:#ccc;">"${boss.desc}"</em>
        `;

        const options = [
            {
                text: "为了魔族的荣耀！(决战)",
                dontClose: true,
                action: () => {
                    const modalBody = document.getElementById('event-desc');
                    const modalFooter = document.getElementById('event-options');
                    modalBody.innerHTML = '<div id="live-combat-log" style="border-color:#ff5555; box-shadow:0 0 15px #ff5555;">最终战斗开始...</div>';
                    modalFooter.classList.add('hidden');

                    const bossStats = { hp: boss.hp, atk: boss.atk, name: boss.name };

                    const onBattleFinished = (isWin) => {
                        if (isWin) {
                            setTimeout(() => {
                                this.triggerEnding();
                            }, 1500);
                        } else {
                            modalBody.innerHTML += `
                                <div style="text-align:center; margin-top:20px; padding:15px; background:#2a1111; border:1px solid #ff5555; border-radius:8px;">
                                    <h3 style="color:#ff5555; margin:0;">魔王城覆灭</h3>
                                    <p style="color:#ccc; font-size:0.9em;">你败给了光之子... 历史由胜利者书写。</p>
                                </div>
                            `;
                            const restartBtn = document.createElement('button');
                            restartBtn.className = 'btn-primary big-btn';
                            restartBtn.innerText = "重新开始";
                            restartBtn.style.marginTop = "20px";
                            restartBtn.onclick = () => Game.State.resetGame();
                            
                            modalFooter.innerHTML = '';
                            modalFooter.appendChild(restartBtn);
                            modalFooter.classList.remove('hidden');
                        }
                    };

                    Game.Combat.startBattleAsync(bossStats, 'live-combat-log', onBattleFinished);
                }
            }
        ];
        
        Game.UI.showEventModal(title, desc, options);
    },

    // ==========================================
    // 🎬 结局结算系统
    // ==========================================
    triggerEnding: function() {
        const stats = Game.State.data.hiddenStats || { humanRep: 0, monsterLoy: 0 };
        const hRep = stats.humanRep;
        const mLoy = stats.monsterLoy;
        
        console.log(`[结局判定] 人类声望:${hRep}, 魔物忠诚:${mLoy}`);

        let endingKey = "tyrant"; 
        
        if (hRep >= 0 && mLoy >= 0) endingKey = "utopia";      
        else if (hRep < 0 && mLoy >= 0) endingKey = "demonKing";   
        else if (hRep >= 0 && mLoy < 0) endingKey = "puppet";      
        else endingKey = "tyrant";      

        const endConfig = Game.Config.endings[endingKey];

        const modalBody = document.getElementById('event-desc');
        const modalFooter = document.getElementById('event-options');
        const modalTitle = document.getElementById('event-title');
        
        modalTitle.innerText = "📅 命运的终点";
        
        const styleInjection = `
            <style>
                .end-quote {
                    font-style: italic;
                    color: #aaa;
                    border-left: 3px solid ${endConfig.color};
                    padding-left: 10px;
                    margin: 10px 0;
                    background: rgba(0,0,0,0.2);
                    padding: 8px;
                }
            </style>
        `;

        const endHtml = `
            ${styleInjection}
            <div style="text-align:left; padding:5px;">
                <h2 style="color:${endConfig.color}; text-align:center; margin-bottom:10px; text-shadow:0 0 10px ${endConfig.color}40;">
                    ${endConfig.title}
                </h2>
                
                <div style="font-size:0.95em; line-height:1.6; color:#e0e0e0;">
                    ${endConfig.desc}
                </div>

                <div style="margin-top:25px; font-size:0.85em; background:#191a21; padding:15px; border-radius:8px; border:1px solid #444; display:flex; justify-content:space-around;">
                    <div style="text-align:center">
                        <div style="color:#888; margin-bottom:5px;">人类评价</div>
                        <div style="font-size:1.2em; color:${hRep>=0?'#50fa7b':'#ff5555'}">${hRep}</div>
                    </div>
                    <div style="width:1px; background:#444;"></div>
                    <div style="text-align:center">
                        <div style="color:#888; margin-bottom:5px;">军团忠诚</div>
                        <div style="font-size:1.2em; color:${mLoy>=0?'#50fa7b':'#ff5555'}">${mLoy}</div>
                    </div>
                </div>
            </div>
        `;
        
        modalBody.innerHTML = endHtml;
        modalFooter.innerHTML = '';
        
        const restartBtn = document.createElement('button');
        restartBtn.className = 'btn-primary btn-action';
        restartBtn.style.background = `linear-gradient(45deg, ${endConfig.color}, #444)`;
        restartBtn.style.marginTop = "10px";
        restartBtn.innerText = "开启新的轮回 (重置游戏)";
        restartBtn.onclick = () => Game.State.resetGame();
        
        modalFooter.appendChild(restartBtn);
        document.getElementById('modal-event').classList.remove('hidden');
    },

    // ==========================================
    // ⚔️ 普通勇者讨伐
    // ==========================================
    triggerHeroAttack: function(summaryText) {
        const day = Game.State.data.day;
        const hConf = Game.Config.hero;
        
        // 人格系统：为勇者随机分配人格
        const personalities = [
            { key: 'greedy', name: '贪婪', desc: '眼里只有宝箱，会忽略陷阱', color: '#ffb86c' },
            { key: 'brave', name: '勇敢', desc: '勇往直前，不会退缩', color: '#50fa7b' },
            { key: 'cowardly', name: '懦弱', desc: '遇到危险会逃跑', color: '#bd93f9' },
            { key: 'curious', name: '好奇', desc: '会触发所有可疑机关', color: '#f1fa8c' }
        ];
        
        const personality = personalities[Math.floor(Math.random() * personalities.length)];
        
        // 勇者类型：确保每回合生成不同类型的勇者
        const heroTypes = ['见习勇者', '资深勇者', '精英勇者', '传奇勇者', '神圣勇者'];
        let availableHeroTypes = heroTypes.filter(type => type !== Game.State.data.lastHeroType);
        
        // 如果所有类型都用过了（理论上不可能，因为只有5种类型，游戏不会持续超过5回合），则重置
        if (availableHeroTypes.length === 0) {
            availableHeroTypes = heroTypes;
        }
        
        const heroType = availableHeroTypes[Math.floor(Math.random() * availableHeroTypes.length)];
        // 更新上一回合勇者类型
        Game.State.data.lastHeroType = heroType;
        Game.State.save();
        const level = Math.ceil(day/4);
        
        const heroStats = {
            hp: hConf.baseHp + (day * hConf.hpGrowth),
            atk: hConf.baseAtk + (day * hConf.atkGrowth),
            personality: personality.key,
            type: heroType
        };

        const loot = {
            spores: hConf.loot.fearSpores + (day * 50),     
            gold: hConf.loot.humanCurrency + (day * 10),    
            iron: (hConf.loot.magicIron || 0) + Math.floor(day * 0.5) 
        };

        const title = `⚔️ 警告：第 ${day} 天入侵`;
        const entryQuote = this.getRandomQuote('hero_entry');
        
        const desc = `
            一名 <strong>${personality.name}的${heroType}</strong> 踹开了大门！<br>
            <span style="color:${personality.color}">[${personality.desc}]</span><br>
            <span style="color:#ff5555">等级 ${level} | HP: ${heroStats.hp} / ATK: ${heroStats.atk}</span><br><br>
            他大喊道："<span style="color:#f1fa8c; font-style:italic;">${entryQuote}</span>"
            ${summaryText}
        `;

        const options = [
            {
                text: "👊 全军出击！",
                dontClose: true,
                action: () => {
                    const modalBody = document.getElementById('event-desc');
                    const modalFooter = document.getElementById('event-options');
                    
                    modalBody.innerHTML = '<div id="live-combat-log">正在初始化战场...</div>';
                    modalFooter.classList.add('hidden');

                    const onBattleFinished = (isWin) => {
                            const flavorText = isWin ? this.getRandomQuote('hero_lose') : this.getRandomQuote('hero_win');
                            const resultTitle = isWin ? "<span style='color:#50fa7b'>🎉 防卫成功！</span>" : "<span style='color:#ff5555'>💀 防卫失败...</span>";
                            
                            const resultSummary = `
                                <div style="margin-bottom:15px; padding:10px; background:#2a2a2a; border-left:4px solid ${isWin?'#50fa7b':'#ff5555'};">
                                    <h3 style="margin:0 0 5px 0;">${resultTitle}</h3>
                                    <div style="font-style:italic; color:#e0e0e0; margin-bottom:5px;">"${flavorText}"</div>
                                    <div style="margin-top:5px; font-weight:bold; font-size:0.9em">
                                        ${isWin 
                                            ? `获得: <span style="color:#ff79c6">${loot.spores}孢子</span>, <span style="color:#f1fa8c">${loot.gold}金币</span>, <span style="color:#8be9fd">${loot.iron}魔铁</span>` 
                                            : `损失: 约 30% 库存孢子`
                                        }
                                    </div>
                                </div>
                            `;
                            modalBody.insertAdjacentHTML('afterbegin', resultSummary);

                            if (!isWin) {
                                modalBody.insertAdjacentHTML('beforeend', `
                                    <div style="margin-top:10px; padding:10px; background:#222; border:1px dashed #666; border-radius:4px; font-size:0.85em; color:#aaa;">
                                        💡 <strong>魔王的小贴士：</strong><br>
                                        勇者每次只能攻击一个目标。如果你只有几个强力手下，很容易被点名秒杀。<br>
                                        试着招募几十个廉价的<span style="color:#50fa7b">史莱姆</span>充当"肉盾"，保护主力输出！
                                    </div>
                                `);
                            }

                            modalFooter.innerHTML = ''; 
                            
                            if (isWin) {
                                // 战斗胜利，添加资源
                                Game.State.addResource('fearSpores', loot.spores);
                                Game.State.addResource('humanCurrency', loot.gold);
                                if (loot.iron > 0) Game.State.addResource('magicIron', loot.iron);
                                
                                // 俘虏系统：80%概率可以俘虏冒险者
                                if (Math.random() < 0.8) {
                                    const captureBtn = document.createElement('button');
                                    captureBtn.className = 'btn-primary btn-action';
                                    captureBtn.innerText = "🎯 俘虏冒险者";
                                    captureBtn.onclick = () => {
                                        // 将冒险者添加到俘虏列表
                                        if (!Game.State.data.captives) {
                                            Game.State.data.captives = [];
                                        }
                                        
                                        const captive = {
                                            id: `hero_${Date.now()}`,
                                            name: `${heroType}`,
                                            level: level,
                                            personality: personality.key,
                                            personalityName: personality.name,
                                            capturedDay: day,
                                            status: 'captured'
                                        };
                                        
                                        Game.State.data.captives.push(captive);
                                        Game.State.save();
                                        
                                        alert(`成功俘虏了${personality.name}的${heroType}！`);
                                        document.getElementById('modal-event').classList.add('hidden');
                                        Game.UI.updateHeader();
                                    };
                                    modalFooter.appendChild(captureBtn);
                                }
                            }
                            
                            // 关闭按钮
                            const closeBtn = document.createElement('button');
                            closeBtn.className = 'btn-primary btn-action';
                            closeBtn.innerText = "打扫战场 (关闭)";
                            closeBtn.onclick = () => {
                                 document.getElementById('modal-event').classList.add('hidden');
                                 Game.UI.updateHeader();
                            };
                            modalFooter.appendChild(closeBtn);
                            modalFooter.classList.remove('hidden');
                        };

                    Game.Combat.startBattleAsync(heroStats, 'live-combat-log', onBattleFinished);
                }
            }
        ];

        document.getElementById('event-options').classList.remove('hidden');
        Game.UI.showEventModal(title, desc, options);
    },

    // ==========================================
    // 🌙 平静的一天
    // ==========================================
    triggerQuietDay: function(summaryText) {
        const quietDescs = [
            "地下城今天异常安静，只有远处岩浆流动的声音。",
            "哥布林们在角落里打牌，看起来今天没人来捣乱。",
            "你对着镜子练习了一整天的邪恶笑声，虽然并没有观众。",
            "今天的空气中弥漫着硫磺和发霉蘑菇的香气，真是个好天气。",
            "一只蝙蝠倒挂在你的王座上睡着了，看起来做了个美梦。"
        ];
        const desc = quietDescs[Math.floor(Math.random() * quietDescs.length)];

        Game.UI.showEventModal(
            "风平浪静", 
            `${desc}${summaryText}`, 
            [{ text: "结束休息", action: () => {} }]
        );
    },


    // ==========================================
    // 🎲 随机/剧情事件池 (逻辑保持不变，内容大幅扩充)
    // ==========================================
    triggerRandom: function(summaryText) {
        // 1. 获取分离的事件池
        const { storyPool, normalPool } = this.getSeparatedPools();
        
        let selectedEvent = null;

        // 2. 剧情优先机制 (70%概率优先触发进行中的连续剧)
        if (storyPool.length > 0 && Math.random() < 0.7) {
            console.log("【系统】触发剧情优先机制");
            selectedEvent = storyPool[Math.floor(Math.random() * storyPool.length)];
        } else {
            // 否则从普通池里抽
            selectedEvent = normalPool[Math.floor(Math.random() * normalPool.length)];
        }

        // 3. 容错
        if (!selectedEvent) {
            this.triggerQuietDay(summaryText);
            return;
        }

        const fullDesc = `${selectedEvent.desc}${summaryText}`;
        Game.UI.showEventModal(selectedEvent.title, fullDesc, selectedEvent.options);
    },

// ==========================================
    // 📚 获取分离的事件池 (完整扩充版)
    // ==========================================
    getSeparatedPools: function() {
        // 辅助函数：调整隐形数值
        const adjust = (h, m) => { 
            if (Game.State.adjustHiddenStats) Game.State.adjustHiddenStats(h, m); 
        };
        
        // 获取当前剧情进度 (容错处理)
        const chains = (Game.State.data && Game.State.data.storyChains) ? Game.State.data.storyChains : {};

        let storyPool = [];
        let normalPool = [];

        // ========================================
        // A. 🎬 连续剧池 (Story Pool)
        // ========================================
        
        // --- 剧集1：哥布林之恋 (Goblin Love) ---
        const sGoblin = chains.goblinLove || 0;
        if (sGoblin === 0) {
            storyPool.push({
                title: "哥布林之恋·第一幕",
                desc: "一只瘦弱的哥布林红着脸徘徊。<br>“魔王大人...如果您喜欢一只史莱姆，会怎么做？”",
                options: [
                    { 
                        text: "鼓励他去表白 (开启剧情)", 
                        action: () => { Game.State.advanceStory('goblinLove'); alert("哥布林兴奋地跑了！"); } 
                    },
                    { 
                        text: "叫他滚去干活 (关闭剧情)", 
                        action: () => { Game.State.data.storyChains.goblinLove = 99; Game.State.save(); alert("这段恋情还没开始就结束了。"); } 
                    }
                ]
            });
        } 
        else if (sGoblin === 1) {
            storyPool.push({
                title: "哥布林之恋·第二幕",
                desc: "哥布林正在对着石头练习壁咚。<br>“史莱姆酱，你的粘液...真是晶莹剔透啊...”",
                options: [
                    { 
                        text: "借他魅惑香水 (-100孢子)", 
                        action: () => { Game.State.addResource('fearSpores', -100); Game.State.advanceStory('goblinLove'); alert("哥布林感动哭了！"); }
                    },
                    { 
                        text: "踢他屁股一脚 (结束)", 
                        action: () => { Game.State.data.storyChains.goblinLove = 99; Game.State.save(); alert("哥布林吓得放弃了恋爱。"); }
                    }
                ]
            });
        }
        else if (sGoblin === 2) {
            storyPool.push({
                title: "哥布林之恋·高潮",
                desc: "大事件！哥布林拿着花，拦住了正要分裂的史莱姆妹妹。",
                options: [{ 
                    text: "必须围观", 
                    action: () => { Game.State.advanceStory('goblinLove'); alert("场面一度非常混乱又温馨。"); } 
                }]
            });
        }
        else if (sGoblin === 3) {
            storyPool.push({
                title: "哥布林之恋·大结局",
                desc: "城里出现了一种绿色的新品种小怪。<br>哥布林一脸幸福地送来了喜糖。<br><strong>获得：500孢子</strong>",
                options: [{ 
                    text: "祝福他们 (完结)", 
                    action: () => { Game.State.addResource('fearSpores', 500); Game.State.data.storyChains.goblinLove = 99; Game.State.save(); } 
                }]
            });
        }

        // --- 剧集2：骷髅的生发梦 (Skeleton Hair) ---
        const sSkeleton = chains.skeletonHair || 0;
        if (sSkeleton === 0) {
            storyPool.push({
                title: "骷髅的烦恼·一",
                desc: "骷髅队长在摸光秃秃的头盖骨。<br>“生前我是个摇滚歌手，这发量...影响我甩头啊。”",
                options: [{
                    text: "推荐使用生姜擦头",
                    action: () => { Game.State.advanceStory('skeletonHair'); alert("骷髅决定试一试。"); }
                }]
            });
        }
        else if (sSkeleton === 1) {
            storyPool.push({
                title: "骷髅的烦恼·二",
                desc: "骷髅队长的头上长出了一株...蘑菇。<br>他似乎把它当成了头发。",
                options: [
                    { text: "称赞他的新发型", action: () => { adjust(0, 10); Game.State.advanceStory('skeletonHair'); alert("骷髅非常得意。"); } },
                    { text: "那是蘑菇，采了煮汤", action: () => { Game.State.data.storyChains.skeletonHair = 99; Game.State.save(); alert("骷髅心碎了。"); } }
                ]
            });
        }
        else if (sSkeleton === 2) {
            storyPool.push({
                title: "骷髅的烦恼·终",
                desc: "蘑菇孢子感染了整个小队！现在你有一支杀马特军团。<br><strong>战力意外提升！</strong>",
                options: [{
                    text: "太潮了 (+200孢子)",
                    action: () => { Game.State.addResource('fearSpores', 200); Game.State.data.storyChains.skeletonHair = 99; Game.State.save(); }
                }]
            });
        }

        // --- 剧集3：可疑的厨师 (Suspicious Chef) ---
        const sChef = chains.susChef || 0;
        if (sChef === 0) {
            storyPool.push({
                title: "可疑的应聘者",
                desc: "一个人类厨师来应聘，说仰慕魔族文化。<br>但他切菜的姿势像是在练剑。",
                options: [
                    { 
                        text: "留下他做饭 (开启剧情)", 
                        action: () => { Game.State.advanceStory('susChef'); alert("食堂的饭菜变得...很有嚼劲。"); } 
                    },
                    { 
                        text: "直接扔进地牢 (+孢子, 结束)", 
                        action: () => { Game.State.addResource('fearSpores', 100); Game.State.data.storyChains.susChef = 99; Game.State.save(); alert("他在地牢里招供了，确实是间谍。"); } 
                    }
                ]
            });
        }
        else if (sChef === 1) {
            storyPool.push({
                title: "食堂危机",
                desc: "最近魔物们总是拉肚子。那个厨师解释说这是“人类的高级发酵料理”。<br>要在饭菜里下毒吗？",
                options: [
                    { 
                        text: "暗中观察 (继续)", 
                        action: () => { Game.State.advanceStory('susChef'); alert("你发现他深夜偷偷往井里倒东西！"); } 
                    },
                    { 
                        text: "开除他 (结束)", 
                        action: () => { Game.State.data.storyChains.susChef = 99; Game.State.save(); alert("还是吃生的比较安全。"); } 
                    }
                ]
            });
        }
        else if (sChef === 2) {
            storyPool.push({
                title: "厨师的真面目",
                desc: "你抓住了他！他不是下毒，而是在往井里倒生发水（为了治秃头）。<br>原来他只是个单纯的笨蛋厨师。",
                options: [
                    { 
                        text: "卖给黑市 (+300金币)", 
                        action: () => { Game.State.addResource('humanCurrency', 300); Game.State.data.storyChains.susChef = 99; Game.State.save(); alert("笨蛋在黑市很抢手。"); } 
                    },
                    { 
                        text: "留着用吧 (+忠诚)", 
                        action: () => { adjust(0, 10); Game.State.data.storyChains.susChef = 99; Game.State.save(); alert("大家虽然拉肚子，但很感动。"); } 
                    }
                ]
            });
        }

        // --- 剧集4：龙蛋的抉择 (Dragon Egg) ---
        const sEgg = chains.dragonEgg || 0;
        if (sEgg === 0) {
            storyPool.push({
                title: "矿洞的异动",
                desc: "矿工们挖到了一颗散发着高热的巨蛋。<br>看起来很好吃，或者很有用？",
                options: [
                    { 
                        text: "尝试孵化它 (-100孢子保温)", 
                        action: () => { Game.State.addResource('fearSpores', -100); Game.State.advanceStory('dragonEgg'); alert("蛋壳开始震动了！"); } 
                    },
                    { 
                        text: "做成巨型煎蛋 (+200孢子)", 
                        action: () => { Game.State.addResource('fearSpores', 200); Game.State.data.storyChains.dragonEgg = 99; Game.State.save(); alert("真香！全军饱餐一顿。"); } 
                    }
                ]
            });
        }
        else if (sEgg === 1) {
            storyPool.push({
                title: "破壳之日",
                desc: "蛋裂开了！里面钻出来的不是巨龙，而是一只喷火的...<strong>小蜥蜴</strong>？<br>它看起来很饿。",
                options: [
                    { 
                        text: "喂它魔铁 (-50魔铁)", 
                        action: () => { Game.State.addResource('magicIron', -50); Game.State.advanceStory('dragonEgg'); alert("它吃完后身体变成了金属色！"); } 
                    },
                    { 
                        text: "扔出去 (结束)", 
                        action: () => { Game.State.data.storyChains.dragonEgg = 99; Game.State.save(); alert("蜥蜴哭着跑了。"); } 
                    }
                ]
            });
        }
        else if (sEgg === 2) {
            storyPool.push({
                title: "亚龙种的报恩",
                desc: "那只蜥蜴其实是稀有的金噬兽！长大后的它开始在矿洞疯狂产出。<br><strong>获得大量资源回报！</strong>",
                options: [
                    { 
                        text: "收下供奉 (+300魔铁)", 
                        action: () => { Game.State.addResource('magicIron', 300); Game.State.data.storyChains.dragonEgg = 99; Game.State.save(); } 
                    }
                ]
            });
        }

        // ========================================
        // B. 🌍 普通事件池 (Normal Pool - 沉浸式反馈版)
        // ========================================
        normalPool = [
            // --- ⚖️ 深度道德抉择 (高权重) ---
            {
                title: "灾荒的难民",
                desc: "邻国爆发了饥荒，一群衣衫褴褛的人类难民聚集在地下城门口乞讨。<br>魔物们看着他们流下了口水。",
                options: [
                    {
                        text: "开仓放粮 (-200孢子, 人类声望↑↑, 忠诚↓)",
                        action: () => {
                            if(Game.State.hasResource('fearSpores', 200)) {
                                Game.State.addResource('fearSpores', -200);
                                adjust(25, -10);
                                alert("【结果】\n难民们跪在雪地里，狼吞虎咽地吃着发霉的面包。\n“魔王陛下比那个昏庸的国王仁慈一万倍！”\n身后的哥布林把空碗摔在地上，抱怨晚饭没吃饱。");
                            } else alert("粮食库存不足，无法施舍...");
                        }
                    },
                    {
                        text: "驱逐他们 (人类声望↓↓, 忠诚↑)",
                        action: () => {
                            adjust(-20, 10);
                            alert("【结果】\n骷髅守卫拔出了生锈的刀，难民们哭喊着逃入了暴风雪中。\n第二天，门口多了几座冰雕。魔物们对你的冷酷统治感到安心。");
                        }
                    }
                ]
            },
            {
                title: "阵亡勇者的遗物",
                desc: "哥布林巡逻队捡到了上个勇者掉落的怀表，里面夹着他女儿的照片和一封未寄出的家书。",
                options: [
                    {
                        text: "派人送还给家属 (人类声望↑, 忠诚↓)",
                        action: () => {
                            adjust(15, -5);
                            alert("【结果】\n人类信使颤抖着接过了怀表。\n几天后，人类报纸头条刊登了《魔王的骑士精神》，你的'讲究'让部分魔物觉得不够邪恶。");
                        }
                    },
                    {
                        text: "挂在城头示众 (人类声望↓, 忠诚↑)",
                        action: () => {
                            adjust(-15, 10);
                            alert("【结果】\n怀表被挂在城门口的枯树上，随风摇晃。\n每一个路过的人类都感到了深深的绝望。士气低落，恐惧蔓延。");
                        }
                    }
                ]
            },
            {
                title: "内部霸凌事件",
                desc: "一只强壮的食人魔抢走了弱小哥布林的食物。这在魔界是常态，但这只哥布林竟然大着胆子向你哭诉。",
                options: [
                    {
                        text: "制定法律，严惩食人魔 (人类声望↑, 忠诚↓)",
                        action: () => {
                            adjust(10, -20);
                            alert("【结果】\n你建立了《地下城治安管理条例》。\n食人魔被关了禁闭，人类听说这里'法度严明'。但高阶魔物私下议论你变得像软弱的人类一样。");
                        }
                    },
                    {
                        text: "弱肉强食是真理 (人类声望↓, 忠诚↑)",
                        action: () => {
                            adjust(-10, 15);
                            alert("【结果】\n你冷漠地看着。食人魔当着你的面把哥布林也吃掉了。\n全场鸦雀无声，魔物们再次确认了这里是强者的乐园。");
                        }
                    }
                ]
            },
            {
                title: "禁忌的献祭",
                desc: "一个疯狂的人类黑魔法师主动投靠，表示只要献祭100个平民，就能为你召唤强大的力量。",
                options: [
                    {
                        text: "批准献祭 (+魔铁, 恶名昭彰)",
                        action: () => {
                            Game.State.addResource('magicIron', 100);
                            adjust(-50, 20);
                            alert("【结果】\n惨叫声持续了一整晚，鲜血染红了祭坛。\n你获得了纯粹的黑暗魔力，但你也感觉自己的人性彻底消失了。");
                        }
                    },
                    {
                        text: "处死黑魔法师 (人类声望↑↑)",
                        action: () => {
                            adjust(30, 0);
                            alert("【结果】\n你把他的头颅扔出了城外：\n“我是魔王，不是变态。”\n人类联军对你肃然起敬，甚至暂停了一天的攻势。");
                        }
                    }
                ]
            },
            
            // --- 😂 趣味/经营日常 (丰富反馈) ---
            {
                title: "史莱姆合唱团",
                desc: "史莱姆们通过震动身体发出了美妙的和声，这种声音似乎能缓解精神压力。",
                options: [
                    {
                        text: "举办售票音乐会 (+金币)",
                        action: () => {
                            Game.State.addResource('humanCurrency', 120);
                            alert("【结果】\n门票被一抢而空！\n就连那些自诩正义的冒险者，也偷偷戴着面具来听这治愈的歌声。");
                        }
                    },
                    {
                        text: "太吵了，全体禁言 (忠诚↓)",
                        action: () => {
                            adjust(0, -5);
                            alert("【结果】\n你吼了一声，地牢瞬间安静了。\n史莱姆们委屈地变成了深蓝色，缩在角落里瑟瑟发抖。");
                        }
                    }
                ]
            },
            {
                title: "帝国税务官",
                desc: "一个不知死活的税务官拿着账本来收'地下城房产税'。他说这是为了'区域和平发展'。",
                options: [
                    {
                        text: "交税？！(-200金, 人类声望↑)",
                        action: () => {
                            if(Game.State.hasResource('humanCurrency', 200)){
                                Game.State.addResource('humanCurrency', -200);
                                adjust(10, -10);
                                alert("【结果】\n税务官满意地盖了个章：“下个月记得准时申报。”\n骷髅将军气得骨头架子都散了，觉得这是魔生奇耻大辱。");
                            } else alert("你翻遍了口袋，只有两个硬币。税务官鄙视地看了你一眼。");
                        }
                    },
                    {
                        text: "把他变成肥料 (+孢子)",
                        action: () => {
                            Game.State.addResource('fearSpores', 150);
                            adjust(-10, 10);
                            alert("【结果】\n你把他埋进了扭曲林地。\n第二天的蘑菇长得格外肥美，这就是税收的最终归宿。");
                        }
                    }
                ]
            },
            {
                title: "魅魔的副业",
                desc: "你发现魅魔在工作时间偷偷用水晶球搞'魔王城探秘'直播，粉丝打赏很多。",
                options: [
                    {
                        text: "没收非法所得 (+300金)",
                        action: () => {
                            Game.State.addResource('humanCurrency', 300);
                            adjust(0, -5);
                            alert("【结果】\n魅魔嘟着嘴把金币交了出来：“暴君！资本家！”\n但国库充盈了，这才是最重要的。");
                        }
                    },
                    {
                        text: "我要当榜一大哥 (-100金, 忠诚↑)",
                        action: () => {
                            if(Game.State.hasResource('humanCurrency', 100)) {
                                Game.State.addResource('humanCurrency', -100);
                                adjust(0, 15);
                                alert("【结果】\n魅魔在直播间尖叫：“感谢魔王大人的大火箭！老板大气！”\n其他魔物假装没看见这尴尬的一幕。");
                            } else alert("你想刷礼物，但这月工资还没发...");
                        }
                    }
                ]
            },
            
            // --- 🧊 原有普通事件 (反馈升级) ---
            {
                title: "迷路的贵族",
                desc: "一个人类贵族在迷宫里转圈，身上挂满了珠宝。",
                options: [
                    {
                        text: "勒索赎金 (+金币)",
                        action: () => {
                            Game.State.addResource('humanCurrency', 150);
                            adjust(-5, 5);
                            alert("【结果】\n他一边写支票一边流鼻涕。\n“这是我爸给我的零花钱，都给你，别吃我！”");
                        }
                    },
                    {
                        text: "扒光装备 (+孢子)",
                        action: () => {
                            Game.State.addResource('fearSpores', 120);
                            adjust(-10, 10);
                            alert("【结果】\n贵族尖叫着裸奔出了地下城。\n现在哥布林们穿着丝绸内裤在到处显摆。");
                        }
                    }
                ]
            },
            {
                title: "受伤的幼龙",
                desc: "一只濒死的幼龙倒在门口，鳞片下渗着血。",
                options: [
                    {
                        text: "耗费魔力救治 (-100孢子, 忠诚↑)",
                        action: () => {
                            Game.State.addResource('fearSpores', -100);
                            adjust(0, 20);
                            alert("【结果】\n幼龙蹭了蹭你的手掌，虽然它现在很弱小，但眼神中充满了依恋。\n魔物们看到了你温柔的一面。");
                        }
                    },
                    {
                        text: "做成烤肉 (+300孢子, 忠诚↓)",
                        action: () => {
                            Game.State.addResource('fearSpores', 300);
                            adjust(-5, -20);
                            alert("【结果】\n龙肉大餐很补，但我看你吃的时候，手下的魔物们都退后了好几步。\n它们在害怕下一个被吃的是谁。");
                        }
                    }
                ]
            },
            {
                title: "人类商队",
                desc: "一支大胆的商队请求通过地下城领地，希望能抄近道。",
                options: [
                    {
                        text: "收税放行 (+金币)",
                        action: () => {
                            Game.State.addResource('humanCurrency', 50);
                            adjust(10, 0);
                            alert("【结果】\n商队平安通过了。\n“这魔王比那帮强盗讲道理多了。”商人们在人类世界这样传播你的名声。");
                        }
                    },
                    {
                        text: "全部劫掠 (+物资)",
                        action: () => {
                            Game.State.addResource('humanCurrency', 200);
                            Game.State.addResource('magicIron', 20);
                            adjust(-20, 10);
                            alert("【结果】\n只有燃烧的马车残骸留了下来。\n人类世界对你的恐惧加深了，但仓库堆满了战利品。");
                        }
                    }
                ]
            },
            {
                title: "可疑的黑市商人",
                desc: "一个戴着兜帽的骷髅商人向你兜售奇怪的魔法粉末。",
                options: [
                    {
                        text: "购买赌一把 (-200孢子)",
                        action: () => {
                            if(Game.State.hasResource('fearSpores', 200)) {
                                Game.State.addResource('fearSpores', -200);
                                if (Math.random() > 0.5) {
                                    Game.State.addResource('magicIron', 40);
                                    alert("【大赚！】\n你打开袋子，发现里面竟然混杂着高纯度魔铁！\n那骷髅肯定是不识货。");
                                } else {
                                    alert("【被骗了！】\n袋子里装的是...骨灰？\n那骷髅早就跑没影了。");
                                }
                            } else alert("没钱别来沾边！");
                        }
                    },
                    { text: "让他滚", action: () => alert("【结果】\n你把他踢了出去，虽然没赚到钱，但也没亏。") }
                ]
            },
            {
                title: "深渊Wifi信号",
                desc: "传送阵接收到一段来自异世界的奇怪信号...",
                options: [
                    { 
                        text: "尝试解析", 
                        action: () => alert("【解析结果】\n信号内容是：\n“我是秦始皇，V我50，助我复辟魔界，封你做大将军。”\n...看来是诈骗短信。") 
                    }
                ]
            }
        ];

        return { storyPool, normalPool };
    },

    // ==========================================
    // 💬 语录库
    // ==========================================
    getRandomQuote: function(type) {
        const quotes = {
            hero_entry: [
                "为了爱与正义！顺便为了你的财宝！",
                "这个副本怎么连个自动寻路都没有？差评！",
                "魔王！你妈妈喊你回家吃饭了！受死吧！",
                "听说这里掉落SSR装备？我是来进货的！",
                "各位老铁，今天我们单刷魔王城，双击666！",
                "不好意思，请问洗手间在哪里？...算了，直接开打吧！"
            ],
            hero_win: [
                "哈！这种程度也叫魔王？回家养猪去吧！",
                "感谢老板送的经验包！",
                "这就结束了？我大招还没好呢。",
                "把值钱的东西都交出来，尤其是那个金马桶！",
                "截图发朋友圈了，今晚加餐！"
            ],
            hero_lose: [
                "可恶，460ms延迟！这不算！",
                "三十年河东三十年河西，莫欺少年穷！",
                "别打脸！我这就滚！",
                "辅助呢？辅助在干什么？奶我啊！",
                "其实我只是个路过的，你信吗？"
            ]
        };
        const list = quotes[type] || ["..."];
        return list[Math.floor(Math.random() * list.length)];
    }
};