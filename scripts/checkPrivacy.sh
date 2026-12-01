#!/usr/bin/env bash
# Fails if a tracked or about-to-be-tracked file looks personal. This repo is public.
#
#   scripts/checkPrivacy.sh [denylist]
#
# The patterns below are generic. Names, project names and anything else that must never
# appear go in a denylist file kept outside this repo (one term per line, matched without
# case), passed as the argument or as PRIVACY_DENYLIST. Without one, only the generic
# patterns run, which is what CI does.
set -euo pipefail

cd "$(dirname "$0")/.."

denylist="${1:-${PRIVACY_DENYLIST:-}}"
found=0

# Files git would commit: tracked, plus untracked ones not ignored.
files=()
while IFS= read -r file; do files+=("$file"); done < <(git ls-files --cached --others --exclude-standard)

report() {
  local label="$1"
  shift
  local hits
  hits=$(grep -nEI "$@" -- "${files[@]}" 2>/dev/null || true)
  if [[ -n "$hits" ]]; then
    printf '\n%s:\n%s\n' "$label" "$hits"
    found=1
  fi
}

# An email address, other than example ones. npm's lockfile holds none worth checking.
emails=$(grep -noEIi '[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}' -- "${files[@]}" 2>/dev/null \
  | grep -v '^starter/package-lock.json:' \
  | grep -viE '@(example\.(com|org)|users\.noreply\.github\.com)$' \
  || true)
if [[ -n "$emails" ]]; then
  printf '\nEmail addresses:\n%s\n' "$emails"
  found=1
fi
report "Addresses on .test domains" -i '@[a-z0-9-]+\.test\b'
report "Machine paths" '(/Users/|/home/)[A-Za-z0-9_-]+'
report "Deployed sites" -i '[a-z0-9-]+\.vercel\.app'

# Addresses on a private network (10/8, 172.16/12, 192.168/16). Fixtures use 192.0.2.0/24.
private_ips=$(grep -noEI '\b(10(\.[0-9]{1,3}){3}|192\.168(\.[0-9]{1,3}){2}|172\.(1[6-9]|2[0-9]|3[01])(\.[0-9]{1,3}){2})\b' -- "${files[@]}" 2>/dev/null \
  | grep -v '^starter/package-lock.json:' || true)
if [[ -n "$private_ips" ]]; then
  printf '\nPrivate network addresses:\n%s\n' "$private_ips"
  found=1
fi
report "Database hosts" -i '[a-z0-9-]+\.[a-z0-9-]*\.?neon\.tech|ep-[a-z]+-[a-z]+-[0-9a-z]+'

# Links, other than to the documentation of the tools this playbook uses.
links=$(grep -noEI 'https?://[^ )>"`]+' -- "${files[@]}" 2>/dev/null \
  | grep -v '^starter/package-lock.json:' \
  | grep -vE 'https?://(localhost|127\.0\.0\.1)[:/]' \
  | grep -vE '://([a-z0-9-]+\.)*example\.(com|org)' \
  | grep -vE '://(nextjs\.org|react\.dev|developer\.mozilla\.org|www\.w3\.org|mswjs\.io|jestjs\.io|testing-library\.com|sass-lang\.com|vercel\.com/docs|neon\.com/docs|help\.github\.com)' \
  || true)
if [[ -n "$links" ]]; then
  printf '\nLinks outside the allowed documentation sites:\n%s\n' "$links"
  found=1
fi

if [[ -n "$denylist" ]]; then
  if [[ ! -f "$denylist" ]]; then
    echo "Denylist not found: $denylist" >&2
    exit 2
  fi
  while IFS= read -r term; do
    [[ -z "$term" || "$term" == \#* ]] && continue
    report "Denylisted term" -iF "$term"
  done < "$denylist"
fi

if [[ "$found" -ne 0 ]]; then
  printf '\nPrivacy check failed. Remove or generalise the lines above.\n' >&2
  exit 1
fi
echo "Privacy check passed (${#files[@]} files${denylist:+, with denylist})."
