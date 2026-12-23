from zipfile import ZipFile
from xml.etree import ElementTree as ET
import sys
with ZipFile(sys.argv[1]) as archive:
    assert archive.testzip() is None
    for part in archive.namelist():
        ET.fromstring(archive.read(part))
    doc = ET.fromstring(archive.read('word/document.xml'))
    text = '\n'.join(''.join('\t' if node.tag.endswith('}tab') else node.text or ''
                              for node in para.iter()) for para in doc.findall('.//{*}p'))
    assert text == sys.argv[2], repr(text)
