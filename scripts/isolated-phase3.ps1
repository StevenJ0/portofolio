param([switch]$Install)
$ErrorActionPreference = 'Stop'
$workspace = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$tempRoot = (Resolve-Path $env:TEMP).Path
function Assert-NoReparse([string]$path) {
  $item = Get-Item -LiteralPath $path -Force
  while ($null -ne $item) {
    if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { throw "Reparse point refused: $($item.FullName)" }
    $item = $item.Parent
  }
}
Assert-NoReparse $workspace
Assert-NoReparse $tempRoot
$target = Join-Path $tempRoot ('portfolio-isolated-' + [guid]::NewGuid().ToString('N'))
if ($target.StartsWith($workspace + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase) -or $workspace.StartsWith($target + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'Workspaces overlap' }
New-Item -ItemType Directory -Path $target | Out-Null
Assert-NoReparse $target
foreach ($name in @('src','public','scripts')) {
  $source = Join-Path $workspace $name
  Assert-NoReparse $source
  $links = Get-ChildItem -LiteralPath $source -Force -Recurse | Where-Object { ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0 }
  if ($links) { throw "Source contains reparse point: $name" }
  Copy-Item -LiteralPath $source -Destination $target -Recurse
}
foreach ($name in @('package.json','package-lock.json','next.config.mjs','tsconfig.json','tailwind.config.ts','postcss.config.mjs','eslint.config.mjs')) { Copy-Item -LiteralPath (Join-Path $workspace $name) -Destination $target }
$registryPath = Join-Path $target 'src/content/projects.ts'
$registry = Get-Content -LiteralPath $registryPath -Raw -Encoding utf8
$insert = @'
export const projects: readonly Project[] = [
  { slug: 'phase3-fixture', title: 'Synthetic article for route testing', status: 'published', summary: 'Synthetic description for isolated route verification.', year: 2025, featuredOrder: 5, article: 'src/content/articles/phase3-fixture.mdx' },
  { slug: 'sample-index', title: 'Second synthetic example', status: 'published', summary: 'Another isolated example.', year: 2024, featuredOrder: 6, article: 'src/content/articles/sample-index.mdx' },
'@
$needle = 'export const projects: readonly Project[] = ['
if (-not $registry.Contains($needle)) { throw 'Registry format changed; refusing to proceed' }
Set-Content -LiteralPath $registryPath -Value $registry.Replace($needle, $insert) -Encoding utf8
Write-Output "Isolated workspace: $target"
if (-not $Install) { Write-Output 'Setup only. Run with -Install to install and build. No cleanup performed.'; exit 0 }
Assert-NoReparse $target
if (Test-Path -LiteralPath (Join-Path $target 'node_modules')) { throw 'Unexpected existing node_modules' }
Push-Location $target
try {
  $env:SITE_ORIGIN = 'http://127.0.0.1:3215'
  Remove-Item Env:NODE_OPTIONS -ErrorAction SilentlyContinue
  npm.cmd ci --ignore-scripts
  if ($LASTEXITCODE -ne 0) { throw 'Isolated npm ci failed' }
  Assert-NoReparse (Join-Path $target 'node_modules')
  npm.cmd run build
  if ($LASTEXITCODE -ne 0) { throw 'Isolated build failed' }
} finally { Pop-Location }
Write-Output 'No automatic cleanup. Inspect and remove this temporary directory manually only after verifying resolved path and reparse points.'
