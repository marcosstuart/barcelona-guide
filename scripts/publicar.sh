#!/bin/sh
# Publica o site: etiqueta a versão no ar, gera, testa e envia para o branch gh-pages, sem envio forçado.
# Uso: sh scripts/publicar.sh [nome]   (precisa do gh com login feito; "nome" entra nas etiquetas de segurança)
# Antes: faça commit do que mudou em main. O script para se houver arquivo rastreado sem commit.
set -e
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)
NAME=${REPO#*/}; OWNER=${REPO%/*}
URL="https://github.com/$REPO.git"
push() { git -c credential.helper= -c credential.helper='!gh auth git-credential' -c http.postBuffer=157286400 "$@"; }

[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Há mudanças sem commit. Faça o commit antes de publicar."; exit 1; }

# 1. Cópia de segurança: etiquetas no que está no ar agora.
push fetch -q origin main gh-pages
DIA=$(date +%Y-%m-%d); SUF=${1:-antes-publicar}
n=""; i=1; while git rev-parse -q --verify "refs/tags/producao-$DIA-$SUF$n" >/dev/null; do i=$((i+1)); n="-$i"; done
git tag "producao-$DIA-$SUF$n" origin/main
git tag "site-$DIA-$SUF$n" origin/gh-pages
push push -q origin "producao-$DIA-$SUF$n" "site-$DIA-$SUF$n"
echo "Etiquetas de segurança: producao-$DIA-$SUF$n e site-$DIA-$SUF$n"

# 2. Gerar e testar.
BASE_PATH="/$NAME/" SITE_URL="https://$OWNER.github.io/$NAME/" npm run build
for t in src/planner/*.test.ts src/*.test.ts; do
  out=$(node "$t" | tail -1); echo "$t: $out"
  case "$out" in *"falhas: 0"|*", 0 falhas") ;; *passaram*) a=${out%%/*}; b=${out#*/}; b=${b%% *}; [ "$a" = "$b" ] || { echo "Teste falhou."; exit 1; } ;; *) echo "Resultado de teste não reconhecido."; exit 1 ;; esac
done

# 2b. «Começar o roteiro»: percorre todas as páginas do inventário e os roteiros de Minha viagem, do começo ao fim. Falhou, não publica.
INV=$(mktemp); AUD=$(mktemp)
node scripts/inventario-comecar.ts > "$INV"
BASE_PATH="/$NAME/" npx vite preview --port 5233 --strictPort --bypass-lock >/dev/null 2>&1 &
PV=$!
fim() { kill $PV 2>/dev/null || true; rm -f "$INV" "$AUD"; }
i=0; until curl -sf -o /dev/null "http://localhost:5233/$NAME/"; do i=$((i+1)); [ $i -lt 30 ] || { fim; echo "O servidor de teste não subiu na porta 5233. Não publicado."; exit 1; }; sleep 1; done
RAIZ="http://localhost:5233/$NAME/" node scripts/check-comecar.mjs "$INV" "$AUD" 390x844 2>/dev/null || { fim; echo "«Começar o roteiro» falhou na auditoria. Não publicado."; exit 1; }
fim

# 3. Enviar o código e o site gerado, sem forçar.
push push -q origin main
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
push clone -q --depth 1 --branch gh-pages "$URL" "$TMP/site"
rsync -a --delete --exclude .git dist/ "$TMP/site/"
cd "$TMP/site"
git add -A
if git diff --cached --quiet; then echo "O site gerado é igual ao que já está no ar."; else
  git -c user.name="$OWNER" -c user.email="$OWNER@users.noreply.github.com" commit -q -m "Site gerado"
  push push -q origin gh-pages
fi
echo "Publicado: https://$OWNER.github.io/$NAME/ (leva um ou dois minutos para atualizar)"
echo "Para voltar atrás: as etiquetas acima guardam o código e o site anteriores."
