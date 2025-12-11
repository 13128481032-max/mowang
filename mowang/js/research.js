window.Game = window.Game || {};
Game.Research = {
    // ==========================================    
    // 🔬 获取可研究的项目列表
    // ==========================================    
    getAvailableProjects: function() {
        const allProjects = { ...Game.Config.research.monsterProjects, ...Game.Config.research.locationProjects };
        const unlocked = Game.State.data.research.unlockedProjects;
        const currentDay = Game.State.data.day;
        
        // 过滤条件：
        // 1. 未解锁
        // 2. 达到所需天数
        // 3. 研究所已建造
        const researchLabLevel = Game.State.data.buildings.researchLab?.level || 0;
        
        return Object.entries(allProjects).filter(([key, project]) => {
            return !unlocked.includes(key) && 
                   currentDay >= project.requiredDay && 
                   researchLabLevel > 0;
        });
    },
    
    // ==========================================
    // 🎯 开始研究项目
    // ==========================================
    startResearch: function(projectKey) {
        const allProjects = { ...Game.Config.research.monsterProjects, ...Game.Config.research.locationProjects };
        const project = allProjects[projectKey];
        
        if (!project) {
            console.error("研究项目不存在:", projectKey);
            return false;
        }
        
        // 检查资源是否足够
        const costFear = project.baseCost.fearSpores || 0;
        const costIron = project.baseCost.magicIron || 0;
        
        if (!Game.State.hasResource('fearSpores', costFear) || !Game.State.hasResource('magicIron', costIron)) {
            alert("资源不足，无法进行研究！");
            return false;
        }
        
        // 扣除资源
        Game.State.addResource('fearSpores', -costFear);
        Game.State.addResource('magicIron', -costIron);
        
        // 解锁项目
        Game.State.data.research.unlockedProjects.push(projectKey);
        Game.State.save();
        
        // 根据研究类型处理解锁逻辑
        this.handleUnlock(project);
        
        // 显示研究成功信息
        this.showResearchSuccess(project);
        
        return true;
    },
    
    // ==========================================
    // 🎉 处理解锁逻辑
    // ==========================================
    handleUnlock: function(project) {
        switch (project.type) {
            case 'monster':
                // 解锁新的魔物类型，无需额外操作，招募系统会自动识别
                console.log("已解锁新魔物:", project.unlocks);
                break;
                
            case 'building':
                // 解锁新建筑，无需额外操作，建筑系统会自动识别
                console.log("已解锁新建筑:", project.unlocks);
                break;
                
            case 'trap':
            case 'mechanism':
            case 'tourist':
                // 解锁其他类型，记录到状态中
                console.log("已解锁新功能:", project.unlocks);
                break;
        }
    },
    
    // ==========================================
    // 📢 显示研究成功信息
    // ==========================================
    showResearchSuccess: function(project) {
        Game.UI.showEventModal(
            `🔬 研究完成！`,
            `成功解锁了 <strong>${project.name}</strong>！<br>${project.desc}`,
            [{ text: "太棒了", action: () => {} }]
        );
    },
    
    // ==========================================
    // 👁️ 检查项目是否已解锁
    // ==========================================
    isUnlocked: function(projectKey) {
        return Game.State.data.research.unlockedProjects.includes(projectKey);
    },
    
    // ==========================================
    // 📋 根据类型获取已解锁的项目
    // ==========================================
    getUnlockedByType: function(type) {
        const allProjects = { ...Game.Config.research.monsterProjects, ...Game.Config.research.locationProjects };
        const unlocked = Game.State.data.research.unlockedProjects;
        
        return unlocked.filter(key => allProjects[key].type === type);
    },
    
    // ==========================================
    // 🎨 渲染研究界面
    // ==========================================
    renderResearchView: function() {
        const contentEl = document.getElementById('research-content');
        if (!contentEl) return;
        
        // 获取可研究项目
        const availableProjects = this.getAvailableProjects();
        
        // 研究所建造状态检查
        const researchLabLevel = Game.State.data.buildings.researchLab?.level || 0;
        
        if (researchLabLevel === 0) {
            contentEl.innerHTML = `
                <div style="text-align:center; padding:40px; color:#6272a4; border: 2px dashed #444; border-radius:16px;">
                    <p>🏗️ 你还没有建造研究所！</p>
                    <p>建造研究所后才能进行研究。</p>
                </div>
            `;
            return;
        }
        
        if (availableProjects.length === 0) {
            contentEl.innerHTML = `
                <div style="text-align:center; padding:40px; color:#6272a4; border: 2px dashed #444; border-radius:16px;">
                    <p>🔬 当前没有可研究的项目</p>
                    <p>继续发展，等待更多研究选项解锁...</p>
                </div>
            `;
            return;
        }
        
        // 按类别分组
        const groupedProjects = {};
        availableProjects.forEach(([key, project]) => {
            if (!groupedProjects[project.category]) {
                groupedProjects[project.category] = [];
            }
            groupedProjects[project.category].push({ key, project });
        });
        
        let html = '';
        
        // 渲染每个类别
        Object.entries(groupedProjects).forEach(([category, projects]) => {
            html += `
                <div style="margin-bottom:20px;">
                    <h3 style="color:#bd93f9; margin-bottom:10px;">${category}</h3>
                    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:15px;">
            `;
            
            // 渲染类别下的每个项目
            projects.forEach(({ key, project }) => {
                const costFear = project.baseCost.fearSpores || 0;
                const costIron = project.baseCost.magicIron || 0;
                
                html += `
                    <div class="card" style="border-color:#50fa7b;">
                        <h4 style="color:#50fa7b; margin-bottom:5px;">${project.name}</h4>
                        <p style="font-size:0.9em; color:#b0b0b0; margin-bottom:10px;">${project.desc}</p>
                        <p style="font-size:0.8em; opacity:0.8; margin-bottom:15px;">
                            需要天数: ${project.requiredDay}天<br>
                            消耗资源: ${costFear} 孢子, ${costIron} 魔铁
                        </p>
                        <button class="btn-primary" onclick="Game.Research.startResearch('${key}')">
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
        
        contentEl.innerHTML = html;
    },
    
    // ==========================================
    // 📋 渲染已解锁的研究成果
    // ==========================================
    renderUnlockedProjects: function() {
        const contentEl = document.getElementById('research-content');
        if (!contentEl) return;
        
        const allProjects = { ...Game.Config.research.monsterProjects, ...Game.Config.research.locationProjects };
        const unlocked = Game.State.data.research.unlockedProjects;
        
        if (unlocked.length === 0) {
            contentEl.innerHTML = `
                <div style="text-align:center; padding:40px; color:#6272a4; border: 2px dashed #444; border-radius:16px;">
                    <p>📋 你还没有解锁任何研究项目</p>
                    <p>开始研究，解锁更多强大的魔物和功能！</p>
                </div>
            `;
            return;
        }
        
        // 按类别分组
        const groupedProjects = {};
        unlocked.forEach(key => {
            const project = allProjects[key];
            if (!groupedProjects[project.category]) {
                groupedProjects[project.category] = [];
            }
            groupedProjects[project.category].push({ key, project });
        });
        
        let html = '';
        
        // 渲染每个类别
        Object.entries(groupedProjects).forEach(([category, projects]) => {
            html += `
                <div style="margin-bottom:20px;">
                    <h3 style="color:#ffb86c; margin-bottom:10px;">${category}</h3>
                    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:15px;">
            `;
            
            // 渲染类别下的每个项目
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
        
        contentEl.innerHTML = html;
    }
};
