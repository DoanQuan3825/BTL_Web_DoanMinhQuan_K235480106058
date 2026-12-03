# BTL_Web_DoanMinhQuan_K235480106058

- **Họ tên:** Đoàn Minh Quân
- **MSSV:** K235480106058
- **Lớp:** K59KMT.01
- **Học phần:** Phát triển ứng dụng web

Bài tập 1: đa tên miền (Nginx virtual host) trên Docker Compose + Cloudflare Tunnel.
Bài tập 2: RESTful API bằng Node-RED, Nginx `proxy_pass`, frontend gọi bằng `fetch`.

## Cấu trúc

```
docker-compose.yml          # nginx, nodered, mariadb, phpmyadmin, cloudflared
.env.example                # mẫu biến môi trường (copy thành .env)
nginx/templates/            # site1.conf.template, site2.conf.template
sites/site1, sites/site2    # 2 website (index.html)
nodered/data/flows.json     # flow API: http in -> function -> http response
nodered/api_tacke.js        # mã nguồn function node (để đọc)
```

## 1. Cài môi trường (Ubuntu trong WSL / VirtualBox / VMware / Hyper-V)

```bash
sudo apt update
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER   # đăng xuất/đăng nhập lại
docker --version && docker compose version
```

## 2. Cấu hình Cloudflare Tunnel

1. Cloudflare Zero Trust -> Networks -> Tunnels -> Create tunnel (Cloudflared), copy **token**.
2. Thêm 2 Public Hostname, cả hai trỏ về service `HTTP` `nginx:80`:
   - `web1.tenmiencuaban...` -> `http://nginx:80`
   - `web2.tenmiencuaban...` -> `http://nginx:80`
3. (Tuỳ chọn) thêm `pma.tenmiencuaban...` -> `http://phpmyadmin:80`, `nodered.tenmiencuaban...` -> `http://nodered:1880`.

## 3. Chạy

```bash
cp .env.example .env
nano .env            # điền DOMAIN_1, DOMAIN_2, CF_TUNNEL_TOKEN, mật khẩu DB
docker compose up -d
docker compose ps
```

## 4. Kiểm tra

- `https://<DOMAIN_1>` và `https://<DOMAIN_2>`: hai website khác nhau, đều hiển thị thông tin sinh viên.
- API: `https://<DOMAIN_1>/api/tacke` (cũng gọi được qua DOMAIN_2).

Ví dụ phản hồi:

```json
{"ok":1,"msg":"thành công","tong":2658,"trungbinh":380,
 "dssv":[{"name":"Linh","money":789,"hang":1,"loai":"Giàu"}, "..."]}
```

Tham số: `?min=200` (lọc), `?sort=asc|desc` (sắp xếp), `?q=david` (tìm tên).

## Thuật toán API

Lọc theo tiền tối thiểu và tên -> sắp xếp -> gán hạng và phân loại (Giàu >= 500, Khá >= 200, Thường) -> tính tổng và trung bình.

## Vì sao không bị CORS / Mixed Content

Website gọi đường dẫn tương đối `/api/tacke` nên cùng origin HTTPS; Nginx `location /api/` chuyển tiếp nội bộ tới `nodered:1880` bằng `proxy_pass`.

## Đưa lên GitHub

```bash
git init && git add . && git commit -m "BTL Web - Doan Minh Quan - K235480106058"
git branch -M main
git remote add origin https://github.com/<tai-khoan>/BTL_Web_DoanMinhQuan_K235480106058.git
git push -u origin main
```
(`.env` đã nằm trong `.gitignore` để không lộ token và mật khẩu.)
