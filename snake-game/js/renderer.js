/**
 * 渲染引擎 - 负责 Canvas 绘制
 */

import { CONFIG } from './config.js';

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.cellSize = CONFIG.CELL_SIZE;
        this.gridSize = CONFIG.GRID_SIZE;

        // 设置画布尺寸
        this.canvas.width = CONFIG.CANVAS_SIZE;
        this.canvas.height = CONFIG.CANVAS_SIZE;
    }

    // 清空画布
    clear() {
        this.ctx.fillStyle = CONFIG.COLORS.background;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制网格
        this.drawGrid();
    }

    // 绘制网格
    drawGrid() {
        this.ctx.strokeStyle = CONFIG.COLORS.grid;
        this.ctx.lineWidth = 1;

        // 绘制竖线
        for (let x = 0; x <= this.gridSize; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.cellSize, 0);
            this.ctx.lineTo(x * this.cellSize, this.canvas.height);
            this.ctx.stroke();
        }

        // 绘制横线
        for (let y = 0; y <= this.gridSize; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.cellSize);
            this.ctx.lineTo(this.canvas.width, y * this.cellSize);
            this.ctx.stroke();
        }
    }

    // 绘制蛇
    drawSnake(snake) {
        snake.body.forEach((segment, index) => {
            const x = segment.x * this.cellSize;
            const y = segment.y * this.cellSize;

            // 根据位置选择颜色
            let color;
            if (index === 0) {
                color = CONFIG.COLORS.snakeHead; // 头部
            } else if (index === snake.body.length - 1) {
                color = CONFIG.COLORS.snakeTail; // 尾巴
            } else {
                color = CONFIG.COLORS.snakeBody; // 身体
            }

            // 绘制蛇身（带圆角）
            this.drawRoundedRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2, 4, color);

            // 头部绘制眼睛
            if (index === 0) {
                this.drawEyes(x, y, snake.direction);
            }
        });
    }

    // 绘制蛇的眼睛
    drawEyes(x, y, direction) {
        const eyeSize = 3;
        const eyeOffset = 5;
        this.ctx.fillStyle = '#ffffff';

        let eye1X, eye1Y, eye2X, eye2Y;

        // 根据方向调整眼睛位置
        if (direction === CONFIG.DIRECTIONS.RIGHT) {
            eye1X = x + this.cellSize - eyeOffset;
            eye1Y = y + eyeOffset;
            eye2X = x + this.cellSize - eyeOffset;
            eye2Y = y + this.cellSize - eyeOffset;
        } else if (direction === CONFIG.DIRECTIONS.LEFT) {
            eye1X = x + eyeOffset;
            eye1Y = y + eyeOffset;
            eye2X = x + eyeOffset;
            eye2Y = y + this.cellSize - eyeOffset;
        } else if (direction === CONFIG.DIRECTIONS.UP) {
            eye1X = x + eyeOffset;
            eye1Y = y + eyeOffset;
            eye2X = x + this.cellSize - eyeOffset;
            eye2Y = y + eyeOffset;
        } else {
            eye1X = x + eyeOffset;
            eye1Y = y + this.cellSize - eyeOffset;
            eye2X = x + this.cellSize - eyeOffset;
            eye2Y = y + this.cellSize - eyeOffset;
        }

        // 绘制眼睛
        this.ctx.beginPath();
        this.ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
        this.ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制瞳孔
        this.ctx.fillStyle = '#000000';
        this.ctx.beginPath();
        this.ctx.arc(eye1X, eye1Y, eyeSize - 1, 0, Math.PI * 2);
        this.ctx.arc(eye2X, eye2Y, eyeSize - 1, 0, Math.PI * 2);
        this.ctx.fill();
    }

    // 绘制食物
    drawFood(food) {
        if (!food.position) return;

        const x = food.position.x * this.cellSize + this.cellSize / 2;
        const y = food.position.y * this.cellSize + this.cellSize / 2;
        const radius = this.cellSize / 2 - 2;
        const color = food.getColor();

        // 绘制发光效果
        const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, radius * 2);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.5, color + '80');
        gradient.addColorStop(1, 'transparent');

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius * 2, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制食物本体
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();

        // 特殊食物添加特效
        if (food.type === 'bonus') {
            // 金色闪光
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(x - 2, y - 2, 2, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    // 绘制圆角矩形
    drawRoundedRect(x, y, width, height, radius, color) {
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.roundRect(x, y, width, height, radius);
        this.ctx.fill();
    }

    // 绘制游戏结束画面
    drawGameOver(score, highScore) {
        // 半透明遮罩
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 游戏结束文字
        this.ctx.fillStyle = '#e94560';
        this.ctx.font = 'bold 36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('游戏结束', this.canvas.width / 2, this.canvas.height / 2 - 40);

        // 分数
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '20px Arial';
        this.ctx.fillText(`分数: ${score}`, this.canvas.width / 2, this.canvas.height / 2 + 10);

        // 最高分
        this.ctx.fillStyle = '#ffd700';
        this.ctx.fillText(`最高分: ${highScore}`, this.canvas.width / 2, this.canvas.height / 2 + 40);
    }

    // 绘制分数动画
    drawScoreIncrement(x, y, points) {
        // 这个方法用于在游戏UI上显示分数增加动画
        // 实际实现会在HTML层处理，这里保留接口
    }
}
