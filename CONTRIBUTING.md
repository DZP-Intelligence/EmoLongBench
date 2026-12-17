# Contributing

Contributions should preserve the public/private boundary. Use synthetic
profiles and short fixtures in tests. Do not commit API keys, private role
cards, raw benchmark conversations, annotation outputs, or generated paper
artifacts.

Run the checks before opening a pull request:

```bash
python -m unittest discover -s tests -v
python -m compileall -q src scripts
```

