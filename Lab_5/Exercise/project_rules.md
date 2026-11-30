# PROJECT RULES — LAB 5 WEB

Các quy tắc này được tổng hợp từ `Lab_4/Exercise/Ex_1/PROJECT_RULE.md` và điều chỉnh theo nội dung `Lab 5 Web.pdf`. Khi quy tắc mẫu Lab 4 không phù hợp với kiến trúc Lab 5, dùng hợp đồng Lab 5 dưới đây. Phạm vi công việc cụ thể phải theo `task_decomposition.md` và yêu cầu trực tiếp của người dùng.

## 1. Quy tắc làm việc

- Không tự ý xóa thư mục, file hoặc dòng code.
- Không tự ý thêm chức năng, dữ liệu, ảnh, comment hoặc folder ngoài phạm vi yêu cầu. Không tự tạo URL ảnh hay bịa dữ liệu esports.
- Đọc `task_decomposition.md` trước khi code và chỉ thực hiện sub-task được yêu cầu; không hoàn thành toàn bộ dự án trong một lần.
- Làm từng bước nhỏ, giữ đúng vị trí và tên file hợp lý. Trước khi tạo file, kiểm tra file tương tự để tránh trùng lặp và báo rõ file mới được tạo.
- Không tự commit hoặc sửa nội dung commit của người dùng. Nếu được yêu cầu commit, mỗi commit chỉ chứa một thay đổi độc lập và dùng Conventional Commits.
- Không thêm comment không cần thiết. Comment cần thiết phải ngắn, rõ và không chứa ký tự trang trí.

## 2. Stack và dependency

- Client theo Lab 5: React 19, Vite, JavaScript hiện đại, functional components, hooks, HTML/CSS chuẩn.
- Server theo Lab 5: Express 5, Mongoose 8, REST API, async/await và xử lý lỗi rõ ràng.
- Dùng CSS native, CSS Modules hoặc cấu trúc CSS hiện có của repo; không thêm thư viện UI cũ như Material-UI v4, Ant Design v4, `react-ticker`, Firebase v8 namespace SDK, hay styled-components cho phần Lab 5.
- Không dùng jQuery hoặc CDN CSS/JS ngoài.
- Tailwind chỉ được dùng nếu chính sub-task/đề Lab 5 đang triển khai yêu cầu rõ ràng; không suy rộng từ một ví dụ trên slide.
- Không tự cài package mới nếu chưa cần thiết cho sub-task được yêu cầu.

## 3. Secrets và cấu hình môi trường

- Không hardcode connection string, private key, token hoặc secret.
- Cấu hình phía client dùng biến `import.meta.env.VITE_*` phù hợp với Vite; chỉ đưa giá trị được phép công khai vào client.
- Cấu hình bí mật phía server dùng `process.env`, ví dụ `MONGODB_URI` và credential server.
- Không commit `.env` chứa secrets. Tôn trọng `.gitignore` và cấu trúc cấu hình hiện có.

## 4. Reducer, Context và dữ liệu dẫn xuất

- Reducer phải thuần: cùng state/action cho cùng kết quả; không gọi API, sửa DOM, tạo kết nối hay gây side effect bên trong reducer.
- Tách `AppStateContext` và `AppDispatchContext` khi dùng kiến trúc Lab 5 để dispatch-only consumers không rerender chỉ vì state đổi.
- Không lưu giá trị có thể suy ra từ props/state nếu có thể tính trực tiếp trong render; pagination, filtered lists, totals và trạng thái dẫn xuất không được đồng bộ bằng useEffect dư thừa.
- Cập nhật collection bất biến; dùng spread hoặc phương thức không mutate. Không gọi trực tiếp `.push()`/`.sort()` trên state.
- Dùng `_id` ổn định làm React key, không dùng array index cho danh sách dữ liệu.

## 5. Effects, async và lifecycle

