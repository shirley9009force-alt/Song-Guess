// 游戏配置
const GAME_CONFIG = {
    maxAttempts: 3,
    maxHints: 1,
    audioPlayDuration: 10000, // 10秒
    songs: [
        {
            id: 1,
            lyrics: "我们",
            title: "我们",
            artist: "陈奕迅",
            audioUrl: "audio/wemen.mp3.mp3" // 使用外部音频文件
        },
        {
            id: 2,
            lyrics: "青花",
            title: "青花瓷",
            artist: "周杰伦",
            audioUrl: "audio/qinghuaci.mp3.mp3"
        },
        {
            id: 3,
            lyrics: "夜曲",
            title: "夜曲",
            artist: "周杰伦",
            audioUrl: "audio/yequ.mp3.mp3"
        },
        {
            id: 4,
            lyrics: "稻香",
            title: "稻香",
            artist: "周杰伦",
            audioUrl: "audio/daoxiang.mp3.mp3"
        },
        {
            id: 5,
            lyrics: "告白",
            title: "告白气球",
            artist: "周杰伦",
            audioUrl: "audio/gaobai.mp3.mp3"
        }
    ]
};

// 游戏状态
let gameState = {
    currentSong: null,
    currentOptions: [],
    attemptsLeft: GAME_CONFIG.maxAttempts,
    hintsLeft: GAME_CONFIG.maxHints,
    isPlaying: false,
    gameEnded: false,
    currentAudio: null,
    playTimeout: null
};

// DOM元素引用
const elements = {
    attemptsDisplay: document.getElementById('attempts-left'),
    hintsDisplay: document.getElementById('hints-left'),
    lyricsDisplay: document.getElementById('lyrics-display'),
    optionsGrid: document.getElementById('options-grid'),
    hintBtn: document.getElementById('hint-btn'),
    newGameBtn: document.getElementById('new-game-btn'),
    gameOverModal: document.getElementById('game-over-modal'),
    successModal: document.getElementById('success-modal'),
    answersList: document.getElementById('answers-list')
};

// 初始化游戏
function initGame() {
    resetGameState();
    startNewRound();
    updateDisplay();
    setupEventListeners();
}

// 重置游戏状态
function resetGameState() {
    gameState.attemptsLeft = GAME_CONFIG.maxAttempts;
    gameState.hintsLeft = GAME_CONFIG.maxHints;
    gameState.gameEnded = false;
    gameState.isPlaying = false;
    if (gameState.currentAudio) {
        gameState.currentAudio.pause();
        gameState.currentAudio = null;
    }
    if (gameState.playTimeout) {
        clearTimeout(gameState.playTimeout);
        gameState.playTimeout = null;
    }
}

// 开始新一轮
function startNewRound() {
    // 随机选择一首歌
    const randomIndex = Math.floor(Math.random() * GAME_CONFIG.songs.length);
    gameState.currentSong = GAME_CONFIG.songs[randomIndex];
    
    // 生成选项（包含正确答案和3个错误答案）
    generateOptions();
    
    // 更新界面
    displayLyrics();
    displayOptions();
}

// 生成选项
function generateOptions() {
    const correctSong = gameState.currentSong;
    const otherSongs = GAME_CONFIG.songs.filter(song => song.id !== correctSong.id);
    
    // 随机选择3个错误答案
    const wrongOptions = [];
    while (wrongOptions.length < 3 && wrongOptions.length < otherSongs.length) {
        const randomSong = otherSongs[Math.floor(Math.random() * otherSongs.length)];
        if (!wrongOptions.find(song => song.id === randomSong.id)) {
            wrongOptions.push(randomSong);
        }
    }
    
    // 组合所有选项并随机排序
    gameState.currentOptions = [correctSong, ...wrongOptions]
        .sort(() => Math.random() - 0.5);
}

// 显示歌词
function displayLyrics() {
    const lyricsText = document.getElementById('lyrics-text');
    if (lyricsText) {
        lyricsText.textContent = gameState.currentSong.lyrics;
    }
}

// 显示选项
function displayOptions() {
    const optionsHtml = gameState.currentOptions.map(song => `
        <button class="option-btn" onclick="selectOption(${song.id})">
            ${song.title}
        </button>
    `).join('');
    elements.optionsGrid.innerHTML = optionsHtml;
}

