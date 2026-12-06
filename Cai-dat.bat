@echo off
rem Mo trang tien ich cua Chrome va thu muc nay de cai tien ich.
echo Trong Chrome: bat "Che do danh cho nha phat trien" (goc phai tren), bam "Tai tien ich da giai nen",
echo roi chon thu muc vua mo.
start "" explorer "%~dp0"
start "" chrome --profile-directory=Default "chrome://extensions"
pause
