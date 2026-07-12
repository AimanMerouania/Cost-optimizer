Add-Type -AssemblyName System.Drawing
$width = 800
$height = 600
$files = @(
    "diagramme_use_case.png",
    "diagramme_classes.png",
    "diagramme_sequence_auth.png",
    "diagramme_sequence_roi.png",
    "diagramme_architecture.png",
    "screen_login.png",
    "screen_dashboard.png",
    "screen_crops.png",
    "screen_costs.png",
    "screen_inventory.png",
    "screen_harvests.png",
    "screen_irrigation.png",
    "screen_workers.png",
    "screen_budgets.png",
    "screen_tasks.png",
    "screen_audit.png"
)

foreach ($f in $files) {
    $bmp = New-Object System.Drawing.Bitmap $width, $height
    $graphics = [System.Drawing.Graphics]::FromImage($bmp)
    $graphics.Clear([System.Drawing.Color]::LightGray)
    
    $font = New-Object System.Drawing.Font("Arial", 24)
    $brush = [System.Drawing.Brushes]::Black
    $rect = New-Object System.Drawing.RectangleF(0, 0, $width, $height)
    
    $format = New-Object System.Drawing.StringFormat
    $format.Alignment = [System.Drawing.StringAlignment]::Center
    $format.LineAlignment = [System.Drawing.StringAlignment]::Center
    
    $text = "PLACEHOLDER`n$f`n(Veuillez remplacer ce fichier par la vraie image)"
    $graphics.DrawString($text, $font, $brush, $rect, $format)
    
    $bmp.Save("$PWD\$f", [System.Drawing.Imaging.ImageFormat]::Png)
    
    $graphics.Dispose()
    $bmp.Dispose()
}
Write-Host "Images générées avec succès."
