# RadiusDesk Legacy

**RadiusDesk Legacy** is a fork of [RADIUSdesk](https://github.com/RADIUSdesk) (branched in early 2021), an open-source platform for managing Wi-Fi hotspots and RADIUS servers based on [FreeRADIUS](https://freeradius.org/).

The original RADIUSdesk has been under development since 2008 (by Dirk van der Walt, South Africa) and provides a unified dashboard for managing users, vouchers, devices, and mesh networks.

**This fork is developed for internal/private use.** For general-purpose deployment, please refer to the original project and its modern version — [RADIUSdesk rdcore](https://github.com/RADIUSdesk/rdcore).

## Components

| Component | Description |
|---|---|
| `cake2/rd_cake` | CakePHP 2 API (legacy backend) |
| `cake3/rd_cake` | CakePHP 3 API (updated backend) |
| `rd/` | ExtJS frontend (management panel) |
| `ws/` | Node.js WebSocket server (real-time) |
| `archive/` | Archived components |

## Features

- Centralized user, voucher, and device management
- CoovaChilli and MikroTik hotspot support
- Social login (Facebook, etc.) via CoovaChilli and MikroTik
- Device Manager (BYOD)
- Detailed usage graphs and analytics
- Multi-tenancy (multi-admin, multi-cloud)
- Fine-grained rights management
- API for third-party integration
- OpenWrt-based mesh networks
- Docker deployment

**License:** GPL v3

---

