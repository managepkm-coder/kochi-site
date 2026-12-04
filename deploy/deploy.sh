#!/usr/bin/env bash
# KOCHI 홈페이지를 서버에 손으로 올린다. 평소에는 main 에 올리면 자동 반영되므로 쓸 일이 없다.
#   사용: HOST=<계정>@<서버> DIR=<사이트 폴더> bash deploy/deploy.sh
#
# 새 파일을 <사이트 폴더>.new 에 먼저 풀고, 다 풀리면 한 번에 바꿔 끼운다.
# 직전 버전은 <사이트 폴더>.prev 에 남는다 — 되돌리려면 두 폴더의 이름을 바꾼다.
set -euo pipefail

HOST=${HOST:?"HOST=<계정>@<서버> 를 지정하세요"}
DIR=${DIR:?"DIR=<사이트 폴더> 를 지정하세요"}

cd "$(dirname "$0")/.."

tar -czf - index.html css js assets | ssh "$HOST" "set -e
  rm -rf '$DIR.new' && mkdir -p '$DIR.new'
  tar -xzf - --no-same-owner -C '$DIR.new'
  chmod -R u=rwX,go=rX '$DIR.new'
  if [ -d '$DIR' ]; then rm -rf '$DIR.prev'; mv '$DIR' '$DIR.prev'; fi
  mv '$DIR.new' '$DIR'
  echo \"올림: \$(find '$DIR' -type f | wc -l)개 파일 → $DIR\""
