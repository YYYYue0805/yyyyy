/**
 * 输入处理器 - 处理键盘和触摸输入
 */

import { CONFIG } from './config.js';
import { throttle } from './utils.js';

export class InputHandler {
    constructor(game) {
        this.game = game;
        this.setupKeyboardControls();
        this.setupTouchControls();
        this.setupMobileControls();
    }

    // 设置键盘控制
    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });
    }

    // 处理按键
    handleKeyPress(e) {
        // 防止方向键滚动页面
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            e.preventDefault();
        }

        switch (e.code) {
            case 'ArrowUp':
            case 'KeyW':
                this.game.setDirection(CONFIG.DIRECTIONS.UP);
                break;
            case 'ArrowDown':
            case 'KeyS':
                this.game.setDirection(CONFIG.DIRECTIONS.DOWN);
                break;
            case 'ArrowLeft':
            case 'KeyA':
                this.game.setDirection(CONFIG.DIRECTIONS.LEFT);
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.game.setDirection(CONFIG.DIRECTIONS.RIGHT);
                break;
            case 'Space':
                e.preventDefault();
                this.game.togglePause();
                break;
            case 'Escape':
                this.game.pause();
                break;
            case 'Enter':
                if (this.game.state === 'idle' || this.game.state === 'gameover') {
                    this.game.start();
                }
                break;
        }
    }

    // 设置触摸控制（滑动手势）
    setupTouchControls() {
        let touchStartX = 0;
        let touchStartY = 0;
        const minSwipeDistance = 30;

        this.game.canvas.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        this.game.canvas.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;

            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;

            // 判断滑动方向
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // 水平滑动
                if (Math.abs(deltaX) > minSwipeDistance) {
                    if (deltaX > 0) {
                        this.game.setDirection(CONFIG.DIRECTIONS.RIGHT);
                    } else {
                        this.game.setDirection(CONFIG.DIRECTIONS.LEFT);
                    }
                }
            } else {
                // 垂直滑动
                if (Math.abs(deltaY) > minSwipeDistance) {
                    if (deltaY > 0) {
                        this.game.setDirection(CONFIG.DIRECTIONS.DOWN);
                    } else {
                        this.game.setDirection(CONFIG.DIRECTIONS.UP);
                    }
                }
            }
        }, { passive: true });
    }

    // 设置移动端虚拟按键
    setupMobileControls() {
        const dPadButtons = document.querySelectorAll('.d-pad-btn');

        dPadButtons.forEach(btn => {
            // 使用节流防止过快点击
            const handleClick = throttle(() => {
                const direction = btn.dataset.direction;
                switch (direction) {
                    case 'up':
                        this.game.setDirection(CONFIG.DIRECTIONS.UP);
                        break;
                    case 'down':
                        this.game.setDirection(CONFIG.DIRECTIONS.DOWN);
                        break;
                    case 'left':
                        this.game.setDirection(CONFIG.DIRECTIONS.LEFT);
                        break;
                    case 'right':
                        this.game.setDirection(CONFIG.DIRECTIONS.RIGHT);
                        break;
                }
            }, 50);

            btn.addEventListener('click', handleClick);
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                handleClick();
            });
        });
    }
}
