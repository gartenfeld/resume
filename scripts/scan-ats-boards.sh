#!/bin/bash
# List open engineering roles matching a location on public ATS boards (read-only, no auth).
# Usage: ./scan-ats-boards.sh "Helsinki|Espoo|Finland" gh:wolt gh:smartlyio ashby:hoxhunt lever:somecompany
# Output: date | ats:board | title | location | url   (newest first)
LOC="${1:?location regex}"; shift
for spec in "$@"; do
  ats="${spec%%:*}"; b="${spec#*:}"
  case "$ats" in
    gh)    url="https://boards-api.greenhouse.io/v1/boards/$b/jobs" ;;
    ashby) url="https://api.ashbyhq.com/posting-api/job-board/$b" ;;
    lever) url="https://api.lever.co/v0/postings/$b?mode=json" ;;
    *) echo "unknown ats: $spec" >&2; continue ;;
  esac
  curl -s "$url" | LOC="$LOC" SPEC="$spec" python3 -I -c '
import json, os, re, sys
loc, spec = os.environ["LOC"], os.environ["SPEC"]
try: d = json.load(sys.stdin)
except Exception: sys.exit()
jobs = d if isinstance(d, list) else d.get("jobs", [])
for j in jobs:
    if "absolute_url" in j:   # greenhouse
        t, l, u, dt = j["title"], j["location"]["name"], j["absolute_url"], j.get("updated_at", "")
    elif "jobUrl" in j:       # ashby
        t, u, dt = j["title"], j["jobUrl"], j.get("publishedAt", "")
        l = " ".join([j.get("location") or ""] + [x.get("location", "") for x in j.get("secondaryLocations") or []])
    else:                     # lever
        t, u = j.get("text", ""), j.get("hostedUrl", "")
        l = (j.get("categories") or {}).get("location", "") or ""
        dt = str(j.get("createdAt", ""))
    if re.search(loc, l, re.I) and re.search("engineer|developer", t, re.I):
        print(dt[:10], "|", spec, "|", t, "|", l.strip(), "|", u)
'
done | sort -r
