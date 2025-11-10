
из директории mongo

image создание
docker build -t chronus-db .

npm install

контейнер создание и запуск
docker run -d --name chronus-db -p 27017:27017 -v mongo_data:/data/db chronus-db

node createDB.js
node createCollections.js
node seed.js






