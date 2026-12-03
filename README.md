# Báo Cáo Bài Tập Lớn — Lập Trình Web

## Thông Tin Sinh Viên
- **Họ và tên:** Đoàn Minh Quân
- **Mã sinh viên:** K235480106058
- **Lớp:** [Điền tên lớp của bạn]
- **Tên học phần:** Lập trình Web
- **Repository:** `BTL_Web_DoanMinhQuan_K235480106058`
- **Tên miền triển khai thực tế (Cloudflare Tunnel):**
  - **Website 1 (Bài tập 1):** `https://web1.tenmiencuaban.id.vn`
  - **Website 2 (Bài tập 2):** `https://web2.tenmiencuaban.id.vn`

---

## Bài Tập 1: Xây Dựng Hạ Tầng Máy Chủ Và Triển Khai Đa Tên Miền (Multi-Domain Hosting)

### 1.1. Thiết lập môi trường Linux & Docker Compose
Khởi tạo môi trường Linux (WSL / Máy ảo Ubuntu), tổ chức cây thư mục dự án mang định danh sinh viên `BTL_Web_DoanMinhQuan_K235480106058`, cài đặt và kiểm tra phiên bản Docker cùng Docker Compose.

```bash
sudo apt update
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
docker --version && docker compose version
```

<!-- Chụp toàn màn hình (Full-screen) hiển thị URL/Terminal + Taskbar ngày giờ hệ thống, kéo thả ảnh trực tiếp vào khung soạn thảo README trên GitHub để thay thế dòng dưới -->
![Minh chứng cài đặt môi trường Linux và Docker Compose](images/bt1_env_docker.png)

---

### 1.2. Cấu hình `docker-compose.yml` và khởi chạy 5 dịch vụ
Hệ thống gồm 5 container chạy trên mạng nội bộ `btlnet`: `nginx_k235480106058`, `nodered_k235480106058`, `mariadb_k235480106058`, `phpmyadmin_k235480106058` và `cloudflared_k235480106058`.

```yaml
# BTL Web - Đoàn Minh Quân - K235480106058
name: btl_web_doanminhquan_k235480106058

services:
  nginx:
    image: nginx:1.27-alpine
    container_name: nginx_k235480106058
    restart: unless-stopped
    environment:
      - DOMAIN_1=${DOMAIN_1}
      - DOMAIN_2=${DOMAIN_2}
    volumes:
      - ./nginx/templates:/etc/nginx/templates:ro
      - ./sites/site1:/usr/share/nginx/sites/site1:ro
      - ./sites/site2:/usr/share/nginx/sites/site2:ro
    depends_on:
      - nodered
    networks: [btlnet]

  nodered:
    image: nodered/node-red:latest
    container_name: nodered_k235480106058
    restart: unless-stopped
    environment:
      - TZ=Asia/Ho_Chi_Minh
    volumes:
      - ./nodered/data:/data
    networks: [btlnet]

  mariadb:
    image: mariadb:11
    container_name: mariadb_k235480106058
    restart: unless-stopped
    environment:
      - MARIADB_ROOT_PASSWORD=${MARIADB_ROOT_PASSWORD}
      - MARIADB_DATABASE=${MARIADB_DATABASE}
      - MARIADB_USER=${MARIADB_USER}
      - MARIADB_PASSWORD=${MARIADB_PASSWORD}
    volumes:
      - ./mariadb/data:/var/lib/mysql
    networks: [btlnet]

  phpmyadmin:
    image: phpmyadmin:latest
    container_name: phpmyadmin_k235480106058
    restart: unless-stopped
    environment:
      - PMA_HOST=mariadb
    depends_on:
      - mariadb
    networks: [btlnet]

  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: cloudflared_k235480106058
    restart: unless-stopped
    command: tunnel --no-autoupdate run --token ${CF_TUNNEL_TOKEN}
    depends_on:
      - nginx
    networks: [btlnet]

networks:
  btlnet:
    driver: bridge
```

<!-- Ảnh chụp Full-screen lệnh docker compose up -d và docker compose ps -->
![Minh chứng khởi chạy 5 container Docker Compose](images/bt1_docker_compose_ps.png)