- Chỉ dùng `useEffect` để đồng bộ với hệ thống bên ngoài như DOM, network, observer, WebSocket, stream hoặc WebMCP; không dùng effect cho phép tính render thuần.
- Fetch trong effect phải hỗ trợ hủy bằng `AbortController` và không cập nhật state sau khi signal đã abort.
- Mọi `IntersectionObserver`, listener, subscription, socket, Change Stream và WebMCP tool phải có cleanup phù hợp.
- Khi thiết lập kết nối Pusher, dependency không được chứa mảng messages; dùng room ID và dispatch ổn định theo hợp đồng hook, rồi unbind, unsubscribe và disconnect khi teardown.
- Bắt lỗi từ `video.play()` promise; không để promise rejection không được xử lý.

## 6. API và Mongoose

- Dùng Mongoose 8 với async/await; không dùng callback API cũ hoặc connection flags lỗi thời.
- Validate payload phía server trước khi ghi dữ liệu; trả status code phù hợp và không để unhandled promise rejection.
- Bộ đếm endorsements phải là số không âm và tăng bằng atomic `$inc`; không dùng read-modify-write.
- Luồng idempotent của Homework 1 phải ghi signature có unique index `{ reelId, voterHash }`; chỉ tăng bộ đếm khi insert thành công và trả HTTP 409 khi gặp duplicate key E11000.
- Dùng CORS theo cấu hình cần thiết của ứng dụng; không mở rộng quyền truy cập tùy tiện.

## 7. Realtime và xác thực

- Firebase client dùng SDK modular v10+ (`initializeApp`, `getAuth`, các hàm modular liên quan), không dùng namespace API v8.
- Endpoint ghi dữ liệu/chat phải xác thực Firebase ID token phía server trước khi persist.
- Change Stream phải phát đúng các trường cần thiết, kèm ID ổn định; xử lý lỗi stream theo phạm vi sub-task.
- Giữ một kết nối socket hoạt động cho mỗi room lifecycle; teardown đầy đủ khi đổi room hoặc unmount.

## 8. WebMCP và an toàn agent

- Kiểm tra khả năng hỗ trợ `navigator.modelContext` trước khi đăng ký tool.
- Tool chỉ đọc phải mô tả rõ schema, không gây thay đổi dữ liệu và dùng `readOnlyHint: true` khi API hỗ trợ.
- Mọi tool có tác động thay đổi state, gửi tin nhắn hoặc tạo yêu cầu mutation phải gọi và chờ `client.requestUserInteraction()` trước khi gửi request.
- Nếu người dùng từ chối consent, không thực hiện mutation.
- Unregister tool khi component/hook kết thúc lifecycle.

## 9. Semantic UI, media và responsive accessibility

- Ưu tiên landmark HTML, button thật cho thao tác, label gắn với control và trạng thái ARIA phù hợp.
- Reels dùng vertical scroll snap, `object-fit: cover`, IntersectionObserver theo ngưỡng được yêu cầu và pause media ngoài màn hình.
- Layout phải responsive; khi áp dụng tiêu chí PDF, đảm bảo touch target tối thiểu 44×44px và contrast văn bản ít nhất 4.5:1.
- Hình ảnh nếu được yêu cầu phải có alt phù hợp; không tự thêm ảnh hoặc nguồn ảnh.
- Respect `prefers-reduced-motion` khi có chuyển động UI.

## 10. Quy trình AI và kiểm chứng

1. Chia công việc theo một sub-task trong `task_decomposition.md`.
2. Xác định contract component, event, payload, response và schema trước khi triển khai.
3. Thực hiện đúng một sub-task mỗi lượt, không sinh thay đổi monolithic.
4. Đối chiếu kết quả với acceptance criteria của sub-task và ghi nhận lỗi AI thực tế vào `AI_FAILURE_AUDIT.md` khi file đó thuộc phạm vi yêu cầu.

Các anti-pattern Lab 5 cần tránh: dependency `[messages]` gây reconnect, Firebase v8 namespace, Mongoose callback/legacy options, package UI đã deprecated, và mutation WebMCP không có consent.
