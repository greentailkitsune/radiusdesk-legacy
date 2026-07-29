# RadiusDesk Legacy

**RadiusDesk Legacy** — форк [RADIUSdesk](https://github.com/RADIUSdesk) (відгалуження від початку 2021 року), відкритої платформи для керування Wi-Fi хотспотами та RADIUS-серверами на базі [FreeRADIUS](https://freeradius.org/).

Оригінальний RADIUSdesk розробляється з 2008 року (автор — Dirk van der Walt, ПАР) і надає єдину панель керування для користувачів, ваучерів, пристроїв та Mesh-мереж.

**Цей форк створено і розвивається для власних потреб.** Для використання в інших цілях рекомендується ознайомитись з оригінальним проектом та його сучасною версією — [RADIUSdesk rdcore](https://github.com/RADIUSdesk/rdcore).

## Компоненти

| Компонент | Опис |
|---|---|
| `cake2/rd_cake` | CakePHP 2 API (легендарний бекенд) |
| `cake3/rd_cake` | CakePHP 3 API (оновлений бекенд) |
| `rd/` | ExtJS фронтенд (панель керування) |
| `ws/` | Node.js WebSocket сервер (реальний час) |
| `archive/` | Архівні компоненти |

## Можливості

- Централізоване керування користувачами, ваучерами та пристроями
- Підтримка CoovaChilli та MikroTik хотспотів
- Соціальний вхід (Facebook тощо) через CoovaChilli та MikroTik
- Device Manager (BYOD)
- Детальні графіки використання та аналітика
- Multi-tenancy (кілька адмінів, кілька хмар)
- Fine-grained rights management
- API для інтеграції з CRM та іншими системами
- Mesh-мережі на базі OpenWrt
- Docker deployment

**Ліцензія:** GPL v3

---