// 播放音频
function playAudio() {
    if (gameState.isPlaying) return;
    
    const playBtn = document.querySelector('.play-btn');
    playBtn.classList.add('playing');
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    
    gameState.isPlaying = true;
    
    // 创建音频对象
    gameState.currentAudio = new Audio(gameState.currentSong.audioUrl);
    
    // 音频加载错误处理
    gameState.currentAudio.onerror = function() {
        console.warn('音频加载失败，原因可能是：');
        console.warn('1. 音频文件不存在或路径错误');
        console.warn('2. 需要通过HTTP服务器访问（不能直接打开HTML文件）');
        console.warn('3. 音频文件格式不支持');
        console.warn('正在使用Web Audio API生成示例音频...');
        
        // 显示用户友好的错误提示
        showAudioError();
        playGeneratedAudio();
    };
    
    // 播放音频
    gameState.currentAudio.play().catch(error => {
        console.warn('音频播放失败:', error.message);
        console.warn('这通常是因为浏览器安全策略或需要用户交互才能播放音频');
        console.warn('正在使用Web Audio API生成示例音频...');
        
        // 显示用户友好的错误提示
        showAudioError();
        playGeneratedAudio();
    });
    
    // 设置播放时长限制
    gameState.playTimeout = setTimeout(() => {
        stopAudio();
    }, GAME_CONFIG.audioPlayDuration);
    
    // 音频结束事件
    gameState.currentAudio.onended = function() {
        stopAudio();
    };
}

// 生成示例音频（当外部音频文件不可用时）
function playGeneratedAudio() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 根据歌曲ID生成不同频率的音调
        const baseFreq = 440; // A4
        const freq = baseFreq * Math.pow(2, (gameState.currentSong.id - 1) * 0.2);
        
        oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 3);
        
        // 3秒后停止播放状态
        setTimeout(() => {
            stopAudio();
        }, 3000);
        
    } catch (error) {
        console.error('无法生成音频:', error);
        stopAudio();
    }
}

// 停止音频
function stopAudio() {
    const playBtn = document.querySelector('.play-btn');
    if (playBtn) {
        playBtn.classList.remove('playing');
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
    }
    
    gameState.isPlaying = false;
    
    if (gameState.currentAudio) {
        gameState.currentAudio.pause();
        gameState.currentAudio = null;
    }
    
    if (gameState.playTimeout) {
        clearTimeout(gameState.playTimeout);
        gameState.playTimeout = null;
    }
}

// 选择选项
function selectOption(songId) {
    if (gameState.gameEnded) return;
    
    const selectedSong = gameState.currentOptions.find(song => song.id === songId);
    const isCorrect = selectedSong.id === gameState.currentSong.id;
    
    // 停止音频播放
    stopAudio();
    
    // 更新按钮样式
    const optionBtns = document.querySelectorAll('.option-btn');
    optionBtns.forEach(btn => {
        const btnText = btn.textContent;
        const btnSong = gameState.currentOptions.find(song => song.title === btnText);
        if (btnSong) {
            if (btnSong.id === gameState.currentSong.id) {
                btn.classList.add('correct');
            } else if (btnSong.id === songId && !isCorrect) {
                btn.classList.add('wrong');
            }
        }
        btn.disabled = true;
    });
    
    if (isCorrect) {
        // 答对了
        setTimeout(() => {
            showSuccessModal();
        }, 1000);
    } else {
        // 答错了
        gameState.attemptsLeft--;
        updateDisplay();
        
        if (gameState.attemptsLeft <= 0) {
            // 游戏结束
            gameState.gameEnded = true;
            setTimeout(() => {
                showGameOverModal();
            }, 1000);
        } else {
            // 继续游戏
            setTimeout(() => {
                startNewRound();
            }, 2000);
        }
    }
}

// 使用提示
function useHint() {
    if (gameState.hintsLeft <= 0 || gameState.gameEnded) return;
    
    gameState.hintsLeft--;
    updateDisplay();
    
    // 高亮正确答案
    const optionBtns = document.querySelectorAll('.option-btn');
    optionBtns.forEach(btn => {
        const btnText = btn.textContent.trim();
        if (btnText === gameState.currentSong.title) {
            btn.classList.add('hint');
        }
    });
    
    // 3秒后移除高亮
    setTimeout(() => {
        const hintBtn = document.querySelector('.option-btn.hint');
        if (hintBtn) {
            hintBtn.classList.remove('hint');
        }
    }, 3000);
}

// 更新显示
function updateDisplay() {
    elements.attemptsDisplay.textContent = gameState.attemptsLeft;
    elements.hintsDisplay.textContent = gameState.hintsLeft;
    elements.hintBtn.disabled = gameState.hintsLeft <= 0 || gameState.gameEnded;
}

// 显示游戏结束模态框
function showGameOverModal() {
    const correctAnswers = GAME_CONFIG.songs.map(song => 
        `${song.lyrics} - ${song.title} (${song.artist})`
    ).join('\n');
    
    elements.answersList.textContent = correctAnswers;
    elements.gameOverModal.classList.remove('hidden');
}

// 显示成功模态框
function showSuccessModal() {
    elements.successModal.classList.remove('hidden');
}

// 关闭模态框
function closeModal() {
    elements.gameOverModal.classList.add('hidden');
    elements.successModal.classList.add('hidden');
}

