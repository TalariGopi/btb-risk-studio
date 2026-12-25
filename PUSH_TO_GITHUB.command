#!/bin/bash
# bTB-RISK Studio: save every change in this folder and upload it to GitHub. Double-click.
cd "$(dirname "$0")"
step(){ echo ""; echo "[$1/5] $2"; }
step 1 "Folder: $(pwd)"
command -v git >/dev/null || { echo "Git is not installed. Run: xcode-select --install"; read -n1 -p "Press any key to close"; exit 1; }
REMOTE=$(git remote | head -1); [ -z "$REMOTE" ] && { echo "No GitHub remote is set in this folder."; read -n1 -p "Press any key to close"; exit 1; }
step 2 "Changed files:"; git status --short
read -p "Describe this change (Enter for a default message): " MSG; [ -z "$MSG" ] && MSG="Update bTB-RISK Studio"
step 3 "Saving the changes (commit) ..."; git add -A && git commit -m "$MSG" || echo "      nothing new to save"
step 4 "Uploading to $REMOTE (push) ..."
if git push --progress "$REMOTE" HEAD:main; then step 5 "Done. The live site updates within a few minutes."; else step 5 "The push did not go through. The message above says why; it is usually a sign-in problem."; fi
read -n1 -p "Press any key to close"
