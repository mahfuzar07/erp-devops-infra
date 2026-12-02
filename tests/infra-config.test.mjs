import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

const INFRA_DIR = path.resolve(import.meta.dirname, '..');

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
});
