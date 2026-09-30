import importlib.util
import json
from pathlib import Path
import sys
import tempfile
import types
import unittest

spec = importlib.util.spec_from_file_location('prepare', Path(__file__).with_name('prepare-interview-pdf.py'))
prepare = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prepare)


class PreparationTests(unittest.TestCase):
    def test_candidates_stay_drafts_and_scans_fail(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / 'test.pdf'
            source.write_bytes(b'synthetic test only')
            reader = types.SimpleNamespace(is_encrypted=False, pages=[types.SimpleNamespace(extract_text=lambda: 'Question: Synthetic question?\nAnswer: Synthetic reviewed candidate answer.')])
            sys.modules['pypdf'] = types.SimpleNamespace(PdfReader=lambda _: reader)
            output = Path(directory) / 'review.json'
            prepare.prepare(source, output)
            data = json.loads(output.read_text(encoding='utf-8'))
            self.assertTrue(data['reviewRequired'])
            self.assertEqual(data['questions'][0]['status'], 'draft')
            self.assertEqual(data['questions'][0]['page'], '1')
            self.assertEqual(data['questions'][0]['requiredPoints'], [])
            with self.assertRaises(FileExistsError):
                prepare.prepare(source, output)
            reader.pages = [types.SimpleNamespace(extract_text=lambda: '')]
            with self.assertRaisesRegex(SystemExit, 'Scanned/image PDFs are unsupported'):
                prepare.prepare(source, Path(directory) / 'scan.json')


if __name__ == '__main__':
    unittest.main()
