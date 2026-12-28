param (
    [Parameter(Mandatory=$true)]
    [string]$ProjectId,
    [switch]$SyncEnv
)

$ErrorActionPreference = "Stop"

$ServiceAccountName = "github-actions-deploy"
$ServiceAccountEmail = "$ServiceAccountName@$ProjectId.iam.gserviceaccount.com"
$KeyFile = Join-Path ([System.IO.Path]::GetTempPath()) "firebase-sa-key-$([System.Guid]::NewGuid().ToString('N')).json"

try {
    $null = gcloud iam service-accounts describe $ServiceAccountEmail --project $ProjectId 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Service account '$ServiceAccountEmail' findes allerede — genbruger den."
    } else {
        Write-Host "Opretter service account '$ServiceAccountName' i projekt '$ProjectId'..."
        gcloud iam service-accounts create $ServiceAccountName --project $ProjectId --display-name "GitHub Actions Firebase Hosting Deploy"
    }

    Write-Host "Tildeler rollen roles/firebase.admin..."
    gcloud projects add-iam-policy-binding $ProjectId --member="serviceAccount:$ServiceAccountEmail" --role="roles/firebase.admin" | Out-Null

    Write-Host "Opretter og henter JSON-nøgle..."
    gcloud iam service-accounts keys create $KeyFile --iam-account=$ServiceAccountEmail --project $ProjectId

    Write-Host "Sætter GitHub Secret GOOGLE_APPLICATION_CREDENTIALS..."
    gh secret set GOOGLE_APPLICATION_CREDENTIALS --body (Get-Content $KeyFile -Raw)

    if ($SyncEnv) {
        if (-not (Test-Path ".env.local")) {
            throw ".env.local blev ikke fundet i denne mappe."
        }
        $allowed = @("FIREBASE_API_KEY", "FIREBASE_AUTH_DOMAIN", "FIREBASE_PROJECT_ID", "FIREBASE_APP_ID", "FIREBASE_ALLOWED_EMAILS")
        Write-Host "Synkroniserer FIREBASE_*-variabler fra .env.local til GitHub Secrets..."
        foreach ($rawLine in Get-Content ".env.local") {
            $line = $rawLine.Trim()
            if (-not $line -or $line.StartsWith("#")) { continue }
            $idx = $line.IndexOf("=")
            if ($idx -lt 1) { continue }
            $key = $line.Substring(0, $idx).Trim()
            $val = $line.Substring($idx + 1).Trim().Trim('"').Trim("'")
            if ($allowed -contains $key) {
                Write-Host "  -> $key"
                gh secret set $key --body $val
            }
        }
    }
}
finally {
    if (Test-Path $KeyFile) {
        Write-Host "Sletter den lokale nøglefil af sikkerhedshensyn..."
        Remove-Item $KeyFile -Force
    }
}

Write-Host "Færdig! GOOGLE_APPLICATION_CREDENTIALS er nu sat som en hemmelighed i GitHub."
