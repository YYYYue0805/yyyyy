/**
 * 游戏主类 - 控制游戏流程
 */

import { CONFIG, GAME_STATE, DIFFICULTY_SETTINGS } from './config.js';
import { getFromLocalStorage, saveToLocalStorage } from './utils.js';
import { Snake } from './snake.js';
import { Food } from './food.js';
import { Renderer } from './renderer.js';
import { InputHandler } from './input.js';

export class Game {
    constructor() {
        // 初始化组件
        this.canvas = document.getElementById('gameCanvas');
        this.renderer = new Renderer(this.canvas);
        this.snake = new Snake(CONFIG.GRID_SIZE);
        this.food = new Food(CONFIG.GRID_SIZE);
        this.inputHandler = new InputHandler(this);

        // 游戏状态
        this.state = GAME_STATE.IDLE;
        this.score = 0;
        this.highScore = getFromLocalStorage(CONFIG.STORAGE_KEYS.HIGH_SCORE, 0);
        this.difficulty = 'normal';

        // 游戏循环
        this.gameLoop = null;
        this.lastTime = 0;

        // UI 元素
        this.ui = {
            overlay: document.getElementById('overlay'),
            overlayIcon: document.getElementById('overlayIcon'),
            overlayTitle: document.getElementById('overlayTitle'),
            overlayText: document.getElementById('overlayText'),
            startBtn: document.getElementById('startBtn'),
            pauseBtn: document.getElementById('pauseBtn'),
            resetBtn: document.getElementById('resetBtn'),
            scoreEl: document.getElementById('score'),
            highScoreEl: document.getElementById('highScore'),
            lengthEl: document.getElementById('length'),
            difficultyBtns: document.querySelectorAll('.difficulty-btn')
        };

        // 初始化
        this.init();
    }

    // 初始化
    init() {
        this.setupUI();
        this.updateUI();
        this.showStartScreen();
    }

