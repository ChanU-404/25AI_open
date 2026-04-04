.PHONY: install run smoke server app

install:
	npm --prefix server install
	npm --prefix app install

run:
	./scripts/run-kbo-local.sh

smoke:
	./scripts/smoke-kbo.sh

server:
	npm --prefix server run dev

app:
	npm --prefix app run web:offline
