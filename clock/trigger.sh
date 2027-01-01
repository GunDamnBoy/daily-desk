#!/bin/bash
# 報時：更新某個 repo 的 trigger 檔，讓 GitHub 立刻開始更新。用法：trigger.sh horizon
# 只在獨立副本裡操作，不碰你平常用的資料夾。
set -u
NAME="${1:?要給 repo 名稱}"
cd "$(dirname "$0")/$NAME" || exit 1
export GIT_SSH_COMMAND="ssh -o BatchMode=yes -o ConnectTimeout=20" TZ=Asia/Taipei
[ "$(git config --get remote.origin.url)" = "git@github.com:GunDamnBoy/$NAME.git" ] || { echo "遠端網址不對，停止"; exit 1; }
for i in 1 2 3 4 5; do
  if git fetch -q --depth 1 origin main && git checkout -q -f --detach FETCH_HEAD && [ -f trigger ] \
     && date '+%F %T' > trigger && git commit -q -m "clock: $(date '+%F %H:%M')" -- trigger && git push -q origin HEAD:main; then
    echo "$(date '+%F %T') $NAME 已報時（第 $i 次）"; exit 0
  fi
  echo "$(date '+%F %T') $NAME 第 $i 次失敗"
  [ "$i" -lt 5 ] && sleep "${RETRY:-60}"
done
echo "改由 GitHub 排程備援"; exit 1
