window.Game = window.Game || {};
Game.Market = {
    // ===============================
    // 📈 每日价格波动 (在 main.js endDay 中调用)
    // ===============================
    fluctuatePrices: function() {
        const conf = Game.Config.market;
        const prices = Game.State.data.marketPrices;
        const trends = Game.State.data.marketTrends;

        for (let key in conf.items) {
            const itemConf = conf.items[key];
            const oldPrice = prices[key];

            // 1. 计算波动因子
            // 基础波动范围 + 商品自身的波动性
            // Math.random() - 0.5 生成 -0.5 到 0.5 的随机数
            // 乘以 volatility (例如 0.3) -> -0.15 到 0.15
            // 加上 1.0 -> 0.85 到 1.15 倍率
            const volatility = itemConf.volatility;
            const factor = 1 + ((Math.random() - 0.5) * 2 * volatility);

            // 2. 计算新价格 (取整)
            let newPrice = Math.floor(oldPrice * factor);

            // 3. 价格回归机制 (防止价格无限上涨或跌到0)
            // 如果价格偏离基准价太远，强行拉回一点
            if (newPrice > itemConf.basePrice * 3) newPrice = Math.floor(newPrice * 0.9);
            if (newPrice < itemConf.basePrice * 0.2) newPrice = Math.floor(itemConf.basePrice * 0.2);
            if (newPrice < 1) newPrice = 1;

            // 4. 记录趋势
            if (newPrice > oldPrice) trends[key] = 'up';
            else if (newPrice < oldPrice) trends[key] = 'down';
            else trends[key] = 'flat';

            // 5. 更新状态
            prices[key] = newPrice;
        }
        
        console.log("📊 市场价格已更新", prices);
    },

    // ===============================
    // 💰 交易操作 (买/卖)
    // ===============================
    trade: function(itemKey, isBuying) {
        const price = Game.State.data.marketPrices[itemKey];
        const itemConf = Game.Config.market.items[itemKey];
        
        // 1. 获取玩家持有量
        let playerHas = 0;
        if (itemConf.isResource) {
            playerHas = Game.State.data.resources[itemKey] || 0;
        } else {
            // 普通库存物品
            if (!Game.State.data.inventory) Game.State.data.inventory = {};
            playerHas = Game.State.data.inventory[itemKey] || 0;
        }

        // 2. 买入逻辑 (一次买1个，或者你可以做成“买最大值”)
        if (isBuying) {
            if (Game.State.hasResource('humanCurrency', price)) {
                // 扣钱
                Game.State.addResource('humanCurrency', -price);
                // 加货
                this.addItem(itemKey, 1, itemConf.isResource);
                
                return true; // 交易成功
            } else {
                return false; // 没钱
            }
        } 
        // 3. 卖出逻辑
        else {
            if (playerHas > 0) {
                // 扣货
                this.addItem(itemKey, -1, itemConf.isResource);
                // 加钱
                Game.State.addResource('humanCurrency', price);
                
                return true;
            } else {
                return false; // 没货
            }
        }
    },

    // 辅助：增减物品
    addItem: function(key, amount, isResource) {
        if (isResource) {
            Game.State.addResource(key, amount);
        } else {
            if (!Game.State.data.inventory[key]) Game.State.data.inventory[key] = 0;
            Game.State.data.inventory[key] += amount;
        }
    }
};