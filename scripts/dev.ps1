$ErrorActionPreference = "SilentlyContinue"

$port = 3999
$connections = netstat -ano | Select-String ":$port"

if ($connections) {
  $pids = $connections | ForEach-Object {
    ($_.ToString() -split "\s+")[-1]
  } | Where-Object { $_ -match "^\d+$" } | Select-Object -Unique

  foreach ($pid in $pids) {
    taskkill /PID $pid /F | Out-Null
  }
}

$ErrorActionPreference = "Continue"
npx netlify dev --functions-port 3998
