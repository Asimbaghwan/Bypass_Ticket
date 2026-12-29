# Generates build/icon.ico, build/icon.icns, build/icon.png and build/icons/*.png
# from www/icons/icon-512.png for electron-builder (run on Windows PowerShell).
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$source = Join-Path $root 'www\icons\icon-512.png'
$buildDir = Join-Path $root 'build'
$iconsDir = Join-Path $buildDir 'icons'
New-Item -ItemType Directory -Force -Path $buildDir, $iconsDir | Out-Null

$sizes = @(16, 32, 48, 64, 128, 256, 512)
$pngBytes = @{}

function New-ResizedPng([string]$srcPath, [int]$size) {
  $image = [System.Drawing.Image]::FromFile($srcPath)
  try {
    $bitmap = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $graphics.Clear([System.Drawing.Color]::Transparent)
      $graphics.DrawImage($image, 0, 0, $size, $size)
    } finally {
      $graphics.Dispose()
    }
    $stream = New-Object System.IO.MemoryStream
    try {
      $bitmap.Save($stream, [System.Drawing.Imaging.ImageFormat]::Png)
      return ,$stream.ToArray()
    } finally {
      $stream.Dispose()
      $bitmap.Dispose()
    }
  } finally {
    $image.Dispose()
  }
}

foreach ($size in $sizes) {
  [byte[]]$bytes = New-ResizedPng $source $size
  $pngBytes[$size] = $bytes
  if ($size -le 256) {
    [System.IO.File]::WriteAllBytes((Join-Path $iconsDir ("{0}x{0}.png" -f $size)), $bytes)
  }
  if ($size -eq 512) {
    [System.IO.File]::WriteAllBytes((Join-Path $buildDir 'icon.png'), $bytes)
  }
  Write-Host ("generated {0}px PNG ({1} bytes)" -f $size, $bytes.Length)
}

# ICO container with PNG-compressed frames (supported by Windows Vista+ and rcedit).
$icoSizes = @(16, 32, 48, 64, 128, 256)
$icoPath = Join-Path $buildDir 'icon.ico'
$icoStream = [System.IO.File]::Open($icoPath, [System.IO.FileMode]::Create, [System.IO.FileAccess]::Write)
$writer = New-Object System.IO.BinaryWriter($icoStream)
try {
  $writer.Write([UInt16]0)            # reserved
  $writer.Write([UInt16]1)            # type: icon
  $writer.Write([UInt16]$icoSizes.Count)
  $offset = 6 + (16 * $icoSizes.Count)
  foreach ($size in $icoSizes) {
    [byte[]]$bytes = $pngBytes[$size]
    $dim = if ($size -ge 256) { [byte]0 } else { [byte]$size }
    $writer.Write($dim)               # width
    $writer.Write($dim)               # height
    $writer.Write([byte]0)            # palette colors
    $writer.Write([byte]0)            # reserved
    $writer.Write([UInt16]1)          # color planes
    $writer.Write([UInt16]32)         # bits per pixel
    $writer.Write([UInt32]$bytes.Length)
    $writer.Write([UInt32]$offset)
    $offset += $bytes.Length
  }
  foreach ($size in $icoSizes) {
    [byte[]]$bytes = $pngBytes[$size]
    $writer.Write($bytes, 0, $bytes.Length)
  }
} finally {
  $writer.Dispose()
  $icoStream.Dispose()
}
Write-Host ("wrote build/icon.ico ({0} bytes)" -f (Get-Item $icoPath).Length)

# ICNS container with PNG frames.
$icnsFrames = @(
  @{ Type = 'icp4'; Size = 16 },
  @{ Type = 'icp5'; Size = 32 },
  @{ Type = 'icp6'; Size = 64 },
  @{ Type = 'ic07'; Size = 128 },
  @{ Type = 'ic08'; Size = 256 },
  @{ Type = 'ic09'; Size = 512 }
)
$icnsPath = Join-Path $buildDir 'icon.icns'
$icnsStream = [System.IO.File]::Open($icnsPath, [System.IO.FileMode]::Create, [System.IO.FileAccess]::Write)
$icnsWriter = New-Object System.IO.BinaryWriter($icnsStream)
try {
  $total = 8
  foreach ($frame in $icnsFrames) { $total += 8 + $pngBytes[$frame.Size].Length }
  $icnsWriter.Write([System.Text.Encoding]::ASCII.GetBytes('icns'))
  $icnsWriter.Write([UInt32]$total)
  foreach ($frame in $icnsFrames) {
    [byte[]]$bytes = $pngBytes[$frame.Size]
    $icnsWriter.Write([System.Text.Encoding]::ASCII.GetBytes($frame.Type))
    $icnsWriter.Write([UInt32](8 + $bytes.Length))
    $icnsWriter.Write($bytes, 0, $bytes.Length)
  }
} finally {
  $icnsWriter.Dispose()
  $icnsStream.Dispose()
}
Write-Host ("wrote build/icon.icns ({0} bytes)" -f (Get-Item $icnsPath).Length)
