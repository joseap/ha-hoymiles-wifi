"""Normalización de los flujos de potencia dirigidos del inversor híbrido.

El bloque `power_flow` que la DTU reporta en ESData puede ser parcial o poco
fiable en algunos firmwares (observado: `state_of_charge=0` mientras el BMS
reporta el valor real), así que las seis componentes dirigidas se derivan de
las mediciones físicas que ESData siempre trae:

- pv_total = sum(pv_panels[i].power)
- batt_dis = max(0, battery_management.power)   (positivo = descargando)
- batt_chg = max(0, -battery_management.power)  (negativo = cargando)
- p_load   = sum(load.phases[i].active_power)

Las componentes crudas mandan; las derivadas solo rellenan las que llegan a
cero, de modo que un firmware completo no cambia respecto a los datos crudos.
"""

from __future__ import annotations

COMPONENTS = (
    "pv_to_load",
    "pv_to_battery",
    "pv_to_grid",
    "battery_to_load",
    "grid_to_load",
    "battery_to_grid",
)


def _sum_powers(items) -> int:
    total = 0
    for item in items or []:
        try:
            total += int(getattr(item, "active_power", 0) or 0)
        except (TypeError, ValueError):
            pass
    return total


def normalize_power_flow(es_data) -> dict:
    """Return the six directed flow components (W), normalized."""
    pv_total = 0
    for panel in es_data.pv_panels or []:
        try:
            pv_total += int(panel.power or 0)
        except (TypeError, ValueError):
            pass
    bms_power = int(getattr(es_data.battery_management, "power", 0) or 0)
    batt_dis = max(0, bms_power)
    batt_chg = max(0, -bms_power)
    p_load = _sum_powers(es_data.load.phases)

    raw = {c: int(getattr(es_data.power_flow, c, 0) or 0) for c in COMPONENTS}

    # Artefactos de signo de la DTU: sólo battery_to_grid puede ser negativo
    # (carga desde red). Observado pv_to_battery=-85 con PV=0 → clamp.
    for comp in COMPONENTS:
        if comp != "battery_to_grid":
            raw[comp] = max(0, raw[comp])
    # Coherencia física: sin PV no puede haber flujo desde PV.
    if pv_total <= 0:
        for comp in ("pv_to_load", "pv_to_battery", "pv_to_grid"):
            raw[comp] = 0

    # Balance físico (signos validados con DTU en vivo 2026-12-18). Las crudas
    # mandan; las derivadas rellenan ceros y se encadenan sobre las efectivas.
    pv_to_load = raw["pv_to_load"] or min(pv_total, p_load)
    rest_pv = pv_total - pv_to_load
    pv_to_battery = raw["pv_to_battery"] or min(rest_pv, batt_chg)
    pv_to_grid = raw["pv_to_grid"] or rest_pv - pv_to_battery
    battery_to_load = raw["battery_to_load"] or min(
        batt_dis, max(0, p_load - pv_to_load)
    )
    grid_to_load = raw["grid_to_load"] or max(
        0, p_load - pv_to_load - battery_to_load
    )
    battery_to_grid = raw["battery_to_grid"] or batt_dis - battery_to_load

    return {
        "pv_to_load": pv_to_load,
        "pv_to_battery": pv_to_battery,
        "pv_to_grid": pv_to_grid,
        "battery_to_load": battery_to_load,
        "grid_to_load": grid_to_load,
        "battery_to_grid": battery_to_grid,
    }