@echo off
echo ========================================
echo    听开头猜歌词 - 服务器启动工具
echo ========================================
echo.
echo 请选择启动方式:
echo 1. Python HTTP服务器 (推荐)
echo 2. PHP 内置服务器
echo 3. 微信端访问说明
echo 4. 手动测试音频
echo.
set /p choice=请输入选择 (1-4): 

if "%choice%"=="1" goto python
if "%choice%"=="2" goto php
if "%choice%"=="3" goto wechat
if "%choice%"=="4" goto manual
goto end

:python
echo 正在检查Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] Python未安装或不在PATH中
    echo 请安装Python 3.x 或选择其他选项
    echo.
    echo 下载地址: https://www.python.org/downloads/
    pause
    goto end
)
echo [成功] Python已安装
echo 正在启动HTTP服务器...
echo.
echo ========================================
echo 服务器信息:
echo 本地访问: http://localhost:8000
echo 局域网访问: http://[您的IP]:8000
echo 微信访问: 需要公网IP或内网穿透
echo ========================================
echo.
echo 按 Ctrl+C 停止服务器
echo.
python -m http.server 8000
goto end

:php
echo 正在检查PHP...
php --version >nul 2>&1
if errorlevel 1 (
    echo [错误] PHP未安装或不在PATH中
    echo 请安装PHP或选择其他选项
    echo.
    echo 下载地址: https://www.php.net/downloads
    pause
    goto end
)
echo [成功] PHP已安装
echo 正在启动HTTP服务器...
echo.
echo ========================================
echo 服务器信息:
echo 本地访问: http://localhost:8000
echo 局域网访问: http://[您的IP]:8000
echo 微信访问: 需要公网IP或内网穿透
echo ========================================
echo.
echo 按 Ctrl+C 停止服务器
echo.
php -S localhost:8000
goto end

:wechat
echo ========================================
echo           微信端访问指南
echo ========================================
echo.
echo 方法1: 使用内网穿透 (推荐)
echo 1. 先启动本地服务器 (选择选项1或2)
echo 2. 使用 ngrok 或 花生壳 等工具
echo 3. 获得公网访问地址
echo 4. 在微信中打开该地址
echo.
echo 方法2: 上传到Web服务器
echo 1. 将整个 guess-song 文件夹上传到Web服务器
echo 2. 确保音频文件路径正确
echo 3. 在微信中访问服务器地址
echo.
echo 方法3: 使用在线IDE
echo 1. 将代码上传到 CodePen、JSFiddle 等
echo 2. 修改音频文件为在线链接
echo 3. 分享链接到微信
echo.
echo 注意事项:
echo - 微信浏览器需要HTTPS或可信域名
echo - 音频播放需要用户交互激活
echo - 建议先测试音频功能
echo.
echo 详细说明请查看: 微信访问指南.md
echo.
pause
goto end

:manual
echo ========================================
echo           音频测试模式
echo ========================================
echo.
echo 正在打开音频测试页面...
start test-audio.html
echo.
echo 测试说明:
echo 1. 如果音频可以播放 - 直接打开 index.html
echo 2. 如果音频无法播放 - 需要启动HTTP服务器
echo 3. 查看浏览器控制台获取详细错误信息
echo.
echo 如需启动服务器，请重新运行此脚本选择选项1或2
echo.
pause
goto end

:end
echo.
echo ========================================
echo 感谢使用！如有问题请查看相关文档
echo ========================================
pause