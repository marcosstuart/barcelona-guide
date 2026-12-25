#!/bin/sh
# Gera o site e envia para o branch gh-pages, de onde o GitHub Pages o serve.
# Uso: sh scripts/publicar.sh   (precisa do gh com login feito)
set -e
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)
NAME=${REPO#*/}; OWNER=${REPO%/*}
BASE_PATH="/$NAME/" SITE_URL="https://$OWNER.github.io/$NAME/" npm run build
TMP=$(mktemp -d)
cp -R dist/. "$TMP"
cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="$OWNER" -c user.email="$OWNER@users.noreply.github.com" commit -q -m "Site gerado"
git -c http.postBuffer=157286400 -c credential.helper= -c credential.helper='!gh auth git-credential' push -f "https://github.com/$REPO.git" gh-pages
echo "Publicado: https://$OWNER.github.io/$NAME/"
