# Slotix

Telegram Mini App для записи к мастерам бьюти-сферы — маникюр, причёски, массаж, брови, макияж и т.д.

## О продукте

Два сценария в одном приложении:

- **Клиент** ищет мастера по категории/имени/рейтингу, сохраняет в избранное, выбирает услугу, дату и время, записывается, отменяет броню. Видит историю записей.
- **Мастер** управляет своими услугами (CRUD), настраивает расписание по дням недели, видит входящие/прошедшие записи, дашборд со статистикой за неделю, редактирует публичный профиль.

Роль переключается ненавязчиво — ссылка «Стать мастером» внизу главного экрана либо row в клиентском профиле. После переключения юзер попадает в кабинет (`/m`) с отдельным таб-баром.

## Стек

- **React 18** + **TypeScript** (strict)
- **Vite** — сборка и dev-сервер
- **React Router v6** — навигация
- **Zustand** + `persist` middleware — состояние и LocalStorage-персистентность
- **CSS Modules** — стилизация (без CSS-in-JS, без хардкод-цветов)
- **lucide-react** — иконки
- **@telegram-apps/sdk-react** + `telegram-web-app.js` — интеграция с Telegram WebApp API: theme params, haptics, MainButton, BackButton, initData user
- **ESLint** + **typescript-eslint** + **eslint-plugin-boundaries** — линтинг и проверка FSD-границ
- **Prettier**, **Stylelint**, **Husky**, **lint-staged**, **commitlint**
- **PostgreSQL** в `docker-compose.yml` для будущего бэкенда

## Архитектура (Feature-Sliced Design)

Импорты строго сверху вниз: `app → pages → widgets → features → entities → shared`. Границы enforced через `eslint-plugin-boundaries`.

```
src/
├── app/         # main.tsx, App.tsx, providers (Telegram, Router), глобальные стили
├── pages/       # Все экраны — клиентские и мастер-кабинета
├── widgets/     # Композиционные блоки (tab-bar, master-card, booking-card, …)
├── features/    # Пользовательские сценарии (search-masters, create-booking, …)
├── entities/    # Бизнес-сущности (master, service, booking, user, review)
└── shared/      # ui-примитивы, hooks (включая TG), lib, types, config
```

Каждый слой экспортирует публичный API через `index.ts`.

## Маршруты

### Клиент
| Route | Описание |
|-------|----------|
| `/` | Главная — поиск, категории, избранные |
| `/search` | Поиск с фильтрами (query, категория, рейтинг, сортировка) — URL = source of truth |
| `/master/:id` | Публичный профиль мастера: услуги, отзывы, кнопка «Записаться» |
| `/booking/:masterId` | Двухшаговый flow: выбор услуги/даты/времени → подтверждение |
| `/favorites` | Сохранённые мастера |
| `/bookings` | Мои записи: предстоящие + история |
| `/profile` | Профиль пользователя: телефон, уведомления, «Стать мастером» |

### Кабинет мастера (`/m`)
| Route | Описание |
|-------|----------|
| `/m` | Дашборд: статистика, сегодняшние и ближайшие записи |
| `/m/bookings` | Входящие записи клиентов (с отменой) |
| `/m/services` | Список услуг |
| `/m/services/new`, `/m/services/:id` | Форма создания/редактирования услуги |
| `/m/schedule` | Расписание по дням недели |
| `/m/profile` | Редактирование публичного профиля мастера |

## Состояние и персистентность

Три Zustand-стора с `persist` middleware:

- **`master-store`** — список мастеров + favoriteIds + actions (`toggleFavorite`, `updateMaster`). Ключ `slotix-master-state`.
- **`service-store`** — услуги + CRUD (`addService`, `updateService`, `deleteService`). Ключ `slotix-services`.
- **`booking-store`** — брони + actions (`createBooking`, `cancelBooking`, `updateStatus`). Ключ `slotix-bookings`.
- **`user-store`** — текущий юзер (имя, телефон, role, masterId, notificationsEnabled). Ключ `slotix-user`.

В TelegramProvider юзер мерджится из `initDataUnsafe.user` (имя/фамилия/username из TG, остальное переживает TG-sync).

## Telegram WebApp

`TelegramProvider` обрабатывает:
- `themeParams` → CSS-переменные на `:root`, слушает `themeChanged`
- `ready()` + `expand()` на mount
- TG user → user store

Хуки в `shared/hooks`:
- `useTelegram()` — низкоуровневый: tg, user, themeParams, hapticImpact/Notification/Selection
- `useTelegramMainButton({ text, onClick, enabled, visible })` — нативная кнопка внизу TG window. При unmount убирается.
- `useTelegramBackButton(onClick, visible)` — нативная back-кнопка в TG header.

