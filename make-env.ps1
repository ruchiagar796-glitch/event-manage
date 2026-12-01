# Creates .env.local in the current folder (public Supabase URL + publishable key only).
$lines = @(
  "# EventEase local env",
  "VITE_SUPABASE_URL=https://c--0d4d5e61-f12a-4ddf-a32a-3840e7805c4d-prod.lovable.cloud",
  "VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_D2SaSV80eR4W8iE-96EucA_pi07bsIW",
  "SUPABASE_URL=https://c--0d4d5e61-f12a-4ddf-a32a-3840e7805c4d-prod.lovable.cloud",
  "SUPABASE_PUBLISHABLE_KEY=sb_publishable_D2SaSV80eR4W8iE-96EucA_pi07bsIW"
)
Set-Content -Path ".env.local" -Value $lines -Encoding ascii
Write-Host "Created .env.local" -ForegroundColor Green
Get-ChildItem -Force | Where-Object Name -like ".env*"
