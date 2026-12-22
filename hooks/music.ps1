param([string]$Action = 'watch', [int]$Owner = 0)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
Add-Type -AssemblyName System.Runtime.WindowsRuntime, System.Drawing
$null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.IRandomAccessStreamWithContentType, Windows.Storage.Streams, ContentType = WindowsRuntime]
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
} | Select-Object -First 1
$asStream = [System.IO.WindowsRuntimeStreamExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsStreamForRead' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IInputStream'
} | Select-Object -First 1
function Wait-Operation($operation, [type]$type) {
  $task = $asTask.MakeGenericMethod($type).Invoke($null, @($operation))
  if (-not $task.Wait(3000)) { throw 'timeout' }
  $task.Result
}
$managerType = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]
$manager = Wait-Operation ($managerType::RequestAsync()) $managerType
function Get-Playing {
  foreach ($s in $manager.GetSessions()) { if ("$($s.GetPlaybackInfo().PlaybackStatus)" -eq 'Playing') { return $s } }
  $manager.GetCurrentSession()
}

if ($Action -ne 'watch') {
  $session = Get-Playing
  if ($null -eq $session) { exit 1 }
  $operation = switch ($Action) {
    'toggle' { $session.TryTogglePlayPauseAsync() }
    'next' { $session.TrySkipNextAsync() }
    'previous' { $session.TrySkipPreviousAsync() }
  }
  if (Wait-Operation $operation ([bool])) { exit 0 } else { exit 1 }
}

function Get-Cover($reference) {
  if ($null -eq $reference) { return '' }
  try {
    $source = Wait-Operation ($reference.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
    $stream = $asStream.Invoke($null, @($source))
    $image = [System.Drawing.Image]::FromStream($stream)
    $side = [Math]::Min($image.Width, $image.Height)
    $small = New-Object System.Drawing.Bitmap 104, 104
    $canvas = [System.Drawing.Graphics]::FromImage($small)
    $canvas.InterpolationMode = 'HighQualityBicubic'
    $crop = New-Object System.Drawing.Rectangle ([int](($image.Width - $side) / 2)), ([int](($image.Height - $side) / 2)), $side, $side
    $canvas.DrawImage($image, (New-Object System.Drawing.Rectangle 0, 0, 104, 104), $crop, 'Pixel')
    $out = New-Object System.IO.MemoryStream
    $small.Save($out, [System.Drawing.Imaging.ImageFormat]::Jpeg)
    $canvas.Dispose(); $small.Dispose(); $image.Dispose(); $stream.Dispose()
    [Convert]::ToBase64String($out.ToArray())
  } catch { '' }
}
function Write-Line($value) { [Console]::Out.WriteLine((ConvertTo-Json $value -Compress)); [Console]::Out.Flush() }

$last = ''; $sent = [DateTime]::MinValue; $track = ''; $cover = ''; $coverTries = 0
$end = [DateTime]::Now.AddMinutes(10)
while ([DateTime]::Now -lt $end) {
  if ($Owner -and -not (Get-Process -Id $Owner -ErrorAction SilentlyContinue)) { exit }
  try {
    $session = Get-Playing
    if ($null -eq $session) { $state = @{ none = $true }; $key = 'none' }
    else {
      $media = Wait-Operation ($session.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
      $info = $session.GetPlaybackInfo(); $time = $session.GetTimelineProperties()
      $id = "$($session.SourceAppUserModelId)|$($media.Title)|$($media.Artist)"
      $state = @{
        id = $id; title = "$($media.Title)"; artist = "$($media.Artist)"; album = "$($media.AlbumTitle)"; app = "$($session.SourceAppUserModelId)"
        playing = "$($info.PlaybackStatus)" -eq 'Playing'; position = [long]$time.Position.TotalMilliseconds; at = $time.LastUpdatedTime.ToUnixTimeMilliseconds()
        length = [long]($time.EndTime - $time.StartTime).TotalMilliseconds; next = $info.Controls.IsNextEnabled; previous = $info.Controls.IsPreviousEnabled
      }
      $key = "$id|$($state.playing)|$($state.position)|$($state.length)|$($state.next)|$($state.previous)"
      if ($id -ne $track) { $track = $id; $cover = $null; $coverTries = 0 }
      if ($coverTries -lt 5) {
        $coverTries++
        $jpeg = Get-Cover $media.Thumbnail
        if ($jpeg -ne $cover) { $cover = $jpeg; Write-Line @{ cover = $id; jpeg = $jpeg } }
      }
    }
    if ($key -ne $last -or ([DateTime]::Now - $sent).TotalSeconds -ge 10) { Write-Line $state; $last = $key; $sent = [DateTime]::Now }
  } catch {
  }
  Start-Sleep -Milliseconds 1000
}
