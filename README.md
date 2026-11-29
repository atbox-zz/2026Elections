2026台灣地方公職人員選舉戰略戰術分析與即時開票系統
Vite + TypeScript + Bun/Node.js 網頁應用程式。

環境變數管理：根目錄包含 .env.example 與 .gitignore。
後端介面 (server.ts)：由於包含自訂的 server.ts，若專案有對外開放或部署，
需要確認是否有做好輸入驗證、CORS 限制、速率限制（Rate Limiting）以及 API 金鑰代理保護。
安全提醒：正式環境設定與金鑰管理
正式上線前，務必將環境變數設為 NODE_ENV=production，

作法一：使用 Bun 執行正式版（推薦，符合專案的 bun.lock）

1.取得程式碼與安裝正式相依套件

  在終端機 clone 儲存庫並安裝套件：
  
  git clone https://github.com/atbox-zz/2026Elections.git
  
  cd 2026Elections
  
  bun install --production
  

2.設定正式環境變數
  複製 .env.example 為 .env 並填入正式環境所需的變數（例如 API 金鑰、Port 等）
  
   cp .env.example .env

3.建置前端正式版（Vite Build）
  執行建置指令將前端打包為最佳化靜態檔案：
  
  bun run build
  
  驗證方式：終端機顯示建置成功，並產出前端輸出資料夾（通常為 dist/ 或 build/）
  
4.啟動正式伺服器（server.ts）
  以 NODE_ENV=production 執行 server.ts：
  
  NODE_ENV=production 
  
  bun run server.ts
  
  （若 package.json 內已定義 start 腳本，也可視實際腳本改用 NODE_ENV=production bun run start。）
驗證方式：終端機印出伺服器監聽的 Port（例如 3000 或 8080），
且使用瀏覽器或 curl 連線該位址能正常回應頁面或 API。

作法二：若環境改用 Node.js 執行
1.安裝套件與建置前端

  npm ci --omit=dev
  
  npm run build
  
  驗證方式：建置流程無報錯，並產生前端靜態輸出目錄。

2.以正式環境啟動 server.ts
  視你的 Node.js 版本與 package.json 設定啟動伺服器：
  
  NODE_ENV=production node --experimental-strip-types server.ts
  
  驗證方式：伺服器成功啟動並監聽指定 Port，且對外請求回傳正常狀態碼（如 200）。

常見正式上線卡關點
如果實際執行時遇到問題，通常與 package.json 的 scripts 定義、server.ts 讀取的靜態檔案路徑的 Port 設定有關。
