"""Offline PDF extraction. Never connects to the application or publishes content."""
import argparse
import hashlib
import json
import re
from pathlib import Path


def prepare(source, destination):
    try:
        from pypdf import PdfReader
    except ImportError:
        raise SystemExit('Install pypdf on the content-preparation machine: python -m pip install pypdf')
    if source.stat().st_size > 20 * 1024 * 1024:
        raise SystemExit('Split this PDF first: maximum input size is 20 MB.')
    reader = PdfReader(source)
    if reader.is_encrypted or len(reader.pages) > 100:
        raise SystemExit('Use an unencrypted PDF with at most 100 pages.')
    version = hashlib.sha256(source.read_bytes()).hexdigest()
    pages = [{'page': i + 1, 'text': page.extract_text() or ''} for i, page in enumerate(reader.pages)]
    if not any(len(p['text'].strip()) > 30 for p in pages):
        raise SystemExit('No usable text found. Scanned/image PDFs are unsupported; supply a text PDF or manually transcribed, reviewed content. No OCR was performed.')
    drafts = []
    for page in pages:
        # Deliberately conservative: explicit Q:/Question: and A:/Answer: only.
        pairs = re.findall(r'(?:^|\n)(?:Question|Q)\s*[:.]\s*(.*?)\n(?:Answer|A)\s*[:.]\s*(.*?)(?=\n(?:Question|Q)\s*[:.]|\Z)', page['text'], re.S | re.I)
        for q, a in pairs:
            drafts.append({
                'questionId': '', 'version': version[:12], 'moduleId': '', 'topic': '',
                'difficulty': '', 'question': q.strip(), 'referenceAnswer': a.strip(),
                'requiredPoints': [], 'optionalPoints': [], 'misconceptions': [],
                'estimatedSeconds': 120, 'sourceDocument': source.name,
                'sourceVersion': version, 'page': str(page['page']), 'status': 'draft',
            })
    output = {'sourceDocument': source.name, 'sourceVersion': version,
              'reviewRequired': True, 'warning': 'Check every pair against the original PDF, including continuation pages. Blank or poorly extracted pages need manual review. Fill all metadata and answer points before import.',
              'pages': pages, 'questions': drafts}
    with destination.open('x', encoding='utf-8') as handle:
        json.dump(output, handle, ensure_ascii=False, indent=2)
    print(f'Created review file: {len(pages)} pages; {len(drafts)} candidate pairs. Nothing published.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    prepare(args.pdf, args.output)
