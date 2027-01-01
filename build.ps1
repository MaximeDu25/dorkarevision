param(
  [string]$Sdk="$env:USERPROFILE\AppData\Local\Android\Sdk",
  [string]$Java="java.exe",
  [string]$Compiler="javac.exe",
  [string]$SigningDir=(Join-Path $PSScriptRoot '..\..\work\sign'),
  [string]$Build=(Join-Path $PSScriptRoot '..\..\work\apk'),
  [string]$Output=(Join-Path $PSScriptRoot '..\Orangerie-2712.apk')
)
$ErrorActionPreference='Stop'
function Invoke-BuildTool([string]$exe,[string[]]$parameters){
    & $exe @parameters
    if($LASTEXITCODE -ne 0){throw "Échec de $exe ($LASTEXITCODE)"}
}
$tools="$Sdk\build-tools\35.0.1"
$android="$Sdk\platforms\android-35\android.jar"
$b=Join-Path $Build ([guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force "$b\classes","$b\dex",$SigningDir | Out-Null
# Le WebView sans permission Internet peut écarter une image HTTPS avant l’intercepteur.
# Incorporer les médias binaires au paquet local sans accès réseau.
$web=Join-Path $b 'web'
New-Item -ItemType Directory -Force $web | Out-Null
Get-ChildItem "$PSScriptRoot\assets" -File | Where-Object Extension -NE '.mp3' | Copy-Item -Destination $web
$media=@{}
Get-ChildItem "$PSScriptRoot\assets\art" -Filter '*.webp' | ForEach-Object {
  $media[$_.BaseName]='data:image/webp;base64,'+[Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName))
}
foreach($track in @('rome','seville')){
    $media[$track]='data:audio/mpeg;base64,'+[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PSScriptRoot\assets\$track.mp3"))
}
$media['song']='data:audio/mpeg;base64,'+[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PSScriptRoot\assets\foyer.mp3"))
$enc=New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText("$web\media.js",'window.media='+($media | ConvertTo-Json -Compress)+';',$enc)
$html=[IO.File]::ReadAllText("$web\index.html").Replace(' src="foyer.mp3"','').Replace('<script src="books.js">','<script src="media.js"></script><script src="books.js">')
[IO.File]::WriteAllText("$web\index.html",$html,$enc)
Invoke-BuildTool "$tools\aapt2.exe" @('compile','--dir',"$PSScriptRoot\res",'-o',"$b\res.zip")
Invoke-BuildTool "$tools\aapt2.exe" @('link','-o',"$b\app.apk",'-I',$android,'--manifest',"$PSScriptRoot\AndroidManifest.xml",'-A',$web,'-0','mp3',"$b\res.zip")
Invoke-BuildTool $Compiler @('-encoding','UTF-8','-source','8','-target','8','-bootclasspath',"$tools\core-lambda-stubs.jar;$android",'-d',"$b\classes","$PSScriptRoot\src\Cinema.java")
$classes=Get-ChildItem "$b\classes" -Recurse -Filter '*.class' | Select-Object -ExpandProperty FullName
Invoke-BuildTool $Java (@('-Xmx384m','-cp',"$tools\lib\d8.jar",'com.android.tools.r8.D8','--min-api','26','--lib',$android,'--output',"$b\dex")+$classes)
Add-Type -AssemblyName System.IO.Compression.FileSystem
$apk=[System.IO.Compression.ZipFile]::Open("$b\app.apk","Update")
try{[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($apk,"$b\dex\classes.dex","classes.dex") | Out-Null} finally{$apk.Dispose()}
Invoke-BuildTool "$tools\zipalign.exe" @('-f','-p','4',"$b\app.apk","$b\aligned.apk")
$key=Join-Path $SigningDir 'cinema.jks'
$pwdFile=Join-Path $SigningDir 'local.secret'
if(!(Test-Path -LiteralPath $key)){
    if(Test-Path -LiteralPath $pwdFile){throw 'Keystore manquant. Vérifier la clé de signature.'}
    $bytes=New-Object byte[] 32
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    [IO.File]::WriteAllText($pwdFile,[Convert]::ToBase64String($bytes))
    Invoke-BuildTool 'keytool.exe' @('-genkeypair','-keystore',$key,'-storetype','JKS','-alias','orangerie','-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=Orangerie 2712','-storepass:file',$pwdFile,'-keypass:file',$pwdFile)
}
$signer="$tools\lib\apksigner.jar"
Invoke-BuildTool $Java @('-jar',$signer,'sign','--ks',$key,'--ks-pass',"file:$pwdFile",'--v4-signing-enabled','false','--out',$Output,"$b\aligned.apk")
Invoke-BuildTool $Java @('-jar',$signer,'verify','--verbose',$Output)
Invoke-BuildTool "$tools\zipalign.exe" @('-c','4',$Output)
Get-FileHash -LiteralPath $Output
