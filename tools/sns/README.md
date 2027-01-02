# SNS用ショート動画（GEO STUDY）
国旗クイズ型のショート動画（縦1080×1920・10秒・声つき）を作る道具。

準備：`npm install`（d3-geo, topojson-client）と `pip install --break-system-packages kokoro-onnx soundfile "misaki[ja]"`。
ffmpeg・rsvg-convert・Python（Pillow, numpy）が必要。声のモデルは初回に GitHub から models/ へ自動で落とす（約350MB）。
日本語の読み上げには huggingface.co（*.huggingface.co, *.hf.co）への接続が必要なことがある。
1. `node export.js` … サイトのデータから data.json と flags/ を作る（サイトの国や覚え方が増えたらやり直す）
2. `python3 make_short.py --lang en`（または ja）… out/ に mp4 と投稿用の文（json）ができる
   - カテゴリー（--cat、今は flag）ごと・言語ごとに、まだ出していない国から選ぶ。出した国は used.json に記録
   - --cc で国を指定、--voice で声を変えられる（例 am_puck, jf_alpha）
