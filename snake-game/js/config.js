/**
 * 游戏配置
 */

export const CONFIG = {
    // 画布配置
    CANVAS_SIZE: 400,
    GRID_SIZE: 20,
    CELL_SIZE: 20,

    // 游戏速度配置 (毫秒)
    SPEED: {
        easy: 180,
        normal: 120,
        hard: 70
    },

    // 初始配置
    INITIAL_SNAKE_LENGTH: 3,
    INITIAL_SCORE: 0,

    // 分数配置
    POINTS_PER_FOOD: 10,
    POINTS_PER_BONUS_FOOD: 50,

    // 方向向量
    DIRECTIONS: {
        UP: { x: 0, y: -1 },
        DOWN: { x: 0, y: 1 },
        LEFT: { x: -1, y: 0 },
        RIGHT: { x: 1, y: 0 }
    },

    // 颜色配置
    COLORS: {
        // 蛇的颜色
        snakeHead: '#00ff88',
        snakeBody: '#00cc6a',
        snakeTail: '#009950',

        // 食物颜色
        food: '#e94560',
        bonusFood: '#ffd700',
        poisonFood: '#9b59b6',

        // 网格颜色
        grid: 'rgba(255, 255, 255, 0.03)',
        gridBorder: 'rgba(255, 255, 255, 0.1)',

        // 背景颜色
        background: '#0a0a15'
    },

    // 本地存储键名
    STORAGE_KEYS: {
        HIGH_SCORE: 'snake_high_score',
        BEST_LENGTH: 'snake_best_length',
        SETTINGS: 'snake_settings'
    }
};

// 难度配置
export const DIFFICULTY_SETTINGS = {
    easy: {
        name: '简单',
        speed: CONFIG.SPEED.easy,
        description: '适合新手'
    },
    normal: {
        name: '普通',
        speed: CONFIG.SPEED.normal,
        description: '标准难度'
    },
    hard: {
        name: '困难',
        speed: CONFIG.SPEED.hard,
        description: '挑战极限'
    }
};

// 游戏状态
export const GAME_STATE = {
    IDLE: 'idle',       // 空闲状态
    PLAYING: 'playing', // 游戏中
    PAUSED: 'paused',   // 暂停
    GAME_OVER: 'gameover' // 游戏结束
};
