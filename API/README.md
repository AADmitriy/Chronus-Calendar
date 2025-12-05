первый раз
из директории API

создать образ :
docker build -t back-dev -f Dockerfile.dev .  

первый запуск с созданием тома node_mod
ВАЖНО! 
порты 3001:3001 подставить из .env.dev BACK_PORT
сейчас там 3001. Если не меняешь, то ок
docker run -it -p 3001:3001 -v C:\JS_study\vzaplitnyi-6620\API:/app -v node_mod:/app/node_modules --env-file ../.env.dev back-dev

то же но с относительным путем
docker run -it -p 3001:3001 -v .:/app -v node_mod:/app/node_modules --env-file ../.env.dev back-dev

повторный запуск того же контейнера
docker start -ai <container_id_or_name>
видны логи сервера и тп


добавление зависимости (не проверял)
при работающем контейнере открыть другую консоль и войти в контейнер
docker exec -it <container_id_or_name> sh
можно выполнить npm install чето там
либа будет сохранена в том.





