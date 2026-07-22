@echo off
setlocal
cd /d "%~dp0"

echo ==================================================
echo   TOY STORE MANAGEMENT - SETUP AND RUN
echo ==================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js chua duoc cai dat.
  echo Cai Node.js 20 tro len, sau do chay lai file nay.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm khong ton tai trong PATH.
  echo Cai lai Node.js, sau do chay lai file nay.
  pause
  exit /b 1
)

echo [1/4] Kiem tra cau hinh ket noi MySQL...
if not exist ".env.local" (
  echo Tao file .env.local mac dinh.
  (
    echo DB_HOST=127.0.0.1
    echo DB_PORT=3306
    echo DB_USER=root
    echo DB_PASSWORD=
    echo DB_NAME=toy_store
  ) > ".env.local"
) else (
  echo Da co file .env.local.
)
echo.

echo [2/4] Cai dat dependencies...
call npm install
if errorlevel 1 (
  echo [ERROR] npm install that bai.
  pause
  exit /b 1
)
echo.

echo [3/4] Import database MySQL...
echo LUU Y: import se xoa database toy_store cu va tao lai du lieu mau.
choice /C YN /M "Ban co muon import lai database khong"
if errorlevel 2 goto skip_database

node scripts\import-sql.js
if errorlevel 1 (
  echo.
  echo [ERROR] Import database that bai.
  echo Hay khoi dong MySQL trong XAMPP va kiem tra file .env.local.
  pause
  exit /b 1
)
goto database_done

:skip_database
echo Bo qua buoc import database.

:database_done
echo.
echo [4/4] Khoi dong server...
echo Mo trinh duyet tai: http://localhost:3001
echo Nhan Ctrl+C de tat server.
echo.
call npm run dev -- --port 3001

endlocal
