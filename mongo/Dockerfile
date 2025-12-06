FROM ubuntu:latest
LABEL authors="llask"

#ENTRYPOINT ["top", "-b"]

# 1. Базовый образ MongoDB
FROM mongo:7

# 2. Копируем скрипты и config
#COPY . /docker-entrypoint-initdb.d/

# 3. Скрипты в /docker-entrypoint-initdb.d/ автоматически выполняются при первом старте контейнера
#    Можно использовать node внутри контейнера через mongo-init.js, если нужен JS
