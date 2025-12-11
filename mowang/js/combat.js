window.Game = window.Game || {};
Game.Combat = {
    // 战斗状态存储
    state: {
        hero: null,
        army: [],
        round: 0,
        logContainer: null,
        onComplete: null, 
        isProcessing: false
    },

    // ==========================================
    // 🚀 异步战斗启动器 (对应 events.js 的调用)
    // ==========================================
    startBattleAsync: function(heroStats, containerId, onCompleteCallback) {
        if (this.state.isProcessing) return; 
        this.state.isProcessing = true;

        const monstersData = Game.State.data.monsters || [];
        this.state.logContainer = document.getElementById(containerId);
        this.state.onComplete = onCompleteCallback;
        this.state.round = 0;

        // 1. 初始化容器
        if (this.state.logContainer) {
            this.state.logContainer.innerHTML = '<div style="text-align:center; color:#666; padding:10px;">--- 战斗数据加载中 ---</div>';
            this.state.logContainer.scrollTop = 0;
        }

        // 2. 初始化单位
        this.state.hero = { 
            name: "人类勇者", 
            hp: heroStats.hp, 
            maxHp: heroStats.hp, 
            atk: heroStats.atk,
            personality: heroStats.personality, // 保存勇者人格
            type: heroStats.type // 保存勇者类型
        };

        this.state.army = monstersData.map(m => {
            const stats = Game.Monsters.calculateStats(m);
            const rConfig = Game.Config.rarity[m.rarityKey];
            return {
                displayName: `<span style="color:${rConfig.color}">[${rConfig.name[0]}]${m.name}</span>`,
                hp: stats.maxHp,
                maxHp: stats.maxHp,
                atk: stats.atk,
                critRate: stats.critRate,
                critDmg: stats.critDmg,
                isDead: false
            };
        });

        // 3. 检查是否有兵力
        if (this.state.army.length === 0) {
            this.addLog("你的地下城空无一人... 勇者长驱直入。");
            this.endBattle(false);
            return;
        }

        // 4. 延迟启动第一回合
        setTimeout(() => {
            if (this.state.logContainer) this.state.logContainer.innerHTML = ''; // 清空加载提示
            this.nextRound();
        }, 600);
    },

    // ==========================================
    // 🔄 回合逻辑
    // ==========================================
    nextRound: function() {
        if (this.checkBattleEnd()) return;

        this.state.round++;
        
        // 插入回合标题
        const roundHeader = document.createElement('div');
        roundHeader.className = 'round-header';
        roundHeader.innerText = `--- 第 ${this.state.round} 回合 ---`;
        roundHeader.style.cssText = "color:#8be9fd; text-align:center; margin:15px 0 5px; border-top:1px dashed #444; padding-top:5px; font-size:0.9em;";
        this.state.logContainer.appendChild(roundHeader);
        this.scrollToBottom();

        // 准备行动队列
        let actionQueue = [...this.state.army.filter(m => !m.isDead)];
        actionQueue.push('hero_turn'); 

        // 开始执行队列
        this.processActionQueue(actionQueue);
    },

    processActionQueue: function(queue) {
        if (queue.length === 0 || this.checkBattleEnd(true)) {
            setTimeout(() => this.nextRound(), 800);
            return;
        }

        const currentActor = queue.shift();

        if (currentActor === 'hero_turn') {
            this.heroAttack();
        } else {
            this.monsterAttack(currentActor);
        }
        
        this.scrollToBottom();
        setTimeout(() => this.processActionQueue(queue), 600); // 每一行战报的间隔速度
    },

    // ==========================================
    // ⚔️ 攻击动作
    // ==========================================
    monsterAttack: function(monster) {
        if (monster.isDead || this.state.hero.hp <= 0) return;

        let damage = monster.atk;
        let isCrit = Math.random() < monster.critRate;
        let dmgHtml = "";

        if (isCrit) {
            damage = Math.floor(damage * monster.critDmg);
            dmgHtml = `<span class="fx-crit">暴击! ${damage}</span>`;
        } else {
            dmgHtml = `<span class="fx-hit">${damage}</span>`;
        }

        this.state.hero.hp -= damage;
        this.addLog(`${monster.displayName} 攻击勇者，造成 ${dmgHtml} 伤害。`);
    },

    heroAttack: function() {
        if (this.state.hero.hp <= 0) return;

        const living = this.state.army.filter(m => !m.isDead);
        if (living.length === 0) return;

        const personality = this.state.hero.personality;
        let damage = this.state.hero.atk;
        let targets = [];

        // 根据人格选择目标和攻击方式
        switch (personality) {
            case 'greedy':
                // 贪婪者：为了宝箱更拼命，增加伤害
                damage = Math.floor(damage * 1.2);
                targets = [living[Math.floor(Math.random() * living.length)]];
                this.addLog(`<span style="color:#ffb86c">贪婪的勇者</span>为了宝箱更加拼命！`);
                break;
            
            case 'brave':
                // 勇敢者：勇往直前，攻击最强的魔物
                targets = [living.reduce((a, b) => a.atk > b.atk ? a : b)];
                this.addLog(`<span style="color:#50fa7b">勇敢的勇者</span>选择了最强的对手！`);
                break;
            
            case 'cowardly':
                // 懦弱者：选择最弱的目标，有几率逃跑
                if (Math.random() < 0.3) {
                    // 30%几率逃跑
                    this.addLog(`<span style="color:#bd93f9">懦弱的勇者</span>害怕了，想要逃跑！`);
                    return;
                }
                targets = [living.reduce((a, b) => a.atk < b.atk ? a : b)];
                break;
            
            case 'curious':
                // 好奇者：触发额外效果，可能攻击多个目标
                if (Math.random() < 0.5) {
                    // 50%几率攻击两个目标
                    const firstTarget = living[Math.floor(Math.random() * living.length)];
                    let secondTarget;
                    do {
                        secondTarget = living[Math.floor(Math.random() * living.length)];
                    } while (secondTarget === firstTarget && living.length > 1);
                    targets = [firstTarget, secondTarget];
                    this.addLog(`<span style="color:#f1fa8c">好奇的勇者</span>触发了额外效果，攻击多个目标！`);
                } else {
                    targets = [living[Math.floor(Math.random() * living.length)]];
                }
                break;
            
            default:
                targets = [living[Math.floor(Math.random() * living.length)]];
        }

        // 执行攻击
        targets.forEach(target => {
            const dmgHtml = `<span class="fx-hit" style="color:#bd93f9">${damage}</span>`;
            
            target.hp -= damage;
            this.addLog(`<span style="color:#bd93f9">勇者反击</span>，击中 ${target.displayName} 造成 ${dmgHtml}。`);

            if (target.hp <= 0) {
                target.isDead = true;
                target.hp = 0;
                setTimeout(() => {
                     this.addLog(`<span class="fx-death" style="color:#666; text-decoration:line-through;">${target.displayName} 倒下了...</span>`);
                     this.scrollToBottom();
                }, 200);
            }
        });
    },

    // ==========================================
    // 🏁 结算与工具
    // ==========================================
    checkBattleEnd: function(silentCheck = false) {
        const heroDead = this.state.hero.hp <= 0;
        const armyDead = this.state.army.every(m => m.isDead);
        const isTimeout = this.state.round >= 20;

        if (heroDead) {
            if(!silentCheck) this.endBattle(true);
            return true;
        }
        if (armyDead) {
            if(!silentCheck) this.endBattle(false);
            return true;
        }
        if (isTimeout) {
             if(!silentCheck) {
                 this.addLog("--- 战斗超时，勇者撤退了 ---");
                 this.endBattle(true);
             }
             return true;
        }
        return false;
    },

    endBattle: function(isWin) {
        this.state.isProcessing = false;
        this.addLog("<br><div style='text-align:center'>--- 战斗结束 ---</div>");
        this.scrollToBottom();

        if (this.state.onComplete) {
            setTimeout(() => {
                this.state.onComplete(isWin);
            }, 500);
        }
    },

    addLog: function(htmlContent) {
        if (!this.state.logContainer) return;
        const entry = document.createElement('div');
        entry.className = 'log-entry'; // 确保CSS中有这个类来实现动画
        entry.innerHTML = htmlContent;
        this.state.logContainer.appendChild(entry);
    },

    scrollToBottom: function() {
        if (this.state.logContainer) {
            this.state.logContainer.scrollTop = this.state.logContainer.scrollHeight;
        }
    }
};