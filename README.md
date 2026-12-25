# SUN SUN LEARNING CENTER 莘莘學社 官方網站

**SUN SUN LEARNING CENTER 莘莘學社** 官方靜態網站（`https://sunsunhk.github.io/`），視覺風格源自品牌標誌（暖陽黃 `#FFB800`、活力橙 `#F26522`、書本亮藍 `#0095E8`、學院深藍 `#1B237E` 及暖紙白 `#FFFDF8`）。

## 如何上載及發佈最新海報

### 方法 1：直接使用網頁版「海報發佈管理」（最方便）
1. 打開 **`https://sunsunhk.github.io/admin.html`**（亦可從網站頁尾點擊「海報發佈管理」）。
2. 首次使用時按頁面指示建立 1 組僅限本 repo `Contents: Read and write` 權限的 GitHub Fine-grained Token 並儲存在自己瀏覽器內。
3. 拖放海報圖片、輸入標題及簡介，按 **「立即上載並發佈至網站」**，約 1 分鐘後便會自動出現於首頁「最新消息」區；亦可於同頁排序或下架舊海報。

### 方法 2：直接於 GitHub 網頁更新
1. 將海報圖片上載至 `assets/posters/` 資料夾。
2. 編輯 `data/news.json`，在陣列最上方新增一筆海報資料並 Commit 至 `main` 即可。

## 快速更新聯絡資料

- 加入官方電郵、WhatsApp 號碼或詳細室號：修改 `index.html` 中 `#contact` 區塊內的聯絡資訊卡片即可。
