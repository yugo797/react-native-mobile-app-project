# Description

Mobile app project made with Django backend and a React Native frontend.

## Structure

- `backend/` — Django backend
- `frontend/` — React Native mobile app

## Setting up the project

### Backend

1. Navigate to the backend folder:
   ```sh
   cd backend
   ```
2. Install dependencies (create a virtual environment if needed):
   ```sh
   pip install -r requirements.txt
   ```
3. (Optional) Check if there are any errors within the build:
   ```sh
   python manage.py check
   ```
4. Run migrations:
   ```sh
   python manage.py migrate
   ```
5. Start the server:
   ```sh
   python manage.py runserver
   ```

### Frontend

1. Navigate to the frontend folder:
   ```sh
   cd frontend
   ```
2. Install dependencies:
   ```sh
   npm install
   ```
3. Start the app:
   ```sh
   npm start
   ```

## Notes

- Environment variables are stored in `.env` files (not tracked by git).

```sh
DB_NAME=
DB_USER=
DB_PASS=
DB_HOST=
DB_PORT=
SECRET_KEY=

```

- Media uploads and build artifacts are ignored by default.

---
