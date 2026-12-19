#!/usr/bin/env bash
# Keeps scheduled data commits off main, so each one doesn't redeploy the site.
#
# Jobs commit to the data-updates branch, which Vercel ignores (git.deploymentEnabled in vercel.json).
# Whichever job runs next moves it to main once the oldest waiting commit is PUBLISH_AFTER_HOURS old. There
# is no timer of its own because GitHub runs schedules late or not at all.
#
#   scripts/data-branch.sh start                      switch to data-updates, with the latest main merged in
#   scripts/data-branch.sh save "<message>" <path>... commit those paths and push data-updates
#   scripts/data-branch.sh publish [--now]            push data-updates to main when due, or right away
set -euo pipefail

BRANCH=data-updates
PUBLISH_AFTER_HOURS="${PUBLISH_AFTER_HOURS:-9}"
TRIES=3

# Files the jobs write. Anything else that conflicts needs a person.
is_generated() {
  case "$1" in
    public/data/* | public/favicons/* | data/reports/*) return 0 ;;
    *) return 1 ;;
  esac
}

# Merges a ref into HEAD. In a generated file that both sides changed, the side that wrote it last wins;
# then build:curated runs again, so files built from data/curated/ hold both sides' edits.
merge_ref() {
  local ref="$1" base ours theirs file rebuild=''
  base=$(git merge-base HEAD "$ref")
  if ! git diff --quiet "$base" HEAD -- data/curated data/derived && ! git diff --quiet "$base" "$ref" -- data/curated data/derived; then
    rebuild=yes
  fi
  git merge --no-commit --autostash "$ref" || true
  if ! git rev-parse -q --verify MERGE_HEAD >/dev/null; then
    # Fast-forwarded or already up to date; anything else is a merge that never started.
    git merge-base --is-ancestor "$ref" HEAD
    return
  fi
  while IFS= read -r -d '' file; do
    if ! is_generated "$file"; then
      git merge --abort
      echo "::error::$file was changed on both $BRANCH and $ref. Merge main into $BRANCH by hand, run npm run build:curated and push $BRANCH; the jobs carry on from there."
      return 1
    fi
    ours=$(git log -1 --format=%ct "$base..HEAD" -- "$file")
    theirs=$(git log -1 --format=%ct "$base..$ref" -- "$file")
    if [ "${theirs:-0}" -gt "${ours:-0}" ]; then
      git checkout --theirs -- "$file" 2>/dev/null && git add -- "$file" || git rm -q --force -- "$file"
    else
      git checkout --ours -- "$file" 2>/dev/null && git add -- "$file" || git rm -q --force -- "$file"
    fi
    rebuild=yes
  done < <(git diff --name-only --diff-filter=U -z)
  if [ -n "$rebuild" ]; then
    npm run build:curated
    git add public/data data/reports/dedup.json
  fi
  git commit --no-edit
}

has_branch() { git rev-parse -q --verify "refs/remotes/origin/$BRANCH" >/dev/null; }

start() {
  git fetch --prune origin
  if has_branch; then
    git checkout -B "$BRANCH" "origin/$BRANCH"
    merge_ref origin/main
  else
    git checkout --no-track -B "$BRANCH" origin/main
  fi
}

# Pushes HEAD to data-updates, taking in what another job pushed meanwhile.
push_branch() {
  local i
  for i in $(seq "$TRIES"); do
    git fetch --prune origin
    if has_branch; then merge_ref "origin/$BRANCH"; fi
    if git push origin "HEAD:refs/heads/$BRANCH"; then return 0; fi
    sleep $((i * 5))
  done
  echo "::error::Could not push $BRANCH"
  return 1
}

save() {
  local message="$1"
  shift
  git add -- "$@"
  if git diff --cached --quiet; then
    echo "Nothing to commit"
    return 0
  fi
  git commit -m "$message"
  push_branch
}

publish() {
  local now="${1:-}" i oldest age
  for i in $(seq "$TRIES"); do
    git fetch --prune origin
    if has_branch; then merge_ref "origin/$BRANCH"; fi
    merge_ref origin/main
    oldest=$(git log --no-merges --format=%ct origin/main..HEAD | sort -n | sed -n 1p)
    if [ -z "$oldest" ]; then
      echo "Nothing waiting to publish"
      return 0
    fi
    age=$(($(date +%s) - oldest))
    if [ "$now" != --now ] && [ "$age" -lt $((PUBLISH_AFTER_HOURS * 3600)) ]; then
      echo "Oldest waiting commit is $((age / 60)) minutes old; publishing after $PUBLISH_AFTER_HOURS hours"
      return 0
    fi
    # One push, so either both branches move or neither does.
    if git push --atomic origin "HEAD:refs/heads/$BRANCH" HEAD:refs/heads/main; then
      echo "Published to main"
      return 0
    fi
    sleep $((i * 5))
  done
  echo "::error::Could not publish to main; the next job tries again"
  return 1
}

main() {
  local command="${1:-}"
  shift || true
  git config user.name "github-actions[bot]"
  git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
  case "$command" in
    start) start ;;
    save) save "$@" ;;
    publish) publish "$@" ;;
    *)
      echo "Usage: $0 start | save <message> <path>... | publish [--now]" >&2
      return 2
      ;;
  esac
}

# On one line with exit: switching branches can replace this file while bash is still reading it.
main "$@"; exit
