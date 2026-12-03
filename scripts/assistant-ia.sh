#!/usr/bin/env bash
# Lance l'app avec l'assistant IA en direct (ADR 0013), de zéro :
#   curl -fsSLO https://raw.githubusercontent.com/yaourt-hackathon/hackathon-app/feature/assistant-ia-live/scripts/assistant-ia.sh
#   bash assistant-ia.sh
# ou, dans le dépôt app : bash scripts/assistant-ia.sh
#
# Il faut : git, Docker (ouvert) et Ollama (https://ollama.com/download).
# Le script démarre Ollama, télécharge le modèle s'il manque, récupère la
# branche, lance l'app et l'API data, vérifie que l'IA répond, puis ouvre
# le navigateur. Arrêter : docker compose -p assistant-ia down
set -euo pipefail

BRANCHE=feature/assistant-ia-live
DEPOT=https://github.com/yaourt-hackathon/hackathon-app.git
MODELE=qwen2.5:7b
PROJET=assistant-ia
OLLAMA=http://127.0.0.1:11434

etape() { printf '\n\033[1m▶ %s\033[0m\n' "$1"; }
ok() { printf '  \033[32m✔\033[0m %s\n' "$1"; }
stop() {
  printf '  \033[31m✖ %s\033[0m\n' "$1" >&2
  exit 1
}

systeme() {
  case "$(uname -s)" in
    Darwin) echo mac ;;
    Linux) echo linux ;;
    *) echo windows ;; # Git Bash, MSYS
  esac
}
OS=$(systeme)

ouvrir() {
  case "$OS" in
    mac) open "$1" ;;
    linux) xdg-open "$1" >/dev/null 2>&1 || true ;;
    windows) cmd.exe /c start "" "$1" >/dev/null 2>&1 || true ;;
  esac
}

# Un port libre : le premier qui ne répond pas
port_libre() {
  for p in "$@"; do
    if ! (echo >"/dev/tcp/127.0.0.1/$p") 2>/dev/null; then
      echo "$p"
      return
    fi
  done
  stop "Aucun port libre parmi : $*"
}

# ---------------------------------------------------------------------------
etape "Outils"
for outil in git docker curl ollama; do
  command -v "$outil" >/dev/null || {
    case "$outil" in
      ollama) stop "Ollama manque : https://ollama.com/download" ;;
      docker) stop "Docker manque : https://docs.docker.com/get-docker/" ;;
      *) stop "$outil manque" ;;
    esac
  }
done
docker info >/dev/null 2>&1 || stop "Docker n'est pas démarré : ouvrez Docker Desktop (ou OrbStack), puis relancez."
docker compose version >/dev/null 2>&1 || stop "« docker compose » manque : mettez Docker à jour."
ok "git, docker, curl et ollama sont là"

# ---------------------------------------------------------------------------
etape "Ollama"
if ! curl -fsS -m 2 "$OLLAMA" >/dev/null 2>&1; then
  echo "  Ollama ne tourne pas : je le démarre."
  if [ "$OS" = mac ] && [ -d /Applications/Ollama.app ]; then
    open -a Ollama
  else
    # Linux : écouter sur toutes les interfaces, sinon le conteneur de l'API
    # ne le joint pas (host.docker.internal n'est pas 127.0.0.1)
    OLLAMA_HOST=0.0.0.0 nohup ollama serve >"${TMPDIR:-/tmp}/ollama.log" 2>&1 &
  fi
  for _ in $(seq 1 30); do
    curl -fsS -m 2 "$OLLAMA" >/dev/null 2>&1 && break
    sleep 1
  done
  curl -fsS -m 2 "$OLLAMA" >/dev/null 2>&1 || stop "Ollama ne démarre pas. Ouvrez-le à la main, puis relancez."
fi
ok "Ollama répond sur $OLLAMA"

if ollama list | awk '{print $1}' | grep -qx "$MODELE"; then
  ok "Modèle $MODELE déjà là"
else
  echo "  Téléchargement de $MODELE (4,7 Go, une seule fois)…"
  ollama pull "$MODELE"
  ok "Modèle $MODELE téléchargé"
fi

# ---------------------------------------------------------------------------
etape "Code de l'app (branche $BRANCHE)"
if [ -f compose.yaml ] && git remote get-url origin 2>/dev/null | grep -q hackathon-app; then
  DOSSIER=$(pwd)
elif [ -d hackathon-app/.git ]; then
  DOSSIER=$(pwd)/hackathon-app
else
  git clone --quiet "$DEPOT" hackathon-app
  DOSSIER=$(pwd)/hackathon-app
fi
cd "$DOSSIER"
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  stop "Des fichiers modifiés dans $DOSSIER : commitez-les ou « git stash », puis relancez."
fi
git fetch --quiet origin "$BRANCHE"
git switch --quiet "$BRANCHE" 2>/dev/null || git switch --quiet -c "$BRANCHE" --track "origin/$BRANCHE"
git pull --quiet --ff-only origin "$BRANCHE"
ok "$DOSSIER, au commit $(git rev-parse --short HEAD)"

# ---------------------------------------------------------------------------
etape "App et API data (Docker)"
# Relancé : on repart de zéro, sur les mêmes ports
docker compose -p "$PROJET" down --remove-orphans >/dev/null 2>&1 || true
APP_PORT=$(port_libre 3000 3400 3500 3600)
DATA_API_PORT=$(port_libre 8000 18100 18200 18300)
export DATA_SOURCE=api APP_PORT DATA_API_PORT
echo "  Construction et démarrage : quelques minutes la première fois…"
docker compose -p "$PROJET" up --detach --build --wait
ok "App sur le port $APP_PORT, API data sur le port $DATA_API_PORT"

# ---------------------------------------------------------------------------
etape "Vérifications"
sante=$(curl -fsS -m 10 "http://127.0.0.1:$APP_PORT/api/health")
echo "$sante" | grep -q '"source":"api"' || stop "L'app ne tourne pas sur l'API data : $sante"
ok "L'app lit l'API data"

etat=$(curl -fsS -m 10 "http://127.0.0.1:$DATA_API_PORT/discussion/disponible")
if echo "$etat" | grep -q '"disponible":true'; then
  ok "L'API data joint le modèle : l'assistant IA est actif"
else
  echo "  L'API data ne joint pas le modèle : $etat" >&2
  if [ "$OS" = linux ]; then
    echo "  Sous Linux, Ollama doit écouter sur toutes les interfaces :" >&2
    echo "    sudo systemctl edit ollama   # ajouter : [Service] Environment=\"OLLAMA_HOST=0.0.0.0\"" >&2
    echo "    sudo systemctl restart ollama, puis relancez ce script." >&2
  fi
  stop "Assistant IA inactif (l'app marche, mais sans les boutons IA)."
fi

# ---------------------------------------------------------------------------
FICHE="http://localhost:$APP_PORT/evenements/EVT-003/appels/CPT-001"
etape "Prêt"
echo "  Accueil : http://localhost:$APP_PORT"
echo "  Une fiche avec « Préparer avec l'IA » : $FICHE"
echo "  « Saisir un sujet » : http://localhost:$APP_PORT/saisir-un-sujet"
echo "  Arrêter : cd $DOSSIER && docker compose -p $PROJET down"
ouvrir "$FICHE"
