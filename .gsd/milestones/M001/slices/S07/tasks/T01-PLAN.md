# T01: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona 01

**Slice:** S07 — **Milestone:** M001
Status: complete

## Description

Первое задание фазы по D-21: оба документа контракта получают решения D-01…D-22 до кода. Код `nest-library/` в этом плане не меняется.

Purpose: планы 07-02…07-04 пишут код под исправленный контракт, а спеки видов потом пишутся по документу, а не по догадке. Порядок «документы → машинерия → модуль `loan` → модуль `book` → прогон → README» заблокирован человеком (D-22), поэтому сквозной срез `type="tracer"` — первое задание плана 07-02, а не этого плана: документ не исполняется и сквозного пути у него нет.
Output: `docs/architecture.md` и `docs/wire-contract.md` с решениями фазы 7, статусы обоих документов «решения записаны до кода», раздел 13 провода — как был.

## Must-Haves

- [ ] "docs/architecture.md §6 описывает пайплайн секциями accept / inspect / transact / after и роли normalize, validate, load, ensure, write, effect, map; что держит тип и что держит спека вида; слова step в описании видов и правил больше нет (D-01…D-04)"
- [ ] "docs/architecture.md записывает договор транзакции в ядре (Transaction, TRANSACTION, поле transaction: Transaction, привязка в MemoryPersistenceModule), адаптер в памяти со снимком, очередью и присоединением через AsyncLocalStorage, три зоны и правило повтора только сбоев базы (D-05…D-07)"
- [ ] "docs/architecture.md §3 и §4 записывают гарантии в записи: объявления MEMORY_*_CONSTRAINTS и MEMORY_*_GUARDS в *.record.ts, MemoryStore.table(name, constraints) с MemoryTable.insert/update → Result, порт записи возвращает Result, existsBy… — предусловие ради понятной ошибки, а не гарантия; таблица ответственностей по слоям (D-08…D-11)"
- [ ] "docs/architecture.md записывает id от клиента, переход повтором-ошибкой, статус перечислением, продление «если текущее значение совпало», LOAN_PERIOD в *.constant-tuning.ts модуля, грамматику маршрутов AIP-136, BookApi «есть и доступна» двумя вопросами и ограничение про списание выданной книги (D-12…D-20)"
- [ ] "docs/wire-contract.md §2, §5, §6, §7, §9, §10, §11, §12 несут употребления ALREADY_EXISTS и ABORTED, id в теле создания, правило «throw — один файл на приложение, catch — один файл на технологию» с честной оговоркой про page-token.ts, отвергнутые ключи запросов с причинами и два новых общих файла; раздел 13 не тронут (D-21)"
- [ ] "Код nest-library в этом плане не меняется; статусы обоих документов говорят, что решения фазы 7 записаны до кода и код догоняет их планами 07-02…07-04"

## Files

- `docs/architecture.md`
- `docs/wire-contract.md`
