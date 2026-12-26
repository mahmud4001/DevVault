$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
Add-Type -AssemblyName System.Drawing
$bitmap=[Drawing.Bitmap]::new(64,64)
$g=[Drawing.Graphics]::FromImage($bitmap)
$g.SmoothingMode='AntiAlias'
$g.FillEllipse([Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(113,88,236)),1,1,62,62)
$pen=[Drawing.Pen]::new([Drawing.Color]::White,4)
$g.DrawLines($pen,[Drawing.Point[]]@('24,21','12,32','24,43'))
$g.DrawLines($pen,[Drawing.Point[]]@('40,21','52,32','40,43'))
$g.DrawLine($pen,36,16,28,48)
$stream=[IO.File]::Create("$PSScriptRoot\app.ico")
[Drawing.Icon]::FromHandle($bitmap.GetHicon()).Save($stream)
$stream.Close()
$html=Get-Content app.html -Raw -Encoding UTF8
foreach($f in 'marked.min.js','purify.min.js','highlight.min.js','lucide.min.js','seed.js','app.js','learn.js','test.js','style.css'){
$html=$html.Replace("@@$f@@",(Get-Content $f -Raw -Encoding UTF8))
}
[IO.File]::WriteAllText("$PSScriptRoot\bundle.html",$html)
$english=Get-Content app.html -Raw -Encoding UTF8
foreach($f in 'marked.min.js','purify.min.js','highlight.min.js','lucide.min.js','seed.js','app.js','learn.js','test.js','style.css'){
$name=if($f -eq 'app.js'){'app-en.js'}elseif($f -eq 'learn.js'){'learn-en.js'}elseif($f -eq 'test.js'){'test-en.js'}else{$f}
$english=$english.Replace("@@$f@@",(Get-Content $name -Raw -Encoding UTF8))
}
$english=$english.Replace('lang="ru"','lang="en"')
[IO.File]::WriteAllText("$PSScriptRoot\bundle-en.html",$english)
$libs='sdk\lib\net462\Microsoft.Web.WebView2'
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 /win32icon:app.ico /out:..\outputs\DevVault.exe /r:sdk\lib\net462\Microsoft.Web.WebView2.Core.dll /r:sdk\lib\net462\Microsoft.Web.WebView2.WinForms.dll /resource:sdk\lib\net462\Microsoft.Web.WebView2.Core.dll,Microsoft.Web.WebView2.Core /resource:sdk\lib\net462\Microsoft.Web.WebView2.WinForms.dll,Microsoft.Web.WebView2.WinForms /resource:sdk\build\native\x64\WebView2Loader.dll,loader /resource:bundle.html,app /resource:course.json,course /resource:course-en.json,course-en /resource:bundle-en.html,app-en Main.cs
if($LASTEXITCODE){throw "Build failed"}



