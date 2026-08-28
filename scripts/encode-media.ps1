param(
  [Parameter(Mandatory = $true)] [string] $Ffmpeg,
  [string] $OutputDirectory = "public/media"
)

$ErrorActionPreference = "Stop"
$australis = Get-ChildItem -LiteralPath . -Filter "Aurora_Australis*.mp4" | Select-Object -First 1
$borealis = Get-ChildItem -LiteralPath . -Filter "Aurora_borealis*.mp4" | Select-Object -First 1

if (-not $australis -or -not $borealis) { throw "Brak jednego z dwóch filmów źródłowych." }
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null

$common = @('-an', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '18', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '24', '-g', '72', '-keyint_min', '72', '-sc_threshold', '0', '-movflags', '+faststart', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709')

& $Ffmpeg -hide_banner -y -i $borealis.FullName -filter_complex "[0:v]trim=start=0.5:end=10,setpts=PTS-STARTPTS[body];[0:v]trim=start=0:end=0.5,setpts=PTS-STARTPTS[head];[body][head]xfade=transition=fade:duration=0.5:offset=9,format=yuv420p[out]" -map '[out]' @common (Join-Path $OutputDirectory 'aurora-borealis.mp4')
if ($LASTEXITCODE -ne 0) { throw "Encode Borealis nie powiódł się." }

& $Ffmpeg -hide_banner -y -i $australis.FullName -filter_complex "[0:v]trim=start=1:end=10,setpts=PTS-STARTPTS[body];[0:v]trim=start=0:end=1,setpts=PTS-STARTPTS[head];[body][head]xfade=transition=fade:duration=1:offset=8,format=yuv420p[out]" -map '[out]' @common (Join-Path $OutputDirectory 'aurora-australis.mp4')
if ($LASTEXITCODE -ne 0) { throw "Encode Australis nie powiódł się." }

& $Ffmpeg -hide_banner -loglevel error -y -i (Join-Path $OutputDirectory 'aurora-borealis.mp4') -frames:v 1 -c:v libwebp -quality 88 (Join-Path $OutputDirectory 'aurora-borealis-poster.webp')
& $Ffmpeg -hide_banner -loglevel error -y -i (Join-Path $OutputDirectory 'aurora-australis.mp4') -frames:v 1 -c:v libwebp -quality 88 (Join-Path $OutputDirectory 'aurora-australis-poster.webp')
