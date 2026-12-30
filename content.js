// Bilibili 视频倍速控制内容脚本

(function() {
    'use strict';

    const STORAGE_KEY = 'playbackSpeed';
    const DEFAULT_SPEED = 1.0;

    // 查找视频元素，优先匹配播放器内部的选择器
    function findVideoElement() {
        const selectors = [
            '.bpx-player-video-wrap video',
            '.bilibili-player-video video',
            '.player-wrap video',
            '#bilibili-player video',
            'video'
        ];

        for (const selector of selectors) {
            const video = document.querySelector(selector);
            if (video) {
                return video;
            }
        }
        return null;
    }

    // 仅在倍速确实不同时设置，避免重复写入
    function setPlaybackSpeed(video, speed) {
        if (Math.abs(video.playbackRate - speed) < 0.001) {
            return;
        }
        video.playbackRate = speed;
        console.log('Bilibili倍速控制: 已设置播放速度为', speed);
    }

    // 从存储中读取并应用已保存的倍速
    function applySavedSpeed() {
        chrome.storage.local.get([STORAGE_KEY], function(result) {
            const savedSpeed = typeof result[STORAGE_KEY] === 'number'
                ? result[STORAGE_KEY]
                : DEFAULT_SPEED;
            const video = findVideoElement();
            if (video) {
                setPlaybackSpeed(video, savedSpeed);
            }
        });
    }

    // 对高频 DOM 变化做短暂节流
    let applyTimer = null;
    function scheduleApply() {
        if (applyTimer) {
            return;
        }
        applyTimer = setTimeout(function() {
            applyTimer = null;
            applySavedSpeed();
        }, 100);
    }

    // 监听来自弹出页面的消息
    chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
        if (request.action === 'setPlaybackSpeed') {
            const video = findVideoElement();
            if (video) {
                setPlaybackSpeed(video, request.speed);
                sendResponse({status: 'success'});
            } else {
                sendResponse({status: 'no_video'});
            }
        }
        return true;
    });

    // 页面加载时应用保存的倍速
    applySavedSpeed();

    // 监听动态插入的视频元素（B 站播放器常异步创建）
    const observer = new MutationObserver(function() {
        if (findVideoElement()) {
            scheduleApply();
        }
    });

    observer.observe(document.body || document.documentElement, {
        childList: true,
        subtree: true
    });

    // 单页应用导航时重新应用
    window.addEventListener('popstate', applySavedSpeed);
    window.addEventListener('hashchange', applySavedSpeed);

    // 定时复核，防止播放过程中倍速被播放器重置
    setInterval(applySavedSpeed, 2000);

})();
