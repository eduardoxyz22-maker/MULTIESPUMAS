"""🛏️ (16/12, dueño: «pedidos de tienda amiga de colchones de espuma los de sueña, no tenemos así que se programan a partir del próximo lunes»)
Una OC de Tienda Amiga con algún colchón de Sueña no se pide antes de ESPUMA_SUENA_DESDE. Corre: python3 tests/test_espuma_suena.py"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'herramientas', 'pedidos_correo'))
import cargar_pedidos as c
B = M = 0
def chk(l, ok, e=''):
    global B, M
    B += bool(ok); M += (not ok)
    print(('✓ ' if ok else '✗ ') + l + ((' · ' + str(e)) if not ok else ''))
for d, e in [('COLCHON SEMIORTOP. 140x190', True), ('COLCHON ESSENTIAL 1.5 PLAZAS', True), ('COLCHON SOFT 140x190', True), ('COLCHON ORTOPEDICO SUEÑA', True),
             ('COLCHON SUEÑA PREMIER DELUXE', True), ('COLCHON CONFORT ELITE 2 PLAZAS', True), ('SOMIER ORO 140x190', False), ('SOMIER BAHIA 2 PLAZAS BEIGE', False),
             ('COLCHON ESPECIAL SEMIORTOPEDICO', False), ('COLCHON TITANIO ICE', False), ('COLCHON ORO ANATOMICO VISCOLASTICO', False)]:
    chk('1 colchón de Sueña: %s → %s' % (d, e), c.colchon_suena({'desc': d}) == e)
TA = 'TIENDA AMIGA ER S.A.'
chk('2a Tienda Amiga con un colchón de Sueña (y un somier) pedido para el 17/12 → desde el miércoles 23/12 (19/12)', c.espuma_suena_dia({'cliente': TA, 'fecha': '2026-12-17', 'productos': [{'desc': 'COLCHON SEMIORTOP.'}, {'desc': 'SOMIER ORO'}]}) == c.TIENDA_AMIGA_DESDE)
chk('2b solo somieres: también desde el miércoles 23/12 (dueño 19/12: toda OC de Tienda Amiga)', c.espuma_suena_dia({'cliente': TA, 'fecha': '2026-12-17', 'productos': [{'desc': 'SOMIER ORO'}]}) == c.TIENDA_AMIGA_DESDE)
chk('2c otro cliente (Multicenter): no cambia', c.espuma_suena_dia({'cliente': 'MULTICENTER', 'fecha': '2026-12-17', 'productos': [{'desc': 'COLCHON SOFT'}]}) is None)
chk('2d con el día del dueño: manda el dueño', c.espuma_suena_dia({'cliente': TA, 'fecha': '2026-12-17', 'dia_del_dueno': True, 'productos': [{'desc': 'COLCHON SOFT'}]}) is None)
chk('2e pedido para el martes 22/12 → miércoles 23/12', c.espuma_suena_dia({'cliente': TA, 'fecha': '2026-12-22', 'productos': [{'desc': 'COLCHON SOFT'}]}) == '2026-12-23')
chk('2e2 pedido para el 23/12 o después: no cambia', c.espuma_suena_dia({'cliente': TA, 'fecha': '2026-12-23', 'productos': [{'desc': 'COLCHON SOFT'}]}) is None)
chk('2g el miércoles es 2026-12-23', c.TIENDA_AMIGA_DESDE == '2026-12-23')
chk('2f el lunes es 2026-12-21', c.ESPUMA_SUENA_DESDE == '2026-12-21')
print('\n%d bien · %d mal' % (B, M)); sys.exit(1 if M else 0)
