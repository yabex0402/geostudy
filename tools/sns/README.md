# SNS用ショート動画（GEO STUDY）
国旗クイズ型のショート動画（縦1080×1920・18秒）を作る道具。

準備：`npm install`（d3-geo, topojson-client）。ffmpeg・rsvg-convert・Python（Pillow, numpy）が必要。
1. `node export.js` … サイトのデータから data.json と flags/ を作る（サイトの国や覚え方が増えたらやり直す）
2. `python3 make_short.py --lang en`（または ja）… out/ に mp4 と投稿用の文（json）ができる
   - まだ出していない国から選ぶ。出した国は used.json に記録する（--cc で国を指定もできる）
