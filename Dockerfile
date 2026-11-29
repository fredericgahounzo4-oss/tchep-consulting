# Image unique : compile le frontend puis sert tout avec Django + Gunicorn.
FROM node:20-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
COPY --from=frontend /app/frontend/dist /app/frontend/dist
ENV FRONTEND_DIST=/app/frontend/dist MEDIA_ROOT=/data/media
RUN DJANGO_SECRET_KEY=build python manage.py collectstatic --noinput
EXPOSE 8000
# Render fournit $PORT ; createsuperuser lit DJANGO_SUPERUSER_USERNAME / _EMAIL / _PASSWORD (ignoré s'il existe déjà ou si absent)
CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py seed_site --if-empty && (python manage.py createsuperuser --noinput || true) && exec gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --timeout 60"]
