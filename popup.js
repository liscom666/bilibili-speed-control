document.addEventListener('DOMContentLoaded', function() {
    const speedButtons = document.querySelectorAll('.speed-btn');
    const customSpeedInput = document.getElementById('customSpeedInput');
    const setCustomSpeedButton = document.getElementById('setCustomSpeed');
    const currentSpeedDisplay = document.getElementById('currentSpeed');

    // 保留最多两位小数，避免 1.25x 显示为 1.3x
    function formatSpeed(speed) {
        return String(Number(speed.toFixed(2)));
    }

    // 从存储中获取当前速度
    chrome.storage.local.get(['playbackSpeed'], function(result) {
        const savedSpeed = result.playbackSpeed || 1.0;
        updateUI(savedSpeed);
    });

    // 更新UI显示
    function updateUI(speed) {
        currentSpeedDisplay.textContent = formatSpeed(speed);
        customSpeedInput.value = speed;

        // 更新按钮状态
        speedButtons.forEach(btn => {
            btn.classList.remove('active');
            if (parseFloat(btn.dataset.speed) === speed) {
                btn.classList.add('active');
            }
        });
    }

    // 发送速度到内容脚本
    function setSpeed(speed) {
        // 保存到存储
        chrome.storage.local.set({playbackSpeed: speed});

        // 更新UI
        updateUI(speed);

        // 发送消息到当前标签页
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            if (!tabs[0]) {
                return;
            }
            chrome.tabs.sendMessage(tabs[0].id, {
                action: 'setPlaybackSpeed',
                speed: speed
            }, function() {
                // 非 bilibili.com 页面没有内容脚本，静默忽略连接错误
                if (chrome.runtime.lastError) {
                    return;
                }
            });
        });
    }

    // 预设按钮点击事件
    speedButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const speed = parseFloat(this.dataset.speed);
            setSpeed(speed);
        });
    });

    // 自定义速度设置
    setCustomSpeedButton.addEventListener('click', function() {
        const speed = parseFloat(customSpeedInput.value);
        if (isNaN(speed) || speed < 0.1 || speed > 10) {
            alert('请输入有效的速度值 (0.1 - 10.0)');
            return;
        }
        setSpeed(speed);
    });

    // 回车键设置自定义速度
    customSpeedInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            setCustomSpeedButton.click();
        }
    });
});