Pages автоматически переключают UI: если `tg` есть — рендерят MainButton/BackButton, sticky bottom CTA и top back arrow скрыты. В браузере вне TG показываются обычные кнопки.

## Quick start

```bash
pnpm install
pnpm dev
```

Открой http://localhost:5173 — вне Telegram приложение работает с fallback-значениями тёмной темы. Mock-данные сидируют 8 мастеров через 6 категорий и набор услуг/отзывов. LocalStorage хранит правки между перезагрузками.

Опциональный Postgres для будущего бэкенда:
```bash
cp .env.example .env
docker compose up -d postgres
```

Очистить локальный state:
```js
['slotix-master-state','slotix-services','slotix-bookings','slotix-user']
  .forEach(k => localStorage.removeItem(k));
```

## Скрипты

| Скрипт | Описание |
|--------|----------|
| `pnpm dev` | Vite dev-сервер на :5173 |
| `pnpm build` | TS check + production build |
| `pnpm preview` | Просмотр production-сборки |
| `pnpm lint` | ESLint, ноль предупреждений |
| `pnpm lint:fix` | ESLint с автофиксом |
| `pnpm lint:css` | Stylelint |
| `pnpm format` | Prettier |
| `pnpm type-check` | `tsc --noEmit` |

## Структура проекта

```
.
├── index.html                 # Подключение telegram-web-app.js
├── vite.config.ts             # FSD path-aliases
├── tsconfig.app.json          # Strict TS, FSD aliases
├── eslint.config.ts           # FSD boundaries, React, TS, import order
├── docker-compose.yml         # Postgres
├── .husky/                    # pre-commit + commit-msg
└── src/
    ├── app/
    │   ├── App.tsx            # Routes + tab-bar swap (client / master)
    │   ├── main.tsx
    │   ├── providers/         # AppProviders, TelegramProvider
    │   └── styles/            # reset, variables, global
    ├── pages/                 # ~12 экранов (см. таблицу маршрутов)
    ├── widgets/
    │   ├── tab-bar/           # Клиентский таб-бар (4 таба)
    │   ├── master-tab-bar/    # Кабинетный таб-бар (5 табов)
    │   ├── master-card/
    │   ├── booking-card/
    │   ├── booking-calendar/
    │   ├── time-slot-grid/
    │   ├── category-grid/
    │   ├── service-list/
    │   └── review-list/
    ├── features/
    │   ├── search-masters/
    │   ├── toggle-favorite/
    │   ├── create-booking/
    │   ├── cancel-booking/
    │   ├── manage-services/
    │   ├── update-master-profile/
    │   └── switch-to-master/  # включает useCurrentMaster
    ├── entities/
    │   ├── master/            # types + store (persist) + mock + MasterMeta UI
    │   ├── service/           # CRUD store (persist) + reactive hooks
    │   ├── booking/           # store (persist) + slot generator
    │   ├── user/              # store (persist) + TG sync
    │   └── review/            # mock + selectors
    └── shared/
        ├── ui/                # Button, Input, Card, Skeleton, Badge, Avatar, Switch, SectionHeader
        ├── hooks/             # useTelegram, useDebounce, useTelegramMainButton, useTelegramBackButton
        ├── lib/               # cn, formatPrice, formatDate, formatBookingDateTime, getInitials
        ├── config/            # ROUTES, env
        └── types/             # TG WebApp типы (с MainButton, BackButton)
```

## Принципы кода

- TypeScript strict, никакого `any`
- Только функциональные компоненты, **named export**
- Один компонент = `Component.tsx` + `Component.module.css` + `index.ts`
- Бизнес-логика — в Zustand-сторах (`entities/*`) или хуках (`features/*`), не в UI
- `actions` в сторах сгруппированы в один объект — `const { actions } = useStore()`
- Цвета **только** через `--tg-theme-*` CSS-переменные — никаких хардкод-хексов в компонентах
- Selectors / reactive hooks — стабильные через `useMemo` или подписку по конкретному полю

## Contributing

- Ветки: `feat/<short-name>`, `fix/<short-name>`, `chore/<short-name>`
- Коммиты — Conventional Commits (`feat:`, `fix:`, `chore:`, …), проверяется commitlint
- Pre-commit (husky): `eslint --fix`, `stylelint --fix`, `prettier --write` через lint-staged
- PR — `pnpm lint && pnpm type-check && pnpm build` без предупреждений

## Что осталось из MVP

- ❌ Бэкенд (Fastify + Prisma + Postgres) — спек помечает опциональным
- ❌ Серверная проверка `initData` hash, реальный TG auth
- ❌ Тесты (не в исходной спеке)
- ❌ Loading/Skeleton states (примитив `Skeleton` есть, но не используется — будет нужен с реальным API)
- ❌ Полная accessibility (ARIA, focus management)

## Лицензия

MIT
