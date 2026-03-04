/**
 * 蛇类 - 处理蛇的移动、增长和碰撞检测
 */

import { CONFIG } from './config.js';
import { canChangeDirection, isPositionInArray } from './utils.js';

export class Snake {
    constructor(gridSize) {
        this.gridSize = gridSize;
        this.reset();
    }

    // 重置蛇到初始状态
    reset() {
        // 初始位置在画布中央
        const center = Math.floor(this.gridSize / 2);

        this.body = [
            { x: center, y: center },     // 头
            { x: center - 1, y: center }, // 身体
            { x: center - 2, y: center }  // 尾巴
        ];

        this.direction = CONFIG.DIRECTIONS.RIGHT;
        this.nextDirection = CONFIG.DIRECTIONS.RIGHT;
        this.growPending = 0;
    }

    // 获取头部位置
    get head() {
        return this.body[0];
    }

    // 获取长度
    get length() {
        return this.body.length;
    }

    // 设置方向
    setDirection(newDirection) {
        if (canChangeDirection(this.direction, newDirection)) {
            this.nextDirection = newDirection;
        }
    }

    // 移动蛇
    move() {
        // 更新当前方向
        this.direction = this.nextDirection;

        // 计算新的头部位置
        const newHead = {
            x: this.head.x + this.direction.x,
            y: this.head.y + this.direction.y
        };

        // 检查碰撞
        if (this.checkCollision(newHead)) {
            return false; // 碰撞发生，游戏结束
        }

        // 添加新头部
        this.body.unshift(newHead);

        // 如果不需要增长，移除尾部
        if (this.growPending > 0) {
            this.growPending--;
        } else {
            this.body.pop();
        }

        return true; // 移动成功
    }

    // 检测碰撞
    checkCollision(position) {
        // 检测墙壁碰撞
        if (position.x < 0 || position.x >= this.gridSize ||
            position.y < 0 || position.y >= this.gridSize) {
            return true;
        }

        // 检测自身碰撞（不包括尾巴，因为移动时尾巴会移走）
        const bodyWithoutTail = this.body.slice(0, -1);
        return isPositionInArray(position, bodyWithoutTail);
    }

    // 增长蛇身
    grow(amount = 1) {
        this.growPending += amount;
    }

    // 检测是否吃到食物
    eatFood(food) {
        return this.head.x === food.position.x &&
               this.head.y === food.position.y;
    }

    // 检测蛇是否占据某个位置
    occupies(position) {
        return isPositionInArray(position, this.body);
    }

    // 获取所有占据的位置
    getOccupiedPositions() {
        return [...this.body];
    }
}
