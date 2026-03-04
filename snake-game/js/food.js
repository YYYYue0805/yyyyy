/**
 * 食物类 - 处理食物的生成和类型
 */

import { CONFIG } from './config.js';
import { getRandomPosition, isPositionInArray } from './utils.js';

// 食物类型
export const FOOD_TYPES = {
    NORMAL: 'normal',
    BONUS: 'bonus',
    POISON: 'poison'
};

export class Food {
    constructor(gridSize) {
        this.gridSize = gridSize;
        this.reset();
    }

    // 重置食物
    reset() {
        this.position = null;
        this.type = FOOD_TYPES.NORMAL;
        this.respawn([]);
    }

    // 重新生成食物
    respawn(excludePositions = []) {
        this.position = getRandomPosition(this.gridSize, excludePositions);

        // 随机决定食物类型
        const random = Math.random();
        if (random < 0.1) {
            this.type = FOOD_TYPES.BONUS; // 10% 概率生成奖励食物
        } else if (random < 0.15) {
            this.type = FOOD_TYPES.POISON; // 5% 概率生成毒素食物
        } else {
            this.type = FOOD_TYPES.NORMAL;
        }
    }

    // 获取食物颜色
    getColor() {
        switch (this.type) {
            case FOOD_TYPES.BONUS:
                return CONFIG.COLORS.bonusFood;
            case FOOD_TYPES.POISON:
                return CONFIG.COLORS.poisonFood;
            default:
                return CONFIG.COLORS.food;
        }
    }

    // 获取食物分数
    getPoints() {
        switch (this.type) {
            case FOOD_TYPES.BONUS:
                return CONFIG.POINTS_PER_BONUS_FOOD;
            case FOOD_TYPES.POISON:
                return -CONFIG.POINTS_PER_FOOD; // 扣分
            default:
                return CONFIG.POINTS_PER_FOOD;
        }
    }

    // 获取食物对蛇身长度的影响
    getGrowthAmount() {
        switch (this.type) {
            case FOOD_TYPES.BONUS:
                return 2; // 奖励食物增加2节
            case FOOD_TYPES.POISON:
                return -1; // 毒素食物减少1节
            default:
                return 1;
        }
    }

    // 检查食物是否可吃（在指定位置）
    isAt(position) {
        return this.position &&
               this.position.x === position.x &&
               this.position.y === position.y;
    }
}
