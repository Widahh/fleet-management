# 🚛 FleetCommand — Fleet Management System

Sistema de gestión de flotas en tiempo real con seguimiento GPS, despacho de paquetes y asignación de vehículos en Madrid.

## Stack

- **Angular 19.2** — 100% Standalone Components, sin NgModules
- **Signals** — Estado reactivo con `signal` / `computed` / `effect`
- **Leaflet** — Mapa interactivo con tiles dark (CartoDB)
- **Angular CDK** — Drag & Drop para asignación de paquetes
- **Tailwind CSS v4** — Estilos con tema dark premium

## Funcionalidades

- Mapa en tiempo real con 5 camiones moviéndose por Madrid
- 10 paquetes con destinos reales (calles de Madrid)
- Simulación automática cada 3 segundos
- Drag & Drop para asignar paquetes a vehículos
- Navbar con estadísticas en vivo (activos, pendientes, en ruta, entregados)
- Líneas de ruta entre vehículos y destinos de paquetes

## Cómo ejecutar

```bash
# Instalar dependencias
cd fleet-management
npm install

# Iniciar servidor de desarrollo
ng serve --open
```

> Abre automáticamente `http://localhost:4200`

## Estructura

```
src/app/
├── core/models/          # Vehicle, Package, Driver
├── core/services/        # SimulationService (Signals)
├── shared/components/    # Navbar
├── features/map-tracking # Mapa Leaflet reactivo
├── features/dispatch/    # Panel Drag & Drop
└── features/vehicles/    # Lista de vehículos
```