---

### 1.3. Cấu hình Nginx Virtual Host & Cloudflare Tunnel
Cấu hình Nginx phục vụ 02 website độc lập (`${DOMAIN_1}` và `${DOMAIN_2}`) thông qua cơ chế template và kết nối Cloudflare Tunnel (`cloudflared_k235480106058`) định tuyến công khai từ Internet về `http://nginx:80`. Cả 02 website đều hiển thị đầy đủ thông tin định danh của sinh viên (**Đoàn Minh Quân – K235480106058 – Lớp – Tên học phần**).

```nginx
# nginx/templates/site1.conf.template
server {
    listen 80;
    server_name ${DOMAIN_1};

    root /usr/share/nginx/sites/site1;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

<!-- Ảnh chụp Full-screen cấu hình Public Hostnames trên Cloudflare Zero Trust -->
![Minh chứng cấu hình Cloudflare Tunnel](images/bt1_cloudflare_tunnel.png)

<!-- Ảnh chụp Full-screen trình duyệt truy cập Website 1 qua tên miền phụ thật (hiển thị rõ URL và Taskbar) -->
![Minh chứng vận hành Website 1 qua tên miền thật](images/bt1_web1_browser.png)

<!-- Ảnh chụp Full-screen trình duyệt truy cập Website 2 qua tên miền phụ thật (hiển thị rõ URL và Taskbar) -->
![Minh chứng vận hành Website 2 qua tên miền thật](images/bt1_web2_browser.png)

---

### 1.4. Tổng kết và bài học kinh nghiệm (Bài tập 1)
- **Lỗi gặp phải:**
  - Khi cấu hình Public Hostname trên Cloudflare Zero Trust ban đầu, Service URL trỏ nhầm về `http://localhost:80` khiến trình duyệt báo lỗi `502 Bad Gateway` do container `cloudflared_k235480106058` chạy tách biệt không gian mạng với `nginx_k235480106058`.
  - Ở lần khởi chạy đầu tiên, biến môi trường `${DOMAIN_1}`, `${DOMAIN_2}` trong cấu hình Nginx không tự nhận giá trị nếu đặt tệp trực tiếp trong `/etc/nginx/conf.d/` thay vì `/etc/nginx/templates/`.
- **Phương pháp khắc phục:**
  - Sửa đích định tuyến trên Cloudflare Tunnel thành `http://nginx:80` để tận dụng cơ chế phân giải DNS nội bộ trong mạng bridge `btlnet` và khai báo đầy đủ thông số vào tệp `.env` (được bảo vệ bởi `.gitignore`).
  - Đặt cấu hình dưới dạng `.conf.template` trong thư mục `./nginx/templates` để image `nginx:1.27-alpine` tự động chạy `envsubst` sinh tệp cấu hình hoàn chỉnh khi khởi động.
- **Kiến thức rút ra:**
  - Nắm vững cách tổ chức hạ tầng đa container bằng Docker Compose, cơ chế phân luồng Virtual Host theo `server_name` của Nginx và kỹ thuật xuất bản dịch vụ web nội bộ ra Internet an toàn với chứng chỉ HTTPS tự động qua Cloudflare Tunnel.

---

## Bài Tập 2: Xây Dựng Và Tích Hợp Dịch Vụ API

### 2.1. Cơ sở dữ liệu MariaDB & quản trị qua phpMyAdmin
Khởi tạo dịch vụ cơ sở dữ liệu MariaDB (`mariadb_k235480106058`) với cơ sở dữ liệu `btl_web` và quản trị dữ liệu thông qua giao diện web phpMyAdmin (`phpmyadmin_k235480106058`).

<!-- Ảnh chụp Full-screen giao diện quản trị phpMyAdmin / MariaDB -->
![Minh chứng cơ sở dữ liệu MariaDB trên phpMyAdmin](images/bt2_phpmyadmin_mariadb.png)

---

