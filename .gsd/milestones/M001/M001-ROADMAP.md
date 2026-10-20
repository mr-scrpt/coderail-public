# M001: Migration

**Vision:** coderail — система контроля соответствия кода, который пишут AI-агенты (в первую очередь Claude Code), контрактам проекта: одна спека на вид файла, проверка классификатором Jev (TypeSafe) или детерминированным кодом, единый контракт отклонений, цикл «классификация → исправление», адаптеры для Claude Code и GSD Core.

## Success Criteria


## Slices

- [x] **S01: Pervye Veroyatnosti Ot Jev Po Odnoy Speke** `risk:medium` `depends:[]`
  > After this: Сквозной срез всего механизма spike: спека controller, два файла-пробника (чистый и с одним посеянным нарушением), скрипт `spike/run.
- [x] **S02: Pyat Spek I Korpus Faylov S Ozhidaemymi Otvetami** `risk:medium` `depends:[S01]`
  > After this: Сквозной срез всей новой механики фазы на одном уже существующем виде: шаблон спеки → `spike/controller.
- [ ] **S03: Tablitsa Verdikty Po Pravilam I Reshenie Cheloveka** `risk:medium` `depends:[S02]`
  > After this: Собрать весь путь от сохранённого прогона до готового вердикта по правилу и читаемой таблицы — и доказать его на данных, за которые уже заплачено, пока не сделан ни один новый запрос.
- [ ] **S04: Etalonnyy Mini Proekt Novoy Arhitektury** `risk:medium` `depends:[S03]`
  > After this: Поставить скелет проекта `nest-library/` и провести через него первый маршрут целиком — от HTTP-запроса до записи в `Map` и обратно, — а затем второй маршрут того же модуля с настоящим случаем «не найдено».
- [x] **S05: Perestroyka Etalona Pod Soglasovannuyu Arhitekturu** `risk:medium` `depends:[S04]`
  > After this: Сквозной срез новой формы: `POST /books` работает от запроса до памяти и обратно, пройдя все слои и все виды файлов пишущей стороны, вместе со сборкой приложения на конфиге из окружения.
- [ ] **S06: Privesti Etalon K Kontraktu Provoda** `risk:medium` `depends:[S05]`
  > After this: Первый шаг фазы по порядку, который решил человек (D-18): документы контракта переписываются под решения обсуждения до кода (D-17), затем в `nest-library` добавляются две зависимости, файлы общего слоя переезжают по слоям `shared/kernel` и `shared/infrastructure` (D-16), и появляется та часть общей машинерии, которой не нужен новый `Result`: модель ошибки, наборы причин, тело RFC 9457, фабрика отказа края, токен страницы, предел страницы, хранилище в памяти.
- [ ] **S07: Tranzaktsii Idempotentnost I Rasshirenie Etalona** `risk:medium` `depends:[S06]`
  > After this: Первое задание фазы по D-21: оба документа контракта получают решения D-01…D-22 до кода.
