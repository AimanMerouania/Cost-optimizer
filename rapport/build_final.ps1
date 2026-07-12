# Script de fusion du rapport final avec les enrichissements
# Lit les 3 parties de base, insère les \input{} au bon endroit, et génère RAPPORT_FINAL_RIVULIS.tex

$basePath = "c:\Users\USER\.gemini\antigravity\scratch\rivulis-cost-optimizer"
$rapportDir = "$basePath\rapport"
$outputFile = "$basePath\RAPPORT_FINAL_RIVULIS.tex"

# Lire les 3 parties
$part1 = Get-Content "$rapportDir\rapport_part1.tex" -Raw -Encoding UTF8
$part2 = Get-Content "$rapportDir\rapport_part2.tex" -Raw -Encoding UTF8
$part3 = Get-Content "$rapportDir\rapport_part3.tex" -Raw -Encoding UTF8

# === PART 1 : Ajouter pgfplots au préambule ===
$part1 = $part1 -replace '\\usepackage\{hyperref\}', "\usepackage{hyperref}`n\usepackage{pgfplots}`n\pgfplotsset{compat=1.18}`n\usepackage{amsmath}"

# === PART 1 : Insérer ch1_enrichi avant la conclusion du Chapitre 1 ===
$ch1Marker = "Ce chapitre nous a permis de dresser un portrait complet de"
$ch1Insert = "\input{rapport/ch1_enrichi}`n`n"
$part1 = $part1 -replace [regex]::Escape($ch1Marker), "$ch1Insert$ch1Marker"

# === PART 1 : Insérer ch2_enrichi avant la conclusion du Chapitre 2 ===
$ch2Marker = "Ce chapitre nous a permis de mettre en"
$ch2Insert = "\input{rapport/ch2_enrichi}`n`n"
$part1 = $part1 -replace [regex]::Escape($ch2Marker), "$ch2Insert$ch2Marker"

# Supprimer méthodologie reference à la fin de part1 pour éviter duplication
# (part1 se termine sans \end{document})

# === PART 2 : Insérer ch3_enrichi avant la conclusion du Chapitre 3 ===
$ch3Marker = "Ce chapitre a pr"
# Find a more unique marker for ch3
$ch3Marker2 = "le cadre m"
$ch3Insert = "\input{rapport/ch3_enrichi}`n`n"
# Use a combined unique string
$ch3UniqueMarker = "Le chapitre suivant est consacr"
$part2 = $part2 -replace "\\\\section\*\{Conclusion\}`n\\\\addcontentsline\{toc\}\{section\}\{Conclusion\}`n`n$([regex]::Escape($ch3UniqueMarker))", "\input{rapport/ch3_enrichi}`n`n\section*{Conclusion}`n\addcontentsline{toc}{section}{Conclusion}`n`n$ch3UniqueMarker"

# Simplified approach - insert before each chapter conclusion by unique text
# Let's use a simpler regex-free approach

# Actually, let's rebuild with a cleaner method
# Reset and use line-by-line approach

$part1Lines = Get-Content "$rapportDir\rapport_part1.tex" -Encoding UTF8
$part2Lines = Get-Content "$rapportDir\rapport_part2.tex" -Encoding UTF8
$part3Lines = Get-Content "$rapportDir\rapport_part3.tex" -Encoding UTF8

$output = [System.Collections.Generic.List[string]]::new()

# Process Part 1
$insertedPgfplots = $false
$insertedCh1 = $false
$insertedCh2 = $false

