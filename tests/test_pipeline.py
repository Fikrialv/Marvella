import unittest
from scripts.build_datasets import catalog


class CatalogTests(unittest.TestCase):
    def test_bilingual_identity(self):
        self.assertEqual(catalog([dict(id="egg", name="egg", nameId="telur", aliases=["egg", "telur"])])[0]["id"], "egg")

    def test_duplicate_rejected(self):
        row = dict(id="egg", name="egg", nameId="telur", aliases=["egg", "telur"])
        with self.assertRaises(ValueError):
            catalog([row, row])
