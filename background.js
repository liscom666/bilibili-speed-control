// Bilibili 倍速控制背景脚本

// 安装时设置默认配置
chrome.runtime.onInstalled.addListener(function() {
    console.log('Bilibili倍速控制扩展已安装');
    
    // 设置默认播放速度
    chrome.storage.local.get(['playbackSpeed'], function(result) {
        if (result.playbackSpeed === undefined) {
            chrome.storage.local.set({playbackSpeed: 1.0});
        }
    });
});