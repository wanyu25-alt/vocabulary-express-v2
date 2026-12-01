# 建立新的 GitHub 專案（大約 15 分鐘）

資料夾已經準備好：「文件」→ `GitHub` → `vocabulary-express-v2`。**舊專案 `1124-1-TEST` 完全不用動。**

## A. 把資料夾加入 GitHub Desktop
1. 打開 GitHub Desktop，上方選單 **File → Add Local Repository…**
2. 按 **Choose…**，選「文件」→ `GitHub` → `vocabulary-express-v2`，按 **Add Repository**。
3. 看左上角 **Current Repository**，確認是 `vocabulary-express-v2`，**不是** `1124-1-TEST`。

## B. 第一次存檔（Commit）
4. 左邊會列出三千多個檔案，這是正常的，全部保持勾選。
5. 左下角 Summary 輸入「新版第 02 階段」，按 **Commit to main**。

## C. 上傳（Publish）
6. 按上方 **Publish repository**。
7. Name 保持 `vocabulary-express-v2`。
8. **取消勾選「Keep this code private」**。免費帳號的專案要公開，才能開網站。
9. 按 **Publish Repository**。檔案約 50 MB，依網路速度可能要幾分鐘，中途不要關閉。

## D. 開啟網站
10. 選單 **Repository → View on GitHub**，瀏覽器會打開專案頁。
11. 按上方 **Settings** → 左邊 **Pages**。
12. Source 選 **Deploy from a branch**；Branch 選 **main**、資料夾選 **/ (root)**，按 **Save**。
13. 等 2～10 分鐘後打開：<https://wanyu25-alt.github.io/vocabulary-express-v2/>

## E. 確認成功
- 首頁看到「聽讀練習、口語練習、綜合練習」。
- 選一種模式，會看到四個學習站。
- 打開舊網站，學生、星星和紀錄都和以前一樣。

## 需要知道的事
- **新網站是空白的**：學生名單、星星、紀錄從零開始，舊網站的資料不會自動過來。
- **想帶自訂教材**：舊網站「後台更改 → 資料搬家與備份 → 匯出教材」，再到新網站放入。這樣不會帶學習紀錄。
- **不要匯入「完整備份」**：它會把舊學習紀錄也帶進來。真的需要帶學生名單和星星時，匯入後再到「🧱 學習架構」清除舊紀錄。
- **麥克風**：同一個帳號的網站共用麥克風授權，這是正常的。
- 學生資料、備份檔已列在 `.gitignore`，不會被上傳。請不要把它們放進這個資料夾。
