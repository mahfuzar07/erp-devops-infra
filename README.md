# erp Infrastructure (`erp-devops-infra`)

Production Docker Compose orchestration, Nginx TLS reverse proxy, Certbot, and backup/restore runbooks for API, Storefront, and Admin Portal.

## Deployment & Operations
- **Immutable CD**: Triggered via root `.github/workflows/deploy.yml` using `IMAGE_TAG` from `.github/workflows/docker-publish.yml`.
- **Deploy Script**: `bash erp-devops-infra/scripts/deploy.sh` (supports `--env-file`, runs `prisma migrate deploy`, and gates on `/health/ready`).
- **Database Backup & Restore**:
  - Backup: `bash erp-devops-infra/scripts/backup-db.sh`
  - Restore: `bash erp-devops-infra/scripts/restore-db.sh <backup-file> --confirm`
- **TLS Renewal**: Reload Nginx after Certbot renewal via `docker compose -f erp-devops-infra/docker-compose.prod.yml exec -T nginx nginx -s reload`.
