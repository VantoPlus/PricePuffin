@echo off
rem Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT
cls
setlocal
title PricePuffin 0.9.1
cd /d "%~dp0" || exit /b 1
powershell.exe -NoLogo -STA -NoProfile -ExecutionPolicy Bypass -File "%~dp0Install.ps1"
set "result=%errorlevel%"
if not "%result%"=="0" echo FAIL - see details above
pause
exit /b %result%
