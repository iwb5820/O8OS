# Run from PowerShell 7 in the repository.
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    $json = Get-Content examples/divider/metadata.json -Raw -Encoding utf8
    if (-not (Test-Json -Json $json -SchemaFile specs/hardware.schema.json)) { throw 'Invalid metadata' }
    $block = $json | ConvertFrom-Json
    $markdown = Get-Content examples/divider/HARDWARE.md -Raw -Encoding utf8
    foreach ($token in @($block.id,$block.version,$block.formula)) {
        if (-not $markdown.Contains($token)) { throw "Missing in Markdown: $token" }
    }
    $units = @{}
    foreach ($p in $block.parameters) {
        if ($units.ContainsKey($p.key)) { throw "Duplicate: $($p.key)" }
        $units[$p.key] = $p.unit
    }
    foreach ($key in 'R1','R2','RL','Vin','Vout') {
        $expected = if ($key.StartsWith('R')) { 'Ω' } else { 'V' }
        if ($units[$key] -ne $expected) { throw "Invalid unit: $key" }
    }
    $modes = @{}
    foreach ($case in $block.cases) {
        $v = $case.inputs
        if (($v.psobject.Properties.Name | Sort-Object) -join ',' -cne 'R1,R2,RL,Vin') { throw 'Unexpected inputs' }
        if ($null -eq $v.Vin -or $v.R1 -le 0 -or $v.R2 -le 0 -or $case.output.key -cne 'Vout') { throw 'Invalid input or output' }
        $g = 1.0 / $v.R2
        if ($null -ne $v.RL) {
            if ($v.RL -le 0) { throw 'Invalid RL' }
            $g += 1.0 / $v.RL
            $modes.loaded = 1
        } else { $modes.open = 1 }
        $out = $v.Vin / (1.0 + $v.R1 * $g)
        if ([Math]::Abs($out - $case.output.value) -gt $case.output.tolerance) { throw $case.label }
        Write-Output "$($case.label) $out V"
    }
    if ($modes.Count -ne 2) { throw 'Missing load case' }
    $pages = @(Get-ChildItem -File -Filter *.md) + @(Get-ChildItem -Path docs,specs,examples,templates -File -Recurse -Filter *.md)
    foreach ($page in $pages) {
        foreach ($match in [regex]::Matches([IO.File]::ReadAllText($page.FullName),'\]\(([^)]+)\)')) {
            $target = $match.Groups[1].Value.Split('#')[0]
            if ($target -and $target -notmatch '^https?://' -and -not (Test-Path -LiteralPath (Join-Path $page.DirectoryName $target))) { throw "$page -> $target" }
        }
    }
    Write-Output "OK: schema, divider, local links in $($pages.Count) documents"
} finally { Pop-Location }
