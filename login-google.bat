@echo off
echo ===================================================
echo GOOGLE LOGIN BYPASS
echo ===================================================
echo Make sure you have STOPPED your npm start server 
echo before pressing any key! If the server is running, 
echo Playwright will block this from working.
echo.
pause
start chrome --user-data-dir="%CD%\local-chrome-profile" "https://accounts.google.com"
echo.
echo A standard Chrome window has opened. Log in manually.
echo When you are finished logging in, close the Chrome 
echo window, and then you can start your npm start server again!
pause
