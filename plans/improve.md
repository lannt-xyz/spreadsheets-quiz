**Tình trạng hiện tại (những gì đã có)**
- Đã có `fetchVocabulary`, `parseCSV`, `getRandomDistractors`, `shuffleArray` trong `src/utils/dataFetcher.js`.  
- Có component `Flashcard` và `Quiz`, nhưng UI đang dùng inline styles và chưa theo Tailwind.  
- `App.jsx` hiện chỉ hiển thị 1 câu + nút “Show Answer”, chưa có chế độ Quiz/Flashcard, chưa tạo 4 đáp án, chưa reset/xáo trộn.  
- Tailwind chưa được setup trong project (chưa có `tailwind.config.*`, chưa import `@tailwind` trong CSS).  

**Những việc còn thiếu so với yêu cầu**
1. **Logic Quiz**  
   - Cần tạo bộ câu hỏi từ danh sách vocab:  
     - `question = English`  
     - `answer = Vietnamese`  
     - `distractors = 3 Vietnamese khác`  
     - `options = shuffle( correct + 3 distractors )`  
   - Logic hiện có nhưng **chưa được gọi** ở `App.jsx`.

2. **UI Quiz + hiệu ứng chuyển câu**  
   - Quiz component hiện rất cơ bản, chưa dùng Tailwind, chưa có animation/transition.

3. **UI Flashcard + chuyển chế độ**  
   - Flashcard đã có nhưng chưa tích hợp vào App và chưa dùng Tailwind.

4. **Nút “Học từ mới”**  
   - Cần reset state và xáo trộn lại danh sách.

5. **Tailwind setup**  
   - Phải thêm config + import vào CSS để dùng class Tailwind.

---

**Plan chi tiết**
1. **Dữ liệu & câu hỏi quiz**
   - Tạo hàm build quiz questions từ `vocabularyData` (mỗi item -> 4 đáp án).
   - Sử dụng `getRandomDistractors` và `shuffleArray` sẵn có.
   - Đảm bảo không trùng đáp án và xử lý trường hợp ít hơn 4 từ.

2. **Chế độ Quiz**
   - Dùng Tailwind để render câu hỏi + 4 đáp án.
   - Thêm hiệu ứng chuyển câu: `transition`, `opacity` + `translate` hoặc `scale`.
   - Hiển thị feedback đúng/sai nhanh gọn.

3. **Chế độ Flashcard**
   - Dùng Tailwind + hiệu ứng flip mượt.
   - Điều hướng câu tiếp theo sau mỗi lần flip hoặc thêm nút “Next”.

4. **Chế độ chuyển đổi & reset**
   - Thêm toggle “Flashcard / Quiz”.
   - Nút “Học từ mới” -> reset state + shuffle + reset chỉ số câu.

5. **Setup Tailwind**
   - Thêm `tailwind.config.*`, `postcss.config.*` nếu thiếu.
   - Update `App.css` thành `@tailwind base; @tailwind components; @tailwind utilities;`.

6. **Kiểm thử nhanh**
   - Thử dataset ít từ (<=3) để đảm bảo logic không crash.
   - Thử chuyển đổi chế độ và reset.
