#!/usr/bin/env bash
# Upload everything in media/ to the R2 bucket that serves media.tanmoyportfolio.in.
# Usage: npm run media:upload            (all files)
#        npm run media:upload -- media/assets/work/new-client   (one folder or file)
# Files are cached by browsers for 30 days: when you REPLACE a file, give it a new name.
set -euo pipefail
BUCKET="tanmoy-portfolio-media"
CACHE="public, max-age=2592000, immutable"
cd "$(dirname "$0")/.."
targets=("${@:-media}")
type_of() {
  case "${1##*.}" in
    webp|WEBP) echo image/webp ;; png|PNG) echo image/png ;;
    jpg|jpeg|JPG|JPEG) echo image/jpeg ;; gif) echo image/gif ;; svg) echo image/svg+xml ;;
    avif) echo image/avif ;; mp4|MP4) echo video/mp4 ;; webm) echo video/webm ;;
    pdf) echo application/pdf ;; *) echo application/octet-stream ;;
  esac
}
count=0
while IFS= read -r -d '' file; do
  key="${file#media/}"
  echo "↑ $key"
  npx wrangler r2 object put "$BUCKET/$key" --file "$file" --remote \
    --content-type "$(type_of "$file")" --cache-control "$CACHE" > /dev/null
  count=$((count + 1))
done < <(find "${targets[@]}" -type f ! -name '.DS_Store' -print0)
echo "Uploaded $count file(s) to R2 bucket $BUCKET."
