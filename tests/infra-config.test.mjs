import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

const INFRA_DIR = path.resolve(import.meta.dirname, '..');
const WORKSPACE_DIR = path.resolve(INFRA_DIR, '..');

describe('Infrastructure & Compose Configuration Regression Suite', () => {
	it('BUG-026: exposes loopback /nginx-healthz returning 200 before HTTPS redirect and points Compose healthcheck there', () => {
		const defaultConf = fs.readFileSync(
			path.join(INFRA_DIR, 'nginx', 'conf.d', 'default.conf'),
			'utf8',
		);
		const masterCompose = fs.readFileSync(
			path.join(INFRA_DIR, 'docker-compose.prod.yml'),
			'utf8',
		);

		const healthIdx = defaultConf.indexOf('location = /nginx-healthz');
		const redirectIdx = defaultConf.indexOf('location / {');
		assert.ok(healthIdx >= 0, 'Missing location = /nginx-healthz in default.conf');
		assert.ok(redirectIdx > healthIdx, '/nginx-healthz must precede location / { redirect');
		assert.match(defaultConf, /allow\s+127\.0\.0\.1;/);
		assert.match(defaultConf, /return\s+200\b/);

		assert.match(masterCompose, /http:\/\/127\.0\.0\.1\/nginx-healthz/);
		assert.doesNotMatch(masterCompose, /http:\/\/127\.0\.0\.1\/\s/);
	});

	it('BUG-027: mounts persistent api_private_storage_prod volume for /app/storage/private', () => {
		const apiCompose = fs.readFileSync(
			path.join(WORKSPACE_DIR, 'ecommerce-nest-api', 'docker', 'docker-compose.prod.yml'),
			'utf8',
		);
		const apiDockerfile = fs.readFileSync(
			path.join(WORKSPACE_DIR, 'ecommerce-nest-api', 'Dockerfile'),
			'utf8',
		);

		assert.match(apiCompose, /api_private_storage_prod:\/app\/storage\/private/);
		assert.match(apiCompose, /\r?\n\s+api_private_storage_prod:/);
		assert.match(apiDockerfile, /mkdir\s+-p[^\n]*\/app\/storage\/private/);
	});

	it('BUG-008: declares GHCR image tags in prod Compose files, logs into GHCR in deploy.yml, and deduplicates portal build-args', () => {
		const apiCompose = fs.readFileSync(
			path.join(WORKSPACE_DIR, 'ecommerce-nest-api', 'docker', 'docker-compose.prod.yml'),
			'utf8',
		);
		const portalCompose = fs.readFileSync(
			path.join(WORKSPACE_DIR, 'ecommerce-portal-new', 'docker-compose.prod.yml'),
			'utf8',
		);
		const storeCompose = fs.readFileSync(
			path.join(WORKSPACE_DIR, 'ecommerce-store', 'docker-compose.prod.yml'),
			'utf8',
		);
		const deployWorkflow = fs.readFileSync(
			path.join(WORKSPACE_DIR, '.github', 'workflows', 'deploy.yml'),
			'utf8',
		);
		const publishWorkflow = fs.readFileSync(
			path.join(WORKSPACE_DIR, '.github', 'workflows', 'docker-publish.yml'),
			'utf8',
		);

		assert.match(apiCompose, /image:\s*\$\{GHCR_IMAGE_PREFIX:-[^}]+\}-api:\$\{IMAGE_TAG:-latest\}/);
		assert.match(portalCompose, /image:\s*\$\{GHCR_IMAGE_PREFIX:-[^}]+\}-portal:\$\{IMAGE_TAG:-latest\}/);
		assert.match(storeCompose, /image:\s*\$\{GHCR_IMAGE_PREFIX:-[^}]+\}-store:\$\{IMAGE_TAG:-latest\}/);

		assert.doesNotMatch(deployWorkflow, /ghcr_login_ok=true/);
		assert.match(deployWorkflow, /docker login ghcr\.io -u "\$GHCR_USER" --password-stdin/);
		assert.match(deployWorkflow, /export GHCR_IMAGE_PREFIX\b/);

		const portalSection = publishWorkflow.slice(
			publishWorkflow.indexOf('publish-portal:'),
			publishWorkflow.indexOf('publish-store:'),
		);
		assert.equal((portalSection.match(/NEXT_PUBLIC_APP_URL=/g) ?? []).length, 1);
		assert.equal((portalSection.match(/NEXT_PUBLIC_WIDGET_URL=/g) ?? []).length, 1);
		assert.match(portalSection, /NEXT_PUBLIC_APP_URL=\$\{\{\s*vars\.NEXT_PUBLIC_PORTAL_URL\s*\}\}/);
	});

	it('BUG-043: includes --clean --if-exists in backup-db, SSE webchat stream in api.conf, no-cache /widget.js in store.conf, and Bengali font install in Dockerfile', () => {
		const backupSh = fs.readFileSync(
			path.join(INFRA_DIR, 'scripts', 'backup-db.sh'),
			'utf8',
		);
		const apiConf = fs.readFileSync(
			path.join(INFRA_DIR, 'nginx', 'conf.d', 'api.conf'),
			'utf8',
		);
		const storeConf = fs.readFileSync(
			path.join(INFRA_DIR, 'nginx', 'conf.d', 'store.conf'),
			'utf8',
		);
		const apiDockerfile = fs.readFileSync(
			path.join(WORKSPACE_DIR, 'ecommerce-nest-api', 'Dockerfile'),
			'utf8',
		);

		assert.match(backupSh, /pg_dump\s+--clean\s+--if-exists/);
		assert.match(apiConf, /social\/webchat\/messages\/stream/);
		assert.match(storeConf, /location\s*=\s*\/widget\.js[\s\S]*Cache-Control\s+"no-cache/);
		assert.match(apiDockerfile, /font-noto-bengali/);
	});
});