    // 设置 UI 事件
    setupUI() {
        // 开始按钮
        this.ui.startBtn.addEventListener('click', () => this.start());

        // 暂停按钮
        this.ui.pauseBtn.addEventListener('click', () => this.togglePause());

        // 重置按钮
        this.ui.resetBtn.addEventListener('click', () => this.reset());

        // 难度选择
        this.ui.difficultyBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.ui.difficultyBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.difficulty = btn.dataset.difficulty;

                // 如果游戏正在进行，重新开始
                if (this.state === GAME_STATE.PLAYING) {
                    this.reset();
                    this.start();
                }
            });
        });
    }

    // 显示开始画面
    showStartScreen() {
        this.ui.overlayIcon.textContent = '🐍';
        this.ui.overlayTitle.textContent = '贪吃蛇';
        this.ui.overlayText.textContent = '选择难度后点击开始游戏';
        this.ui.startBtn.innerHTML = '<span class="btn-icon">▶</span>开始游戏';
        this.ui.overlay.classList.remove('hidden');
    }

    // 开始游戏
    start() {
        if (this.state === GAME_STATE.PLAYING) return;

        // 重置游戏数据
        this.snake.reset();
        this.food.reset();
        this.score = 0;

        // 确保食物不在蛇身上
        this.food.respawn(this.snake.getOccupiedPositions());

        // 更新状态
        this.state = GAME_STATE.PLAYING;
        this.ui.overlay.classList.add('hidden');
        this.ui.pauseBtn.disabled = false;

        // 更新 UI
        this.updateUI();

        // 开始游戏循环
        this.startGameLoop();
    }

    // 开始游戏循环
    startGameLoop() {
        const speed = DIFFICULTY_SETTINGS[this.difficulty].speed;

        const loop = (timestamp) => {
            if (this.state !== GAME_STATE.PLAYING) return;

            // 控制游戏速度
            if (timestamp - this.lastTime >= speed) {
                this.update();
                this.render();
                this.lastTime = timestamp;
            }

            this.gameLoop = requestAnimationFrame(loop);
        };

        this.lastTime = 0;
        this.gameLoop = requestAnimationFrame(loop);
    }

    // 更新游戏逻辑
    update() {
        // 移动蛇
        const moved = this.snake.move();

        // 检测碰撞
        if (!moved) {
            this.gameOver();
            return;
        }

        // 检测吃食物
        if (this.snake.eatFood(this.food)) {
            this.handleEatFood();
        }

        // 更新长度显示
        this.ui.lengthEl.textContent = this.snake.length;
    }

    // 处理吃食物
    handleEatFood() {
        const points = this.food.getPoints();
        const growth = this.food.getGrowthAmount();

        // 更新分数
        this.score += points;
        if (this.score < 0) this.score = 0;

        // 增长蛇身
        if (growth > 0) {
            this.snake.grow(growth);
        } else if (growth < 0 && this.snake.length > CONFIG.INITIAL_SNAKE_LENGTH) {
            // 减少蛇身（毒素食物）
            this.snake.body.pop();
        }

        // 重新生成食物
        this.food.respawn(this.snake.getOccupiedPositions());

        // 更新分数显示
        this.ui.scoreEl.textContent = this.score;

        // 检查最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.ui.highScoreEl.textContent = this.highScore;
            saveToLocalStorage(CONFIG.STORAGE_KEYS.HIGH_SCORE, this.highScore);
        }
    }

    // 渲染
    render() {
        this.renderer.clear();
        this.renderer.drawFood(this.food);
        this.renderer.drawSnake(this.snake);
    }

    // 游戏结束
    gameOver() {
        this.state = GAME_STATE.GAME_OVER;
        cancelAnimationFrame(this.gameLoop);

        // 保存最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            saveToLocalStorage(CONFIG.STORAGE_KEYS.HIGH_SCORE, this.highScore);
        }

        // 显示游戏结束画面
        this.ui.overlayIcon.textContent = '💀';
        this.ui.overlayTitle.textContent = '游戏结束';
        this.ui.overlayText.textContent = `最终分数: ${this.score}`;
        this.ui.startBtn.innerHTML = '<span class="btn-icon">🔄</span>再来一局';
        this.ui.overlay.classList.remove('hidden');
        this.ui.pauseBtn.disabled = true;

        this.updateUI();
    }

    // 暂停/继续
    togglePause() {
        if (this.state === GAME_STATE.PLAYING) {
            this.pause();
        } else if (this.state === GAME_STATE.PAUSED) {
            this.resume();
        }
    }

    // 暂停
    pause() {
        if (this.state !== GAME_STATE.PLAYING) return;

        this.state = GAME_STATE.PAUSED;
        cancelAnimationFrame(this.gameLoop);

        this.ui.overlayIcon.textContent = '⏸';
        this.ui.overlayTitle.textContent = '已暂停';
        this.ui.overlayText.textContent = '按空格键或点击继续按钮恢复游戏';
        this.ui.startBtn.innerHTML = '<span class="btn-icon">▶</span>继续游戏';
        this.ui.overlay.classList.remove('hidden');
        this.ui.pauseBtn.innerHTML = '<span class="btn-icon">▶</span>继续';
    }

    // 继续
    resume() {
        if (this.state !== GAME_STATE.PAUSED) return;

        this.state = GAME_STATE.PLAYING;
        this.ui.overlay.classList.add('hidden');
        this.ui.pauseBtn.innerHTML = '<span class="btn-icon">⏸</span>暂停';

        this.startGameLoop();
    }

    // 重置游戏
    reset() {
        // 停止游戏循环
        cancelAnimationFrame(this.gameLoop);

        // 重置状态
        this.state = GAME_STATE.IDLE;
        this.score = 0;
        this.snake.reset();
        this.food.reset();

        // 重置 UI
        this.ui.pauseBtn.disabled = true;
        this.ui.pauseBtn.innerHTML = '<span class="btn-icon">⏸</span>暂停';

        // 显示开始画面
        this.showStartScreen();
        this.updateUI();

        // 渲染初始状态
        this.render();
    }

    // 设置方向
    setDirection(direction) {
        if (this.state === GAME_STATE.PLAYING) {
            this.snake.setDirection(direction);
        }
    }

    // 更新 UI
    updateUI() {
        this.ui.scoreEl.textContent = this.score;
        this.ui.highScoreEl.textContent = this.highScore;
        this.ui.lengthEl.textContent = this.snake.length;
    }
}

// 启动游戏
document.addEventListener('DOMContentLoaded', () => {
    new Game();
});
