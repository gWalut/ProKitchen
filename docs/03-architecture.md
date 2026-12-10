# Архитектура

Текущее размещение модулей описано в docs/00-project.md. Архитектурные решения хранятся в docs/adr, исходники диаграмм — в docs/diagrams. Детальное проектирование планируется в лабораторной работе 3.

## CR-1. Расчёт себестоимости

```mermaid
flowchart LR
    U[Повар] --> C[Калькулятор CalcPage]
    C --> F[calculateCosts: сумма и стоимость порции]
    C -->|сохранение рассчитанных данных| API[API custom-dishes]
    API --> DB[(SQLite)]
```

- `Front/src/features/calculator/pages/CalcPage.tsx` — ввод и обработчики расчёта; изменены обработка порций и сброс устаревшего результата.
- `Front/src/features/calculator/costs.ts` — единая формула и проверка входа; добавлен файл.
- `Back/src/features/custom-dishes/custom-dishes.controller.js` и модель сохраняют переданные данные; контракт PDF в рамках CR-1 не изменяется. Серверная проверка стоимости относится к оставшейся доработке FR-3.
- `Front/src/tests/costs.test.ts` — проверки формулы и ошибок.