foreach ($line in $part1Lines) {
    # Add pgfplots after hyperref
    if (-not $insertedPgfplots -and $line -match '\\usepackage\{hyperref\}') {
        $output.Add($line)
        $output.Add('\usepackage{pgfplots}')
        $output.Add('\pgfplotsset{compat=1.18}')
        $output.Add('\usepackage{amsmath}')
        $insertedPgfplots = $true
        continue
    }
    
    # Insert ch1_enrichi before Ch1 conclusion
    if (-not $insertedCh1 -and $line -match 'dresser un portrait complet') {
        $output.Add('')
        $output.Add('\input{rapport/ch1_enrichi}')
        $output.Add('')
        $insertedCh1 = $true
    }
    
    # Insert ch2_enrichi before Ch2 conclusion  
    if (-not $insertedCh2 -and $line -match 'mettre en .{0,10}vidence les limites') {
        $output.Add('')
        $output.Add('\input{rapport/ch2_enrichi}')
        $output.Add('')
        $insertedCh2 = $true
    }
    
    $output.Add($line)
}

# Process Part 2
$insertedCh3 = $false
$insertedCh4 = $false
$insertedCh5 = $false

foreach ($line in $part2Lines) {
    # Insert ch3_enrichi before Ch3 conclusion
    if (-not $insertedCh3 -and $line -match 'cadre m.{0,20}thodologique Agile Scrum') {
        $output.Add('')
        $output.Add('\input{rapport/ch3_enrichi}')
        $output.Add('')
        $insertedCh3 = $true
    }
    
    # Insert ch4_enrichi before Ch4 conclusion
    if (-not $insertedCh4 -and $line -match 'conception compl.{0,10}te du syst') {
        $output.Add('')
        $output.Add('\input{rapport/ch4_enrichi}')
        $output.Add('')
        $insertedCh4 = $true
    }
    
    # Insert ch5_enrichi before Ch5 conclusion
    if (-not $insertedCh5 -and $line -match 'justifi.{0,5} l.ensemble des choix architecturaux') {
        $output.Add('')
        $output.Add('\input{rapport/ch5_enrichi}')
        $output.Add('')
        $insertedCh5 = $true
    }
    
    $output.Add($line)
}

# Process Part 3
$insertedCh6 = $false
$insertedCh7 = $false
$insertedAnnexe = $false

foreach ($line in $part3Lines) {
    # Insert ch6_enrichi before Ch6 conclusion
    if (-not $insertedCh6 -and $line -match 'la r.{0,10}alisation concr.{0,10}te de l.ensemble des modules') {
        $output.Add('')
        $output.Add('\input{rapport/ch6_enrichi}')
        $output.Add('')
        $insertedCh6 = $true
    }
    
    # Insert ch7_enrichi before Ch7 conclusion
    if (-not $insertedCh7 -and $line -match 'la strat.{0,10}gie de validation compl.{0,10}te') {
        $output.Add('')
        $output.Add('\input{rapport/ch7_enrichi}')
        $output.Add('')
        $insertedCh7 = $true
    }
    
    # Insert annexe_api before \end{document}
    if (-not $insertedAnnexe -and $line -match '^\\end\{document\}') {
        $output.Add('')
        $output.Add('\input{rapport/annexe_api}')
        $output.Add('')
        $insertedAnnexe = $true
    }
    
    $output.Add($line)
}

# Write the final file
$output | Set-Content -Path $outputFile -Encoding UTF8

# Report results
$totalLines = $output.Count
Write-Host "=== RAPPORT FINAL GENERE ==="
Write-Host "Fichier: $outputFile"
Write-Host "Lignes totales: $totalLines"
Write-Host ""
Write-Host "Insertions effectuees:"
Write-Host "  pgfplots/amsmath: $insertedPgfplots"
Write-Host "  ch1_enrichi: $insertedCh1"
Write-Host "  ch2_enrichi: $insertedCh2"
Write-Host "  ch3_enrichi: $insertedCh3"
Write-Host "  ch4_enrichi: $insertedCh4"
Write-Host "  ch5_enrichi: $insertedCh5"
Write-Host "  ch6_enrichi: $insertedCh6"
Write-Host "  ch7_enrichi: $insertedCh7"
Write-Host "  annexe_api: $insertedAnnexe"
