#!/bin/bash
# 在這台電腦開啟測試版（不會上傳）。關閉：關掉這個視窗。
cd "$(dirname "$0")/.." || exit 1
PORT=8201
(sleep 1; open "http://localhost:$PORT/index.html") &
python3 -m http.server $PORT --bind 127.0.0.1