### 2.2. Xây dựng Backend API trên Node-RED
Thiết kế luồng xử lý RESTful API tại endpoint `/api/tacke` trên container `nodered_k235480106058` sử dụng các node `http in` (`GET /api/tacke`), `function` (`nodered/api_tacke.js` thực hiện lọc theo `?min=`, tìm kiếm theo `?q=`, sắp xếp `?sort=asc|desc`, phân loại & tính tổng/trung bình) và `http response` trả dữ liệu JSON về cho client.

<!-- Ảnh chụp Full-screen luồng Node-RED và kết quả JSON trả về tại https://<DOMAIN_2>/api/tacke -->
![Minh chứng luồng Backend API trên Node-RED](images/bt2_nodered_flow.png)

![Minh chứng kiểm thử endpoint API JSON qua tên miền thật](images/bt2_api_json_browser.png)

---

### 2.3. Định tuyến Reverse Proxy trên Nginx & tích hợp Frontend HTML/JS
Cấu hình `location /api/` và `proxy_pass` trên Nginx (`nginx/templates/site2.conf.template`) chuyển tiếp yêu cầu `/api/` tới `http://nodered:1880/api/`, kết hợp mã nguồn HTML/JavaScript (`fetch`) trên giao diện Website 2 (`sites/site2/index.html`) để tải và hiển thị dữ liệu lên bảng.

```nginx
# nginx/templates/site2.conf.template
server {
    listen 80;
    server_name ${DOMAIN_2};

    root /usr/share/nginx/sites/site2;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location /api/ {
        proxy_pass http://nodered:1880/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```html
<!-- sites/site2/index.html (Đoạn mã tích hợp fetch gọi API) -->
<script>
  async function taiDuLieu() {
    const q = document.getElementById('q').value;
    const min = document.getElementById('min').value;
    const sort = document.getElementById('sort').value;
    const params = new URLSearchParams({ q, min, sort });

    const res = await fetch(`/api/tacke?${params.toString()}`);
    const data = await res.json();

    document.getElementById('thongke').innerText =
      `Tổng: ${data.tong} | Trung bình: ${data.trungbinh}`;
    document.getElementById('bang-dulieu').innerHTML = data.dssv
      .map(sv => `<tr><td>${sv.hang}</td><td>${sv.name}</td><td>${sv.money}</td><td>${sv.loai}</td></tr>`)
      .join('');
  }
  taiDuLieu();
</script>
```

<!-- Ảnh chụp Full-screen giao diện Website 2 gọi API thành công qua tên miền thật (hiển thị rõ URL, Taskbar và thông tin sinh viên) -->
![Minh chứng giao diện Web Bài tập 2 gọi API thành công](images/bt2_web2_fetch_browser.png)

---

### 2.4. Tổng kết và bài học kinh nghiệm (Bài tập 2)
- **Lỗi gặp phải:**
  - Gặp lỗi CORS và HTTPS Mixed Content nếu gọi trực tiếp từ giao diện HTTPS sang cổng nội bộ `1880` của Node-RED; đồng thời gặp lỗi lệch đường dẫn (`404 Cannot GET`) do không đồng nhất dấu gạch chéo cuối giữa `location /api/` và `proxy_pass`.
  - Khi người dùng để trống tham số lọc `min` trên giao diện web, giá trị truyền sang API dễ gây lỗi ép kiểu `NaN`.
- **Phương pháp khắc phục:**
  - Thiết lập Nginx làm Reverse Proxy với `location /api/` trỏ về `http://nodered:1880/api/` và gọi đường dẫn tương đối `/api/tacke` trong hàm `fetch()` để giữ nguyên Origin HTTPS.
  - Chuẩn hóa kiểm tra dữ liệu đầu vào bằng `Number.isFinite()` và `.trim().toLowerCase()` trong Function node của Node-RED trước khi lọc và tính toán.
- **Kiến thức rút ra:**
  - Hiểu rõ cơ chế hoạt động của Reverse Proxy (`proxy_pass`) giúp bảo vệ dịch vụ backend (không cần mở cổng Node-RED ra Internet) và loại bỏ hoàn toàn xung đột CORS.
  - Thành thạo quy trình xây dựng RESTful API chuẩn JSON trên Node-RED kết hợp lập trình bất đồng bộ `fetch` (`async/await`) ở phía Frontend.