"""🔗 (30/11) La rutina de los correos adelanta una OC nueva de Multicenter / Tienda Amiga a la entrega pendiente del mismo
cliente y lugar si hay stock libre (PTF + Banzer − lo vendido sin entregar). Sin red: `juntar_con` con una planilla armada acá."""
import json, os, sys, datetime
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'herramientas', 'pedidos_correo'))
import cargar_pedidos as C
C.hoy_bo = lambda: datetime.date(2026, 11, 30)
bien = mal = 0
def ok(c, t):
    global bien, mal
    print(('✓ ' if c else '✗ ') + t); bien += c; mal += (not c)
STK = {"id": "__stock__", "observaciones": json.dumps({"c": {"cod": {"CH1107": "ESP|140"}, "u": {"ESP|140": 3}},
       "g": {"Almacen Distribucion Banzer": {"cod": {"CH1107": "ESP|140"}, "u": {"ESP|140": 1}}, "IM - PRODUCTOTERMINADO": {"u": {"ESP|140": 50}}}})}
CD = "ALMACENES MULTICENTER — Centro de Distribución Santa Cruz"
def ped(oc, f, cli="MULTICENTER", dir_=CD, cod="CH1107", cant=1, ent=False):
    return {"id": "x" + oc, "oc": oc, "fecha": f, "turno": "AM", "cliente": cli, "direccion": dir_, "entregado": ent,
            "productos": [{"codigo": cod, "cant": cant}]}
nuevo = lambda cant=1, cli="MULTICENTER", dir_=CD: {"cliente": cli, "direccion": dir_, "fecha": "2026-12-04", "turno": "AM",
                                                    "productos": [{"codigo": "CH1107", "cant": cant}]}
P = [STK, ped("11-358", "2026-12-01")]
# 🚫 (07/12, dueño: «deja de juntar las entregas… que entren individual») apagado por defecto: cada OC va a su propio día.
ok(C.JUNTAR_ACTIVO is False and C.juntar_con(P, nuevo()) is None, "0 APAGADO (07/12): con una entrega pendiente al mismo lugar y stock, igual NO se junta")
C.JUNTAR_ACTIVO = True   # lo de abajo prueba la regla, por si el dueño la vuelve a prender
j = C.juntar_con(P, nuevo()); ok(bool(j) and j["oc"] == "11-358", "1 hay entrega pendiente al mismo lugar y stock: va junto con 11-358")
ok(C._stock_libre(P, "CH1107") == 3, "2 libre = PTF 3 + Banzer 1 − 1 vendido sin entregar (IM no cuenta)")
ok(C.juntar_con(P, nuevo(cant=4)) is None, "3 sin stock libre suficiente: no se adelanta")
ok(C.juntar_con(P, nuevo(dir_="Av. Banzer 4to anillo, domicilio")) is None, "4 otra dirección (a domicilio): no se junta")
ok(C.juntar_con(P, nuevo(cli="COPACABA")) is None, "5 solo Multicenter y Tienda Amiga")
ok(C.juntar_con([STK, ped("11-358", "2026-12-01", ent=True)], nuevo()) is None, "6 una entrega ya hecha no cuenta")
ok(C.juntar_con([STK, ped("11-358", "2026-11-30")], nuevo()) is None, "7 la de hoy no (puede haber salido)")
ok(C.juntar_con([STK, ped("11-358", "2026-12-05")], nuevo()) is None, "8 solo ADELANTAR: una entrega después del día que le toca no cuenta")
ok(bool(C.juntar_con([STK, ped("11-358", "2026-12-04")], nuevo())), "8b el MISMO día (otro turno) también va junto")
ok(C.juntar_con([ped("11-358", "2026-12-01")], nuevo()) is None, "9 sin Excel de stock no se adelanta")
ok(C.juntar_con([STK, ped("ATC 11-001", "2026-12-01")], nuevo()) is None, "10 una ATC no es una entrega para juntar")
print("\n%d bien · %d mal" % (bien, mal)); sys.exit(1 if mal else 0)
