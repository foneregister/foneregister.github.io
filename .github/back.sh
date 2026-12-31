#!/usr/bin/env bash
# One version back. What is online now stays in the history: a new commit brings the files of the version before, nothing is deleted or forced.
# DO = look | back | more      BRANCH = the branch that is online      PAGES = 1: ask GitHub to put it online and wait
set -euo pipefail
S=${GITHUB_STEP_SUMMARY:-/dev/stdout}; say(){ printf '%s\n' "$*" | tee -a "$S" >/dev/null; [ "$S" = /dev/stdout ] || printf '%s\n' "$*"; }
end(){ say ""; say "**$1**"; exit "${2:-0}"; }
# a "back" commit says whose files it holds: follow that to the real version
real(){ local c=$1 t; while t=$(git log -1 --format=%B "$c" | sed -n 's/^Back-to: \([0-9a-f]\{40\}\)$/\1/p' | head -1); [ -n "$t" ]; do c=$t; done; git rev-parse "$c"; }
name(){ echo "\`$(git rev-parse --short=7 "$1")\` $(git log -1 --format='%s, %cd' --date=format:'%d %b %H:%M' "$1" | tr '`<>|' "'()/")"; }
# the files of the website, without the folder of this button itself
files(){ git ls-tree -r "$1" | grep -v "$(printf '\t').github/" | sha256sum | cut -c1-16; }

say "# One version back"; say ""
[ "$(git rev-parse --is-shallow-repository)" = false ] || end "❌ Stopped: the history is not complete. Nothing was changed." 1
now=$(real HEAD); say "1. ✅ Online now: $(name "$now")"
prev=$now; while :; do prev=$(git rev-parse -q --verify "$prev~1") || end "❌ There is no older version. Nothing was changed." 1; prev=$(real "$prev"); [ "$(files "$prev")" = "$(files HEAD)" ] || break; done
say "2. ✅ The version before: $(name "$prev")"
git cat-file -e "$prev:index.html" 2>/dev/null || end "❌ The version before has no index.html, so it can't be right. Nothing was changed." 1
say "3. ✅ Files that would change: $(git diff --name-only HEAD "$prev" -- . ':!.github' | wc -l | tr -d ' ')"
[ "$DO" != look ] || end "👀 You only looked. Nothing was changed."
again=$([ "$now" = "$(git rev-parse HEAD)" ] || echo 1)
if [ -n "$again" ] && [ "$DO" != more ]; then end "✋ Stopped: you already went one version back. Going further can be dangerous, because the old app and the rule in Firebase may not fit. If you are sure, run it again and choose \"One MORE version back\"." 1; fi

git rm -rq --ignore-unmatch -- . ':!.github'; git checkout -q "$prev" -- . ':!.github'
[ "$(git ls-files -s | grep -v "$(printf '\t').github/" | sha256sum | cut -c1-16)" = "$(git ls-tree -r "$prev" | grep -v "$(printf '\t').github/" | awk '{print $1" "$3" 0\t"substr($0,index($0,"\t")+1)}' | sha256sum | cut -c1-16)" ] || end "❌ Stopped: the files don't match the version before. Nothing was changed online." 1
git -c user.name="Back button" -c user.email="back@users.noreply.github.com" commit -q -m "Back to $(git rev-parse --short=7 "$prev"): $(git log -1 --format=%s "$prev" | cut -c1-60)" -m "Back-to: $prev"
git push -q origin "HEAD:$BRANCH" || end "❌ Stopped: somebody published at the same moment. Nothing was changed. Look first, then try again." 1
say "4. ✅ Saved in GitHub as $(git rev-parse --short=7 HEAD). The version from before is still in the history."
if [ "${PAGES:-}" = 1 ]; then
  gh api -X POST "repos/$GITHUB_REPOSITORY/pages/builds" >/dev/null || end "❌ GitHub did not start to put it online. The files are saved. Write to Claude." 1
  want=$(git rev-parse HEAD); for i in $(seq 40); do sleep "${NAP:-10}"; r=$(gh api "repos/$GITHUB_REPOSITORY/pages/builds/latest" --jq '.commit+" "+.status'); [ "$r" = "$want built" ] && break; [ "$r" != "$want errored" ] || end "❌ GitHub could not put it online. Write to Claude." 1; done
  [ "$r" = "$want built" ] || end "⏳ It takes longer than usual. Look at the website in some minutes." 1
  say "5. ✅ GitHub put it online"
fi
end "✅ Done. Online now: $(name "$prev"). Each shop gets it when it opens the app the next time. No record was touched."
