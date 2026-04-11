Yêu cầu: Xây dựng ứng dụng học từ vựng tiếng Anh từ Google Sheets (chỉ gồm 2 cột: English và Vietnamese).
Logic xử lý dữ liệu:
Fetch dữ liệu từ URL CSV của Google Sheets.
Với mỗi câu hỏi:
Câu hỏi: Là giá trị trong cột English.
Đáp án đúng: Là giá trị Vietnamese tương ứng.
Đáp án nhiễu: Agent tự động lấy ngẫu nhiên 3 giá trị Vietnamese khác từ danh sách để làm phương án sai.
Trộn ngẫu nhiên vị trí của 4 đáp án này.

Tính năng ứng dụng:
Chế độ Flashcard: Hiện từ tiếng Anh, click để lật mặt sau hiện nghĩa tiếng Việt.
Chế độ Quiz: Trắc nghiệm 4 lựa chọn (như logic trên).
Nút "Học từ mới": Reset lại danh sách và xáo trộn từ vựng.

Giao diện:
Sử dụng React và Tailwind CSS.
Thiết kế tối giản, tập trung vào từ vựng (vibe giống ứng dụng Quizlet hoặc Duolingo).
Có hiệu ứng chuyển cảnh mượt mà khi đổi câu hỏi.

Bước 1: Viết script fetch CSV và xử lý logic tạo đáp án nhiễu (distractors).
Bước 2: Tạo UI cho chế độ Quiz.
Bước 3: Tạo UI cho chế độ Flashcard (lật thẻ, hiện nghĩa tiếng Việt).
