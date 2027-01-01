#!/bin/bash
# 在台北時區的 Mac mini 上安裝兩個報時：海天線（每天）、地勢（週二到週六）。重跑會覆蓋舊設定。
set -eu
SRC="$(cd "$(dirname "$0")" && pwd)"
DIR="$HOME/Library/Application Support/site-clock"
LA="$HOME/Library/LaunchAgents"
[ "$(date +%z)" = "+0800" ] || { echo "請先確認 Mac 使用台北時區"; exit 1; }
mkdir -p "$DIR" "$LA"
cp "$SRC/trigger.sh" "$DIR/trigger.sh"; chmod +x "$DIR/trigger.sh"

# add repo "時:分 時:分" "星期幾（空白＝每天）"
add() {
  repo=$1; label="com.kenny.$repo-clock"; plist="$LA/$label.plist"; slots=""
  [ -d "$DIR/$repo/.git" ] || git clone -q --depth 1 --branch main "git@github.com:GunDamnBoy/$repo.git" "$DIR/$repo"
  git -C "$DIR/$repo" config user.name site-clock
  git -C "$DIR/$repo" config user.email site-clock@users.noreply.github.com
  for t in $2; do
    h=$((10#${t%:*})); m=$((10#${t#*:}))
    for d in ${3:-every}; do
      w=""; [ "$d" = every ] || w="<key>Weekday</key><integer>$d</integer>"
      slots="$slots<dict>$w<key>Hour</key><integer>$h</integer><key>Minute</key><integer>$m</integer></dict>"
    done
  done
  cat > "$plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$label</string>
<key>ProgramArguments</key><array><string>/bin/bash</string><string>$DIR/trigger.sh</string><string>$repo</string></array>
<key>StartCalendarInterval</key><array>$slots</array>
<key>StandardOutPath</key><string>$DIR/clock.log</string>
<key>StandardErrorPath</key><string>$DIR/clock.log</string>
</dict></plist>
P
  plutil -lint "$plist" >/dev/null
  launchctl bootout "gui/$(id -u)/$label" 2>/dev/null || true
  launchctl bootstrap "gui/$(id -u)" "$plist"
}

add horizon "10:43 13:07" ""
echo "海天線：每天 10:43、13:07"
add tw-pulse "05:45 07:15" "2 3 4 5 6"
echo "地勢：週二到週六 05:45、07:15"
echo "安裝完成"
