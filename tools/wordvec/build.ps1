# Makes js/wordvec-data.js (what words mean: Getting Warmer, Closest Synonym) and js/rarewords-data.js (how rare words are: Rare Words).
# Needs a folder outside the repo with numberbatch-en-19.08.txt.gz (325 MB, github.com/commonsense/conceptnet-numberbatch) named nb.txt.gz
# and en_full.txt (20 MB, github.com/hermitdave/FrequencyWords, content/2018/en):   tools/wordvec/build.ps1 -Work C:\that\folder
param([string]$Work, [int]$Dims = 128, [int]$Size = 16000)
$root = (Resolve-Path "$PSScriptRoot\..\..").Path; $words = "$root\js\wordsmith-words.js"; $books = "$root\tools\wordsmith\word-frequency.txt"
Add-Type -TypeDefinition (Get-Content "$PSScriptRoot\build.cs" -Raw) -ReferencedAssemblies System.Core
if (-not (Test-Path "$Work\words.bin")) { [WordVec]::Extract("$Work\nb.txt.gz", $words, "$Work\words.bin") }
[WordVec]::Rarity($words, $books, "$Work\en_full.txt", "$root\js\rarewords-data.js")
[WordVec]::Build("$Work\words.bin", $words, $books, "$Work\en_full.txt", "$PSScriptRoot\keep.txt", "$root\js\wordvec-data.js", $Dims, $Size, "$Work\report.txt")
Get-Content "$Work\report.txt"
