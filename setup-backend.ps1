# ===============================
#  EKKSAATH BACKEND SETUP SCRIPT
# ===============================

Write-Host "🚀 Setting up Ekksaath Backend folder structure..."

# -------------------
# Root and SRC folders
# -------------------
$root = "C:\Users\Aastha Sharma\Desktop\Ekksaath-app-backend"
$src = "$root\src"
New-Item -ItemType Directory -Force -Path $src | Out-Null

# -------------------
# CONFIG FILES
# -------------------
$configPath = "$src\modules"
New-Item -ItemType Directory -Force -Path $configPath | Out-Null

$configFiles = @("database.js","redis.js","s3.js","env.js")
foreach ($file in $configFiles) {
    New-Item -ItemType File -Force -Path "$configPath\$file" | Out-Null
}

# -------------------
# MIDDLEWARES
# -------------------
$middlewaresPath = "$src\middlewares"
New-Item -ItemType Directory -Force -Path $middlewaresPath | Out-Null

$middlewares = @("auth.js","validation.js","errorHandler.js","rateLimiter.js","upload.js")
foreach ($file in $middlewares) {
    New-Item -ItemType File -Force -Path "$middlewaresPath\$file" | Out-Null
}

# -------------------
# SHARED (utils, constants, helpers)
# -------------------
$sharedPath = "$src\shared"
New-Item -ItemType Directory -Force -Path $sharedPath | Out-Null

$sharedDirs = @("utils","constants","helpers")
foreach ($dir in $sharedDirs) {
    New-Item -ItemType Directory -Force -Path "$sharedPath\$dir" | Out-Null
}

$utilsPath = "$sharedPath\utils"
$utilsFiles = @("jwt.js","otp.js","email.js","sms.js","notification.js")
foreach ($file in $utilsFiles) {
    New-Item -ItemType File -Force -Path "$utilsPath\$file" | Out-Null
}

# -------------------
# MODULES
# -------------------
$modules = @("auth","food","cab","doctor","lab","medicine","hotel","homeServices","travel","admin","payment")

foreach ($m in $modules) {
    $modulePath = "$src\modules\$m"
    New-Item -ItemType Directory -Force -Path $modulePath | Out-Null

    foreach ($sub in @("controllers","services","models","validators")) {
        New-Item -ItemType Directory -Force -Path "$modulePath\$sub" | Out-Null
    }

    New-Item -ItemType File -Force -Path "$modulePath\routes.js" | Out-Null
}

# -------------------
# APP & SERVER FILES
# -------------------
New-Item -ItemType File -Force -Path "$src\app.js" | Out-Null
New-Item -ItemType File -Force -Path "$src\server.js" | Out-Null

# -------------------
# ROOT FILES
# -------------------
$rootFiles = @(".env",".env.example",".gitignore","README.md")
foreach ($file in $rootFiles) {
    New-Item -ItemType File -Force -Path "$root\$file" | Out-Null
}

Write-Host "✅ Folder structure created successfully!"

# -------------------
# NPM INITIALIZATION
# -------------------
Write-Host "📦 Initializing npm..."
if (-Not (Test-Path "$root\package.json")) {
    Set-Location $root
    npm init -y
}

# -------------------
# INSTALL DEPENDENCIES
# -------------------
Write-Host "📦 Installing main dependencies..."
npm install express dotenv mongoose redis multer joi jsonwebtoken bcryptjs aws-sdk cors helmet morgan rate-limiter-flexible

Write-Host "🧩 Installing dev dependencies..."
npm install --save-dev nodemon jest supertest eslint

Write-Host "`n🎉 Ekksaath Backend setup completed successfully!"
