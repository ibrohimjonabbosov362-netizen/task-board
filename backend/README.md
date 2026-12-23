# Task Board — Backend

Trello uslubidagi vazifalarni boshqarish platformasi.

## Texnologiyalar

- Python 3.12
- Django 6.1.4
- Django REST Framework
- Simple JWT
- SQLite
- Django Filter
- Swagger / OpenAPI
- CORS Headers

## O'rnatish

```sh
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

cd ~/Documents/task-board/backend

cat > README.md <<'EOF'
# Task Board — Backend

Trello uslubidagi vazifalarni boshqarish platformasi.

## Texnologiyalar

- Python 3.12
- Django 6.1.4
- Django REST Framework
- Simple JWT
- SQLite
- Django Filter
- Swagger / OpenAPI
- CORS Headers

## O'rnatish

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

## API manzillari

- API: http://127.0.0.1:8000/api/
- Swagger: http://127.0.0.1:8000/api/docs/
- Admin: http://127.0.0.1:8000/admin/

Agar 8000-port band bo'lsa:

```bash
python manage.py runserver 8001
```

## Asosiy funksiyalar

- Register va Login
- JWT autentifikatsiya
- Board CRUD
- Column CRUD
- Task CRUD
- Drag and Drop
- Board a'zolarini boshqarish
- Kommentariyalar
- Search, Filter, Pagination
- Foydalanuvchi ruxsatlari

## Demo

Demo doska 3 ta ustun va 8 ta vazifadan iborat.
Demo akkaunt faqat lokal sinov uchun ishlatiladi.

## Testlash

```bash
python manage.py check
python manage.py test
python manage.py makemigrations --check --dry-run
python manage.py spectacular --validate
```

## Frontend integratsiyasi

Base URL: http://127.0.0.1:8000/api/

Authorization: Bearer ACCESS_TOKEN

## Test natijalari

- 14 ta avtomatik test muvaffaqiyatli o'tgan.
- 60 ta HTTP API so'rovi muvaffaqiyatli bajarilgan.
- Swagger schema tekshirilgan.

## Demo akkauntni yaratish

    python manage.py seed_demo

Username: taskboard_demo

Parol seed_demo.py faylida ko'rsatilgan.
Faqat lokal sinov muhitida foydalanilsin.

8001-port ishlatilsa, frontend API manzilini ham
http://127.0.0.1:8001/api/ qilib sozlang.