// 显示音频错误提示
function showAudioError() {
    // 创建错误提示元素（如果不存在）
    let errorDiv = document.getElementById('audio-error-tip');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.id = 'audio-error-tip';
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ff6b6b;
            color: white;
            padding: 15px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
            max-width: 300px;
            font-size: 14px;
            line-height: 1.4;
        `;
        document.body.appendChild(errorDiv);
    }
    
    errorDiv.innerHTML = `
        <div style="margin-bottom: 10px; font-weight: bold;">⚠️ 音频加载失败</div>
        <div style="margin-bottom: 8px;">可能的原因：</div>
        <div style="margin-bottom: 5px;">• 需要通过HTTP服务器访问</div>
        <div style="margin-bottom: 5px;">• 音频文件路径错误</div>
        <div style="margin-bottom: 10px;">• 浏览器安全策略限制</div>
        <div style="font-size: 12px; opacity: 0.9;">已自动切换到示例音频</div>
        <button onclick="this.parentElement.style.display='none'" 
                style="position: absolute; top: 5px; right: 8px; background: none; border: none; color: white; font-size: 16px; cursor: pointer;">×</button>
    `;
    
    errorDiv.style.display = 'block';
    
    // 5秒后自动隐藏
    setTimeout(() => {
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
    }, 5000);
}

// 开始新游戏
function newGame() {
    closeModal();
    initGame();
}

// 设置事件监听器
function setupEventListeners() {
    elements.hintBtn.addEventListener('click', useHint);
    elements.newGameBtn.addEventListener('click', newGame);
    
    // 模态框关闭事件
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal();
        }
    });
    
    // 键盘事件
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal();
        } else if (e.key === ' ' || e.key === 'Enter') {
            if (!gameState.isPlaying && !gameState.gameEnded) {
                playAudio();
            }
        }
    });
    
    // 触摸屏长按支持
    let touchTimer = null;
    document.addEventListener('touchstart', function(e) {
        if (e.target.classList.contains('play-btn')) {
            touchTimer = setTimeout(() => {
                // 长按效果
                e.target.style.transform = 'scale(0.95)';
            }, 100);
        }
    });
    
    document.addEventListener('touchend', function(e) {
        if (touchTimer) {
            clearTimeout(touchTimer);
            touchTimer = null;
        }
        if (e.target.style.transform) {
            e.target.style.transform = '';
        }
    });
}

// 微信浏览器兼容性处理
function setupWeChatCompatibility() {
    const isWeChat = /micromessenger/i.test(navigator.userAgent);
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isWeChat || isMobile) {
        console.log('检测到移动设备或微信浏览器，启用兼容性处理');
        
        // 微信JS-SDK准备
        if (isWeChat) {
            document.addEventListener('WeixinJSBridgeReady', function() {
                console.log('微信JS-SDK准备就绪');
                activateAudioContext();
            });
        }
        
        // 用户交互激活音频
        let audioActivated = false;
        function activateAudioContext() {
            if (audioActivated) return;
            
            try {
                // 创建音频上下文
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                if (AudioContext) {
                    const audioContext = new AudioContext();
                    if (audioContext.state === 'suspended') {
                        audioContext.resume();
                    }
                }
                
                // 创建静音音频激活
                const audio = new Audio();
                audio.volume = 0;
                audio.play().then(() => {
                    console.log('音频上下文已激活');
                    audioActivated = true;
                    showActivationTip();
                }).catch(() => {
                    console.log('音频激活失败，将在用户交互时重试');
                });
            } catch (error) {
                console.log('音频上下文激活出错:', error);
            }
        }
        
        // 监听用户交互
        ['touchstart', 'touchend', 'click'].forEach(event => {
            document.addEventListener(event, activateAudioContext, { once: true });
        });
        
        // 显示激活提示
        function showActivationTip() {
            const tip = document.createElement('div');
            tip.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(76, 175, 80, 0.9);
                color: white;
                padding: 15px 25px;
                border-radius: 25px;
                font-size: 14px;
                z-index: 10000;
                pointer-events: none;
                transition: opacity 0.3s;
            `;
            tip.textContent = '✅ 音频已激活，可以开始游戏！';
            document.body.appendChild(tip);
            
            setTimeout(() => {
                tip.style.opacity = '0';
                setTimeout(() => {
                    if (tip.parentNode) {
                        tip.parentNode.removeChild(tip);
                    }
                }, 300);
            }, 2000);
        }
        
        // 防止页面缩放
        document.addEventListener('touchstart', function(e) {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        });
        
        // 防止双击缩放
        let lastTouchEnd = 0;
        document.addEventListener('touchend', function(e) {
            const now = (new Date()).getTime();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    setupWeChatCompatibility();
    initGame();
});

// 页面可见性变化处理
document.addEventListener('visibilitychange', function() {
    if (document.hidden && gameState.isPlaying) {
        stopAudio();
    }
});

// 窗口失焦时停止音频
window.addEventListener('blur', function() {
    if (gameState.isPlaying) {
        stopAudio();
    }
});