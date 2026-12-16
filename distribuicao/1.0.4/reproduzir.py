"""Reproduz o APK já lançado para conferência. Usa apenas assinaturas públicas."""
from hashlib import sha256
from pathlib import Path
from struct import pack, unpack_from
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import sys

import apksigcopier

PASTA = Path(__file__).resolve().parent
APK = 'Cubo-Prime-1.0.4.apk'


def normalizar_dex(entrada, saida):
    # O zip do SDK já fixa a data de todos os recursos. Apenas classes.dex
    # vem do Info-ZIP, que registra também o relógio, o UID e o GID locais.
    with ZipFile(entrada) as apk:
        dex = apk.getinfo('classes.dex')
        central = apk.start_dir
    dados = bytearray(entrada.read_bytes())
    nome = b'classes.dex'
    pos = dados.index(nome, central) - 46
    if dados[pos:pos+4] != b'PK\x01\x02' or unpack_from('<I', dados, pos+42)[0] != dex.header_offset:
        raise ValueError('Diretório ZIP incompatível')
    # UTC do original. Info-ZIP arredonda o segundo ímpar no horário DOS.
    hora = pack('<HH', (1 << 11) | (46 << 5) | 24, (46 << 9) | (12 << 5) | 16)
    dados[dex.header_offset+10:dex.header_offset+14] = hora
    dados[pos+12:pos+16] = hora
    extra = pack('<HHBIHHBBIBI', 0x5455, 5, 3, 1797385607, 0x7875, 11, 1, 4, 1000, 4, 1000)
    if len(dex.extra) != len(extra) or dex.extra[:5] != extra[:5] or dex.extra[9:15] != extra[9:15]:
        raise ValueError('Metadados do DEX incompatíveis')
    inicio = pos + 46 + len(nome)
    dados[inicio:inicio+len(extra)] = extra
    saida.write_bytes(dados)


def reproduzir(entrada, destino):
    esperado, nome = (PASTA.parent / (APK + '.sha256')).read_text().split()
    if destino.exists() or destino.is_symlink() or destino.name != nome or nome != APK:
        raise ValueError('Destino inesperado ou ocupado')
    destino.parent.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=destino.parent) as tmp:
        base = Path(tmp) / 'base.apk'
        candidato = Path(tmp) / APK
        normalizar_dex(entrada, base)
        # Descarta as assinaturas de teste. O bloco público original só é
        # válido para os exatos bytes que foram assinados na estação local.
        apksigcopier.do_patch(str(PASTA / 'assinatura'), str(base), str(candidato),
                              exclude=lambda nome: nome.startswith('META-INF/'))
        if sha256(candidato.read_bytes()).hexdigest() != esperado:
            raise ValueError('A compilação difere do APK oficial')
        destino.hardlink_to(candidato)


if __name__ == '__main__':
    reproduzir(*map(Path, sys.argv[1:]))
