@echo off
chcp 65001 >nul
rem 姓名：李佳 | 学号：23001011029 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
rem 说明：双击启动后端服务（端口 1029），首次运行会自动安装依赖
title bilibili - backend (23001011029)
cd /d "%~dp0backend"

if not exist node_modules (
  echo [1/2] Installing dependencies ...
  call npm i
  if errorlevel 1 (
    echo Install failed. Please run: cnpm i  or  npm i
    pause
    exit /b 1
  )
)

echo [2/2] Starting backend at http://localhost:1029
node app.js
echo.
echo Server stopped. Press any key to close.
pause >nul
