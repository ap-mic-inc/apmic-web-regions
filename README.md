# APMIC 地區版網站（美國版、日本版）

這個 repo 放 APMIC 官網的兩個獨立地區版，從 [ap-mic-inc/apmic-new-web](https://github.com/ap-mic-inc/apmic-new-web) 拆分出來。中文版與台灣英文版（`en/`）仍在原 repo。

| 資料夾 | 內容 | 負責人 |
| --- | --- | --- |
| `us/` | 美國版，給美國客戶 | @jerrywu2013 |
| `jp/` | 日本版，給日本客戶 | @jerrywu2013 |
| `us2/` | 美國版概念稿，不對外連結 | @jerrywu2013 |

## 測試網址

- 美國版：<https://ap-mic-inc.github.io/apmic-web-regions/us/>
- 日本版：<https://ap-mic-inc.github.io/apmic-web-regions/jp/>

由 `main` 分支直接發布（GitHub Pages），推送後約一分鐘更新。目前設定為不被搜尋引擎收錄（`robots.txt` 與 `noindex`）。

## 檔案說明

- `static/`：CSS、JavaScript 與圖示，拆分時從原 repo 複製一份，之後在這裡獨立維護。
- `media/`：只包含地區版頁面用到的圖片（拆分時複製）。新增圖片請放在這裡，不要覆蓋現有檔案。
- 原本連到中文版或台灣英文版頁面的相對連結，拆分時已改成 `https://www.apmic.ai/...` 的絕對網址。

## 本機預覽

```bash
python3 -m http.server 8000
```

開 <http://localhost:8000/us/> 或 <http://localhost:8000/jp/>。

## 修改流程

這裡的 HTML 就是正本，沒有後台。修改請開分支、發 PR 合併到 `main`。
