@echo off
echo 🔧 Commenting out "standalone: true" in all TypeScript files...
echo.

REM Recursively loop through all .ts files
for /R %%f in (*.ts) do (
    REM Check if the file contains 'standalone: true'
    findstr /C:"standalone: true" "%%f" >nul
    if %errorlevel%==0 (
        echo Processing: %%f

        REM Use PowerShell to comment out 'standalone: true' in-place
        powershell -Command "(Get-Content '%%f') | ForEach-Object {$_ -replace 'standalone:\s*true','// standalone: true'} | Set-Content '%%f'"
    )
)

echo.
echo ✅ Done commenting out all 'standalone: true'.
pause
