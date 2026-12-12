# Tiny local web server for previewing ThinkLab Arcade before publishing (http://127.0.0.1:8765/)
param([int]$Port = 8765)
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css'; '.js'='text/javascript'; '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml'; '.xml'='application/xml'; '.txt'='text/plain'; '.json'='application/json'; '.ico'='image/x-icon'; '.mp4'='video/mp4'; '.webp'='image/webp' }
$l = [System.Net.HttpListener]::new()
$l.Prefixes.Add("http://127.0.0.1:$Port/")
$l.Start()
Write-Host "Serving $root on http://127.0.0.1:$Port/"
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    if ($c.Request.HttpMethod -eq 'POST' -and $c.Request.Url.AbsolutePath -eq '/__save') {
      # lets a preview page save a rendered image (e.g. a homepage card) into the git-ignored .preview folder (scratch space)
      $name = [System.IO.Path]::GetFileName($c.Request.QueryString['name'])
      $dir = Join-Path $root '.preview'; New-Item -ItemType Directory -Force $dir | Out-Null
      $fs = [System.IO.File]::Create((Join-Path $dir $name)); $c.Request.InputStream.CopyTo($fs); $fs.Close()
      $c.Response.StatusCode = 200; $c.Response.Close(); continue
    }
    $rel = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'))
    if ($rel -eq '') { $rel = 'index.html' }
    $path = [System.IO.Path]::GetFullPath((Join-Path $root $rel))
    if ($path.StartsWith($root) -and (Test-Path $path -PathType Leaf)) {
      $bytes = [System.IO.File]::ReadAllBytes($path)
      $ext = [System.IO.Path]::GetExtension($path).ToLower()
      $c.Response.ContentType = if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' }
      $c.Response.Headers.Add('Cache-Control', 'no-store')
      $c.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch { $c.Response.StatusCode = 500 }
  $c.Response.Close()
}
