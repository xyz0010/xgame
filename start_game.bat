@echo off
echo ==========================================
echo Starting Phaser Game Local Server
echo ==========================================
echo.
echo Opening browser...
start "" "http://127.0.0.1:8083/demo.html"
echo.
echo Starting server on port 8083...
echo Press Ctrl+C to stop the server.
node server.js