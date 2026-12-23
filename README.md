# CAD/CAM 圖鑑

給建築、室內設計與工業設計學生的電腦輔助設計與製造圖鑑，共 24 條。每條都有可操作的圖例、三種情況的對照、常見錯誤、三系用法、可用軟體與課堂提問。

> **內容由 AI 協助編寫，可能有錯。板材、切縫、樹脂與機台數值都是常見值，尚未在實機驗證。授課與操作前，請以校內設備的規定和實測為準。**

網站：**https://zionw.github.io/cadcam-atlas/**

## 使用

用瀏覽器打開 `index.html`，不必安裝，也不必連線。講義是 `cadcam-atlas.pdf`（A4，25 頁）。

| 分類 | 條目 |
|---|---|
| 形狀的語言 | 網格、NURBS 與實體；G0–G3 連續性；高斯曲率與可展性；封閉與水密 |
| 建模方法 | 擠出、旋轉、掃掠、放樣；視覺化程式的資料流；曲面分割 |
| 從模型到檔案 | 單位與比例；曲面轉網格的精度；切割線稿與圖層；公差與鬆緊配合；材料厚度與切縫補償 |
| 切割與切削 | 雷射切割；三軸 CNC（概念介紹）；雷切材料與安全 |
| 加法製造 | FDM、SLA、SLS 比較；切層與層高；懸空與支撐；列印方向與強度；光固化後處理 |
| 成形與組裝 | 曲面展開；板材接榫；肋板交錯結構 |
| 驗證 | 誤差累積 |

機台動畫有三支：「切層與層高」的 FDM 熱端、「雷射切割」的切割順序、「光固化後處理」的列印與排液。

## 檔案

- `index.html`：版型、樣式，以及曲率、層高、接榫三條
- `entries-1.js`、`entries-2.js`：其餘 21 條的文字與圖
- `geometry.js`、`kit.js`：幾何公式與共用繪圖工具
- `app.js`：總清單、搜尋、換頁與動畫
- `machines.mjs`：產生 `machines.js` 與 `machines.css`（需要 anatomy skill；只看網頁時不必執行）
- `pdf.sh`：用 Google Chrome 重新輸出 PDF（macOS）

檢查：

```bash
node geometry.test.js && node entries.test.js && node anim.test.js
```

## 來源

- 版型與色票沿用 [Grasshopper 2 電池圖鑑](https://github.com/ZionW/grasshopper2-atlas)
- 等角機台圖以 anatomy 繪圖工具產生（MIT，Copyright (c) 2026 Ryan），授權全文見 `THIRD-PARTY.txt`
- 軟體名稱與商標屬各自的公司所有，本圖鑑為非官方教學資料
