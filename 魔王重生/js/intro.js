window.Game = window.Game || {};
Game.Intro = {
    // 剧情文本配置
    lines: [
        "又是通宵加班的一天... <br>心脏好痛，视线开始模糊...",
        "......",
        "再次睁开眼时，你发现自己并未躺在ICU里，<br>而是坐在一张冰冷破败的 <span class='highlight-keyword'>王座</span> 上。",
        "脑海中涌入了一段不属于你的记忆：<br>你是第99代魔王，继承了一座... <span style='color:#ff5555'>濒临破产</span> 的地下城。",
        "“魔王大人，您终于醒了！<br>勇者还有5分钟到达战场，但家里只剩您一个人了！”",
        "既然重活一世，怎能再做社畜？<br>这一次，我要让整个人类世界为我颤抖！"
    ],

    start: function(onComplete) {
        const layer = document.getElementById('intro-layer');
        const textBox = document.getElementById('intro-text');
        const btn = document.getElementById('intro-btn');
        
        layer.classList.remove('hidden');
        btn.classList.add('hidden');
        
        // 使用 async/await 控制播放节奏
        this.playSequence(textBox, btn, onComplete);
    },

    playSequence: async function(element, btn, onComplete) {
        // 遍历播放每一句台词
        for (let i = 0; i < this.lines.length; i++) {
            // 1. 淡入文字
            element.innerHTML = this.lines[i];
            element.classList.remove('fade-in-text');
            void element.offsetWidth; // 触发重绘，重置动画
            element.classList.add('fade-in-text');

            // 2. 等待阅读时间 (字数越多停顿越久，基础2秒)
            const waitTime =  (this.lines[i].length * 50);
            await this.sleep(waitTime);
            
            // 3. 淡出效果 (最后一句不淡出)
            if (i < this.lines.length - 1) {
                element.style.opacity = 0;
                element.style.transition = "opacity 0.5s";
                await this.sleep(500);
                element.style.opacity = 1; // 恢复
                element.style.transition = "none";
            }
        }

        // 播放完毕，显示按钮
        btn.classList.remove('hidden');
        
        // 绑定开始按钮事件
        btn.onclick = () => {
            // 动画淡出遮罩层
            const layer = document.getElementById('intro-layer');
            layer.style.transition = "opacity 1s";
            layer.style.opacity = 0;
            
            setTimeout(() => {
                layer.classList.add('hidden');
                layer.style.opacity = 1; // 还原状态以防下次使用
                if(onComplete) onComplete();
            }, 1000);
        };
    },

    // 辅助延时函数
    sleep: function(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
};