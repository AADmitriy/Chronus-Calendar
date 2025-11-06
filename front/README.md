первый раз
из директории front

создать образ :
docker build -t front-dev -f Dockerfile.dev .  

первый запуск с созданием тома node_mod
docker run -it -p 5173:5173 -v C:\JS_study\vzaplitnyi-6620\:/app -v node_mod_front:/app/node_modules -e CHOKIDAR_USEPOLLING=true front-dev


то же но с относительным путем
docker run -it -p 5173:5173 -v .:/app -v node_mod_front:/app/node_modules -e CHOKIDAR_USEPOLLING=true front-dev

повторный запуск того же контейнера
docker start -ai <container_id_or_name>
видны логи сервера и тп


добавление зависимости (не проверял)
при работающем контейнере открыть другую консоль и войти в контейнер
docker exec -it <container_id_or_name> sh
можно выполнить npm install чето там
либа будет сохранена в том.


docker run -it -p 5173:5173 -v .:/app -v node_mod_front:/app/node_modules -e CHOKIDAR_USEPOLLING=true front-dev




