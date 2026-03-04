/**
 * 工具函数库
 */

// 防止180度转向
export function canChangeDirection(current, next) {
    if (!current) return true;
    // 不能反方向移动
    return !(current.x === -next.x && current.y === -next.y);
}

// 检测位置是否在数组中
export function isPositionInArray(pos, array) {
    return array.some(item => item.x === pos.x && item.y === pos.y);
}

// 生成随机位置
export function getRandomPosition(gridSize, excludePositions = []) {
    let position;
    let attempts = 0;
    const maxAttempts = gridSize * gridSize;

    do {
        position = {
            x: Math.floor(Math.random() * gridSize),
            y: Math.floor(Math.random() * gridSize)
        };
        attempts++;
    } while (isPositionInArray(position, excludePositions) && attempts < maxAttempts);

    return position;
}

// 获取本地存储数据
export function getFromLocalStorage(key, defaultValue = null) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : defaultValue;
    } catch (e) {
        return defaultValue;
    }
}

// 保存到本地存储
export function saveToLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error('Failed to save to localStorage:', e);
    }
}

// 延迟函数
export function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// 节流函数
export function throttle(func, wait) {
    let lastTime = 0;
    return function(...args) {
        const now = Date.now();
        if (now - lastTime >= wait) {
            lastTime = now;
            return func.apply(this, args);
        }
    };
}

// 防抖函数
export function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}
