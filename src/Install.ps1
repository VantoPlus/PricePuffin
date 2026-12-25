# Copyright (c) 2026 VantoPlus. SPDX-License-Identifier: MIT
#requires -Version 5.1
#requires -RunAsAdministrator
$ErrorActionPreference='Stop'
if(![Environment]::Is64BitProcess){throw 'Run Install.cmd as administrator from 64-bit File Explorer.'}
$task='PricePuffin'
$root="$env:ProgramFiles\PricePuffin"
$jobs=@(Get-ScheduledTask -TaskPath '\' -ErrorAction Stop | Where-Object { $_.TaskName -eq $task })
$node="$root\node.exe"
$argument='"'+$root+'\monitor.js"'
$marker="$root\.PricePuffin-0.9.1"
Write-Host "PricePuffin 0.9.1    Folder  $root    Task  $task"
$statusPath="$root\data\status.json"
$files=@('node.exe','NODE-LICENSE.txt','monitor.js','privacy.js','scanner.js','logic.js','telegram.js','pair.js','network.js','traffic.js','pages.js','i18n.js','languages.gz','README.md','LICENSE','tables.js','tables.pyz','node_modules')


function Show-PricePuffinStatus($job,[datetime]$since){
 Write-Host "Task  $task  $($job.State)    Logs  $root\data"
 $ok=$false
 if(Test-Path -LiteralPath $statusPath -PathType Leaf){
  $file=Get-Item -LiteralPath $statusPath
  $age=([datetime]::UtcNow-$file.LastWriteTimeUtc).TotalSeconds
  $fresh=($age -ge 0 -and $age -le 180 -and $file.LastWriteTimeUtc -ge $since)
  Write-Host "Last status update  $($file.LastWriteTime)"
  if(!$fresh){Write-Warning 'No recent status report. Check the scheduled task and the log.'}
  try{
   $s=Get-Content -LiteralPath $statusPath -Encoding UTF8 -Raw | ConvertFrom-Json
   Write-Host "Report  $($s.at)    Paused  $($s.paused)    Messages queued  $($s.queue)"
   Write-Host "Service healthy  $($s.ok)    Telegram delivery confirmed  $($s.verified)"
   $pending=$s.pending
   if($null -ne $pending){Write-Host "Pages awaiting their first check  $pending"}
   $ok=($fresh -and $job.State -eq 'Running' -and $s.ok -eq $true -and $s.verified -eq $true -and $s.queue -eq 0 -and $pending -eq 0 -and ($s.empty -or !$s.paused))
  }catch{Write-Warning 'Could not read the status report.'}
 }else{Write-Warning 'No status report yet. Check whether the scheduled task has started.'}
 if(!$ok){Write-Warning 'Could not verify monitoring. Run Install.cmd as administrator to check again.';exit 1}
 Write-Host 'PASS  PricePuffin is running. Telegram delivery confirmed.' -ForegroundColor Green
}

$existing=$jobs | Where-Object { $_.TaskName -eq $task }
$owned=$false
$previous="$root\.PricePuffin-0.9.0"
$upgrade=$false
if(Test-Path -LiteralPath $root){
 $dir=Get-Item -LiteralPath $root -Force
 if(!$dir.PSIsContainer -or ($dir.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw "Invalid installation path $root"}
 $owned=((Test-Path -LiteralPath $marker -PathType Leaf) -and (Get-Content -LiteralPath $marker -Raw) -ceq 'PricePuffin 0.9.1')
 $upgrade=(!$owned -and !(Test-Path -LiteralPath $marker) -and (Test-Path -LiteralPath $previous -PathType Leaf) -and (Get-Content -LiteralPath $previous -Raw) -ceq 'PricePuffin 0.9.0')
 if(!$owned -and !$upgrade -and (Get-ChildItem -LiteralPath $root -Force | Select-Object -First 1)){throw "Another installation or unrelated files were found in $root. No files were replaced."}
 foreach($entry in (Get-ChildItem -LiteralPath $root -Force)){
  if($entry.Attributes -band [IO.FileAttributes]::ReparsePoint){throw "Unexpected link in $root"}
 }
}
if($existing){
 $a=$existing.Actions
 if((!$owned -and !$upgrade) -or @($a).Count -ne 1 -or $a[0].Execute -ne $node -or $a[0].Arguments -ne $argument -or $a[0].WorkingDirectory -ne $root){
  throw 'The existing scheduled task belongs to another installation. No changes were made.'
 }
 if(!$upgrade){Show-PricePuffinStatus $existing ([datetime]::MinValue);exit 0}
}
foreach($file in ($files+'config.json')){
 if(!(Test-Path -LiteralPath "$PSScriptRoot\$file")){throw "Missing file $file. Extract the entire archive."}
}
$nodeHash='48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e'
function Assert-Node([string]$Path){
 if((Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash -ne $nodeHash){throw 'Invalid portable Node.js executable.'}
}
Assert-Node "$PSScriptRoot\node.exe"
$runtimeZip=Join-Path $PSScriptRoot 'python-runtime.zip'
if((Get-FileHash -LiteralPath $runtimeZip -Algorithm SHA256).Hash -ne '52b9775fe08eb7344068fb2ea161482cd78fdccbbe921603271cd60aaaec5964'){
 throw 'Invalid embedded Python archive. Extract the complete installation kit again.'
}
function Install-TableRuntime([string]$Destination){
 $dir=Join-Path $Destination 'runtime314'
 Expand-Archive -LiteralPath $runtimeZip -DestinationPath $dir -Force
 Add-Content -LiteralPath "$dir\python314._pth" -Encoding ASCII -Value '..\tables.pyz'
 Assert-Node "$Destination\node.exe"
 & "$Destination\node.exe" "$Destination\tables.js" --self-test "$PSScriptRoot\fixtures"
 if($LASTEXITCODE){throw 'Embedded XLS/XLSX reader check failed.'}
}
$major=& "$PSScriptRoot\node.exe" -p 'parseInt(process.versions.node,10)'
if($LASTEXITCODE -or [int]$major -lt 22){throw 'Node.js 22 or later is required.'}
$browserPath=$null
foreach($app in 'Google\Chrome\Application\chrome.exe','Microsoft\Edge\Application\msedge.exe'){
 foreach($path in $env:ProgramFiles,${env:ProgramFiles(x86)}){
  if($path -and (Test-Path -LiteralPath "$path\$app" -PathType Leaf)){
   $browserPath="$path\$app"
   break
  }
 }
 if($browserPath){break}
}
if(!$browserPath){throw 'Install Google Chrome or Microsoft Edge for all users on this computer.'}
Write-Host "Node.js $major    Browser  $browserPath"
if($upgrade){
 if(!$existing -or $existing.State -ne 'Running'){throw 'Start the existing PricePuffin task before upgrading.'}
 Assert-Node $node
 $patch=@('monitor.js','privacy.js','logic.js','pages.js','telegram.js','scanner.js','languages.gz','README.md')
 $backup=Join-Path $env:ProgramFiles ('PricePuffin-Backup-'+[guid]::NewGuid().ToString('N'))
 [void](New-Item -ItemType Directory -Path $backup)
 & icacls.exe $backup /inheritance:r /grant:r '*S-1-5-32-544:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F' | Out-Null
 if($LASTEXITCODE){throw 'Could not protect backup.'}
 Write-Host "Updating 0.9.0 to 0.9.1. Private backup at $backup"
 function Stop-PricePuffin {
  Disable-ScheduledTask -TaskName $task -TaskPath '\' | Out-Null
  Stop-ScheduledTask -TaskName $task -TaskPath '\'
  for($i=0;$i -lt 30;$i++){
   Start-Sleep -Milliseconds 500
   if((Get-ScheduledTask -TaskName $task -TaskPath '\').State -ne 'Running' -and
      !(Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.ExecutablePath -eq $node })){return}
  }
  throw 'PricePuffin is still running.'
 }
 function Start-PricePuffin {
  Enable-ScheduledTask -TaskName $task -TaskPath '\' | Out-Null
  Start-ScheduledTask -TaskName $task -TaskPath '\'
 }
 $changed=$false
 try{
  Stop-PricePuffin
  [void](New-Item -ItemType Directory -Path "$backup\data")
  foreach($f in ($patch+@('config.json','data\prices.json'))){
   if((Get-Item -LiteralPath "$root\$f" -Force).Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Unexpected link.'}
   Copy-Item -LiteralPath "$root\$f" -Destination "$backup\$f"
   if((Get-FileHash -LiteralPath "$root\$f").Hash -ne (Get-FileHash -LiteralPath "$backup\$f").Hash){throw 'Backup verification failed.'}
  }
  $changed=$true
  foreach($f in $patch){
   Copy-Item -LiteralPath "$PSScriptRoot\$f" -Destination "$root\$f" -Force
   if((Get-FileHash -LiteralPath "$root\$f").Hash -ne (Get-FileHash -LiteralPath "$PSScriptRoot\$f").Hash){throw 'Copy failed.'}
  }
  $started=[datetime]::UtcNow
  Start-PricePuffin
  $ready=$false
  for($i=0;$i -lt 60;$i++){
   Start-Sleep -Seconds 2
   if(!(Test-Path -LiteralPath $statusPath -PathType Leaf)){continue}
   if((Get-Item -LiteralPath $statusPath).LastWriteTimeUtc -lt $started){continue}
   try{$health=Get-Content -LiteralPath $statusPath -Encoding UTF8 -Raw | ConvertFrom-Json}catch{continue}
   if($health.version -eq '0.9.1' -and $health.menuReady -and (Get-ScheduledTask -TaskName $task -TaskPath '\').State -eq 'Running'){$ready=$true;break}
  }
  if(!$ready){throw 'No fresh 0.9.1 report with Telegram menu.'}
  Set-Content -LiteralPath $marker -Value 'PricePuffin 0.9.1' -Encoding ASCII -NoNewline
  Remove-Item -LiteralPath $previous -Force
  Write-Host "PASS 0.9.1 running. Telegram menu ready. Monitoring healthy $($health.ok)"
 }catch{
  $failure=$_
  if($changed){
   Stop-PricePuffin
   foreach($f in $patch){Copy-Item -LiteralPath "$backup\$f" -Destination "$root\$f" -Force}
   if(Test-Path -LiteralPath $marker){Remove-Item -LiteralPath $marker -Force}
  }
  Start-PricePuffin
  throw $failure
 }
 exit 0
}
 if(!(Test-Path -LiteralPath $root)){New-Item -ItemType Directory -Path $root | Out-Null}
 & icacls.exe $root /inheritance:r /grant:r '*S-1-5-32-544:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F' '*S-1-5-19:(OI)(CI)RX' | Out-Null
 if($LASTEXITCODE){throw 'Could not set permissions on the installation folder.'}
 if(!$owned){Set-Content -LiteralPath $marker -Value 'PricePuffin 0.9.1' -Encoding ASCII -NoNewline}
 foreach($file in ($files)){Copy-Item -LiteralPath "$PSScriptRoot\$file" -Destination $root -Recurse -Force}
 Install-TableRuntime $root
 Set-Location -LiteralPath $root
 New-Item -ItemType Directory -Path "$root\data" -Force | Out-Null
 & icacls.exe "$root\data" /grant:r '*S-1-5-19:(OI)(CI)M' | Out-Null
 if($LASTEXITCODE){throw 'Could not set permissions on the data folder.'}
 if(!(Test-Path -LiteralPath "$root\config.json")){
  $cfg=Get-Content -LiteralPath "$PSScriptRoot\config.json" -Raw -Encoding UTF8 | ConvertFrom-Json
  $zone=& $node -p "require('./logic').systemZone()"
  if($LASTEXITCODE -or !$zone){throw 'Could not initialize time zone.'}
  Write-Host "Windows time zone: $((Get-TimeZone).Id)  |  PricePuffin: $zone"
  while($true){
   $choice=(Read-Host 'Enter to accept, or type a zone (IANA name or UTC offset)').Trim()
   if(!$choice){break}
   $valid=& $node -p "require('./logic').zoneName(process.argv[1]) || ''" -- $choice
   if($LASTEXITCODE){throw 'Time zone validation failed.'}
   if($valid){$zone=$valid;break}
   Write-Warning 'Invalid time zone. Try again.'
  }
  Write-Host "Selected time zone: $zone"
  $cfg | Add-Member -NotePropertyName initialZone -NotePropertyValue $zone -Force
  $cfg.telegram.PSObject.Properties.Remove('token')
  $cfg.telegram.PSObject.Properties.Remove('chat_id')
  $browser=[IO.Path]::GetFileNameWithoutExtension($browserPath)
  $cfg | Add-Member -NotePropertyName browser -NotePropertyValue $browser -Force
  $cfg | Add-Member -NotePropertyName executablePath -NotePropertyValue $browserPath -Force
  $cfg | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath "$root\base.json" -Encoding UTF8
  Add-Type -AssemblyName System.Windows.Forms
  $form=New-Object System.Windows.Forms.Form
  try{
   $form.Text='PricePuffin 0.9.1 - VantoPlus'
   $form.StartPosition='CenterScreen'
   $form.ClientSize=[Drawing.Size]::new(610,125)
   $form.FormBorderStyle='FixedDialog'
   $form.MaximizeBox=$false
   $label=New-Object System.Windows.Forms.Label
   $label.SetBounds(14,12,580,24)
   $label.Text='Telegram bot token. Paste with Ctrl+V. Do not share this window.'
   $box=New-Object System.Windows.Forms.TextBox
   $box.UseSystemPasswordChar=$true
   $box.SetBounds(14,40,580,25)
   $paste=New-Object System.Windows.Forms.Button
   $paste.Text='Paste'
   $paste.SetBounds(14,78,100,30)
   $paste.Add_Click({$box.SelectAll(); $box.Paste(); $box.Focus() | Out-Null})
   $ok=New-Object System.Windows.Forms.Button
   $ok.Text='OK'
   $ok.SetBounds(380,78,100,30)
   $ok.Add_Click({
    if($box.Text.Trim() -match '^\d+:[A-Za-z0-9_-]+$'){
     $form.DialogResult=[Windows.Forms.DialogResult]::OK
    }else{$label.Text='Check the token format and paste the entire token from BotFather.'}
   })
   $cancel=New-Object System.Windows.Forms.Button
   $cancel.Text='Cancel'
   $cancel.SetBounds(494,78,100,30)
   $cancel.DialogResult=[Windows.Forms.DialogResult]::Cancel
   $form.Controls.AddRange([Windows.Forms.Control[]]@($label,$box,$paste,$ok,$cancel))
   $form.AcceptButton=$ok
   $form.CancelButton=$cancel
   $form.ActiveControl=$box
   if($form.ShowDialog() -ne [Windows.Forms.DialogResult]::OK){throw 'Setup cancelled.'}
   $env:PRICEPUFFIN_TOKEN=$box.Text.Trim()
   $box.Clear()
   $form.Hide()
   & $node "$root\pair.js"
   if($LASTEXITCODE -or !(Test-Path -LiteralPath "$root\config.json" -PathType Leaf)){throw 'Could not link the chat. Run Install.cmd again.'}
  }finally{
   $env:PRICEPUFFIN_TOKEN=$null
   $form.Dispose()
  }
 }else{
  & $node "$root\privacy.js" --migrate
  if($LASTEXITCODE){throw 'Could not protect Telegram configuration.'}
  Write-Host 'Resuming setup with the existing Telegram chat.'}
 
 $action=New-ScheduledTaskAction -Execute $node -Argument $argument -WorkingDirectory $root
 $principal=New-ScheduledTaskPrincipal -UserId 'S-1-5-19' -LogonType ServiceAccount
 $repeat=New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 1)
 $settings=New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit ([timespan]::Zero)
 $before=[datetime]::UtcNow
 Register-ScheduledTask -TaskName $task -TaskPath '\' -Action $action -Principal $principal -Settings $settings -Trigger @($repeat,(New-ScheduledTaskTrigger -AtStartup)) | Out-Null
Start-ScheduledTask -TaskName $task -TaskPath '\'
Write-Host 'Waiting up to three minutes for the PricePuffin status report...'
for($i=0;$i -lt 90;$i++){
 Start-Sleep -Seconds 2
 if((Test-Path -LiteralPath $statusPath -PathType Leaf) -and (Get-Item -LiteralPath $statusPath).LastWriteTimeUtc -ge $before){
  try{$report=Get-Content -LiteralPath $statusPath -Raw -Encoding UTF8 | ConvertFrom-Json}catch{continue}
  if($report.empty -and !$report.verified){continue}
  if(!$report.pending -or $report.paused){break}
 }
}
Show-PricePuffinStatus (Get-ScheduledTask -TaskName $task -TaskPath '\') $before
