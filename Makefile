.PHONY: install test demo docker-build

install:
	python -m pip install -e .

test:
	python -m unittest discover -s tests -v

demo:
	python scripts/run_demo.py

docker-build:
	docker build -t emolongbench-open .

