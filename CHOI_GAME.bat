@echo off
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 goto python
py -3 choi.py
if not errorlevel 1 exit /b
:python
python choi.py
if errorlevel 1 echo Can Python 3 hoac mo index.html bang Live Server trong VS Code.
pause
