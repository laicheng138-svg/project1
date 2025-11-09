# 健保署健康通行證 VC 申請 & 中山醫院病歷驗證 — 說明文件 (readme.md)

> 目標：在 **macOS** 上以 **Node.js v22.20.0** 啟動兩個服務：  
> 1) 健保署智慧健康通行證系統的 **通行證 VC 卡片申請服務**（`index.html`、`apply (v2).html`、`server.js`）  
> 2) 中山醫院醫事系統的 **病歷驗證查詢服務**（`his (1).html`、`server.js`）

---

## 1. 專案結構建議

為避免兩個 `server.js` 名稱相同、相依套件不同與同埠衝突，建議拆成兩個資料夾：

```
project-root/
├─ issuer-service/        # 健保署 VC 申請服務
│  ├─ index.html
│  ├─ apply (v2).html
│  └─ server.js
└─ hospital-service/      # 中山醫院病歷驗證服務
   ├─ his (1).html
   └─ server.js
```

> 如果你已放在同一路徑，也可分別在兩個終端視窗中切換目錄執行；**但兩個服務預設都使用 3000 埠，無法同時啟動**。要同時執行，請把其中一個 `server.js` 的 `port` 改為 `3001`（或其他未使用埠）。

---

## 2. 在 macOS 安裝 / 檢查 Node.js v22.20.0

### 2.1 下載安裝（二擇一）
- 從 [Node.js 官方網站] 下載 macOS 安裝程式（.pkg），選 **v22.20.0**。  
- 或使用 Homebrew：
  ```bash
  brew install node@22
  brew link --overwrite node@22
  ```

### 2.2 驗證版本
```bash
node -v
# 期望輸出：v22.20.0
npm -v
```

---

## 3. 服務一：健保署「通行證 VC 卡片申請」

### 3.1 進入資料夾並安裝依賴
```bash
cd issuer-service
npm init -y
npm i express body-parser cors node-fetch
```

### 3.2 啟動後端
```bash
node server.js
# 預設 http://localhost:3000
```

### 3.3 開啟前端頁面
1. 用檔案總管（Finder）或 VS Code 直接雙擊開啟 `index.html`。  
2. `index.html` 會導向 `apply (v2).html`，該頁面送出表單後會對 `http://localhost:3000/apply` 發送 POST。  
3. 頁面下方會顯示送出的 5 個欄位與後端 API 回傳結果；若回傳包含 `qrCode`（Base64 PNG），頁面會顯示 QR Code 圖片。

### 3.4 常見問題
- 兩個服務都吃 3000 埠，**若另一個服務（病歷驗證）也在跑，請先關閉或改埠**。  
- macOS 第一次啟動時若出現防火牆提示，請允許連線。  
- 後端程式中已啟用 CORS 與 JSON 解析，前端可直接以 `fetch` 呼叫。

---

## 4. 服務二：中山醫院「病歷驗證查詢」

### 4.1 進入資料夾並安裝依賴
```bash
cd hospital-service
npm init -y
npm i express uuid axios cors
```

### 4.2 啟動後端
```bash
node server.js
# 預設 http://localhost:3000
# 若 3000 已被佔用，請修改 server.js 中的 port 為 3001，再以 http://localhost:3001 對應前端
```

### 4.3 開啟前端頁面
1. 直接以瀏覽器開啟 `his (1).html`。  
2. 按 **「申請病歷驗證」**：前端會呼叫 `GET /get-qrcode` 以取得 `transactionId` 與 `qrcodeImage`（Base64）。  
3. 之後按 **「取得病歷」**：前端會把 `transactionId` 送到 `POST /get-case-result`，並在頁面顯示回傳 JSON，同時將病歷基本欄位動態填入畫面。

### 4.4 常見問題
- 若 `取得病歷` 顯示缺少 `transactionId`，請先成功走過 **申請病歷驗證** 步驟。  
- 這是 **Sandbox** API 與測試 Token，請勿用於正式環境；切換正式環境時需更新 API 網址與 Access-Token。

---

## 5. 執行情境（End-to-End 範例）

### 情境 A：民眾申請健康通行證 VC（Issuer Service）
1. 開啟終端機並啟動 Issuer 後端：`node server.js`。  
2. 瀏覽器開 `index.html` → 輸入手機 → 進入 `apply (v2).html`。  
3. 在 `apply (v2).html` 輸入 **緊急聯絡人電話、姓名、身分證字號、出生年月日、過敏史** → 送出。  
4. 頁面會列出你送出的 5 項資料，以及後端代為呼叫「憑證發行 Sandbox API」的回傳結果。若 API 回傳 `qrCode` 欄位，頁面會顯示 QR 圖。

### 情境 B：醫院端查驗病歷（Hospital Service）
1. 開啟終端機並啟動 Hospital 後端：`node server.js`。  
2. 瀏覽器開 `his (1).html` → 按「申請病歷驗證」取得 **QRCode 與 transactionId**。  
3. 民眾以手機錢包 App 掃碼同意後（Sandbox 模擬），按「取得病歷」→ 前端帶 `transactionId` 送 `POST /get-case-result`。  
4. 頁面顯示回傳 JSON，並把 **身分證字號、姓名、出生日期** 等欄位填入「病歷資訊」。

---

## 6. 疑難排解

- **EADDRINUSE: port 3000**：已有服務佔用 3000 埠。請關閉另一個服務或修改其中一個 `server.js` 的 `port`（例如 3001）。  
- **CORS 錯誤**：兩個後端都已開啟 CORS。若仍出錯，確認你是以 `http://localhost:<port>` 呼叫，且頁面未被瀏覽器阻擋 Mixed Content。  
- **Node 版本不符**：請確認 `node -v` 為 **v22.20.0**。若不是，請重新安裝或切換版本管理器（如 nvm）。

---

## 7. 版本資訊
- Node.js 版本：**v22.20.0**
- 服務：Issuer（VC 申請）、Hospital（病歷驗證）
- 狀態：Sandbox 測試用途

---

### 祝開發順利！
