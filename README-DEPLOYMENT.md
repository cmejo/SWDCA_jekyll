# Spanish Water Dog Club Website - Deployment System

This README provides a quick start guide for the deployment system and content management workflow.

## Quick Start

### Prerequisites

- Hugo (extended version)
- Node.js (for testing and validation)
- Git (for version control)
- Make (for convenient commands)

### Initial Setup

1. **Clone the repository**:
   ```bash
   git clone [repository-url]
   cd swdclub-website
   ```

2. **Set up environment**:
   ```bash
   make install
   # or
   ./scripts/environment-setup.sh development
   ```

3. **Start development server**:
   ```bash
   make dev
   # or
   hugo server -D --buildFuture
   ```

4. **Visit the site**: http://localhost:1313

## Common Commands

### Development
```bash
make dev              # Start development server
make build            # Build for current environment
make test             # Run all tests
make validate         # Validate content and configuration
```

### Deployment
```bash
make deploy-staging   # Deploy to staging environment
make deploy-prod      # Deploy to production environment
make backup           # Create backup
```

### Maintenance
```bash
make clean            # Clean build files
make logs             # View deployment logs
make update           # Update dependencies
```

## Environment Management

### Development Environment
- **URL**: http://localhost:1313
- **Purpose**: Local development and testing
- **Command**: `make env-dev && make dev`

### Staging Environment
- **URL**: https://staging.swdclub.org
- **Purpose**: Pre-production testing and review
- **Command**: `make deploy-staging`

### Production Environment
- **URL**: https://swdclub.org
- **Purpose**: Live website
- **Command**: `make deploy-prod`

## Content Management

### Creating New Content

1. **Use Hugo archetypes**:
   ```bash
   hugo new events/new-event.md
   hugo new breeders/new-breeder.md
   hugo new health/new-health-topic.md
   ```

2. **Edit content** in your preferred editor

3. **Test locally**:
   ```bash
   make dev
   ```

4. **Validate content**:
   ```bash
   make validate
   make test
   ```

### Content Workflow

1. **Create** → 2. **Test** → 3. **Review** → 4. **Stage** → 5. **Approve** → 6. **Deploy**

## Deployment Workflow

### Standard Deployment

```bash
# 1. Develop and test locally
make dev

# 2. Deploy to staging for review
make deploy-staging

# 3. After approval, deploy to production
make deploy-prod
```

### Emergency Deployment

```bash
# For critical fixes
git checkout -b hotfix/urgent-fix
# Make changes
make build-prod
./scripts/deployment-manager.sh deploy production
```

## Key Files and Directories

```
swdclub-website/
├── content/              # Website content (Markdown files)
├── static/               # Static assets (images, documents)
├── layouts/              # HTML templates
├── config/               # Environment-specific configurations
├── scripts/              # Deployment and build scripts
├── logs/                 # Deployment and error logs
├── backups/              # Automatic backups
├── .env                  # Environment variables
├── Makefile              # Convenient command shortcuts
└── docker-compose.yml    # Docker development environment
```

## Important Scripts

- `scripts/environment-setup.sh` - Environment configuration
- `scripts/deployment-manager.sh` - Multi-environment deployment
- `scripts/build-config.js` - Build management
- `scripts/verify-deployment.sh` - Post-deployment verification
- `scripts/deploy.sh` - Legacy deployment script

## Configuration Files

- `.env` - Environment variables (copy from `.env.example`)
- `config.yaml` - Base Hugo configuration
- `config/[environment]/config.yaml` - Environment-specific settings
- `docker-compose.yml` - Docker development setup

## Testing and Validation

### Automated Tests
```bash
make test             # Run all tests
make test-content     # Validate content
make test-links       # Check links
make test-images      # Validate images
make perf-test        # Performance testing
```

### Manual Testing
- Test in development environment
- Review on staging environment
- Verify production deployment

## Backup and Recovery

### Automatic Backups
- Created before each deployment
- Stored in `backups/` directory
- Retained for 30 days by default

### Manual Backup
```bash
make backup
# or
./scripts/deployment-manager.sh list-backups
```

### Recovery
```bash
# Rollback to previous version
./scripts/deployment-manager.sh rollback production

# List available backups
./scripts/deployment-manager.sh list-backups
```

## Monitoring

### Deployment Logs
```bash
make logs
# or
tail -f logs/deployment.log
```

### Site Verification
```bash
# Verify production site
./scripts/verify-deployment.sh https://swdclub.org

# Verify staging site
./scripts/verify-deployment.sh https://staging.swdclub.org
```

## Docker Development

### Start Docker Environment
```bash
make docker-dev       # Development server
make docker-build     # Build site
make docker-test      # Test built site
```

### Docker Services
- `hugo-dev` - Development server (port 1313)
- `hugo-build` - Build container
- `nginx` - Web server for testing (port 8080)
- `node` - Node.js for scripts and testing
- `lighthouse` - Performance testing

## Troubleshooting

### Common Issues

**Build Fails**:
```bash
hugo --debug --verbose
make validate
```

**Site Not Loading**:
```bash
./scripts/verify-deployment.sh [URL]
curl -I [URL]
```

**Performance Issues**:
```bash
make perf-test
node scripts/check-images.js
```

### Getting Help

1. Check the logs: `make logs`
2. Validate configuration: `make validate`
3. Review documentation in:
   - `DEPLOYMENT-GUIDE.md` - Comprehensive deployment guide
   - `DEPLOYMENT-PROCEDURES.md` - Detailed procedures
   - `DEPLOYMENT-CONFIGURATION.md` - Configuration reference
   - `CONTENT-MANAGEMENT.md` - Content management guide

### Emergency Contacts

- **Technical Issues**: [admin@swdclub.org]
- **Content Issues**: [content@swdclub.org]
- **Hosting Support**: [hosting-support]

## Security

### Environment Variables
- Never commit `.env` files to version control
- Use `.env.example` as a template
- Keep production credentials secure

### Deployment Security
- Production deployments require manual confirmation
- Automatic backups before deployment
- Rollback capabilities available

## Performance

### Optimization Features
- Automatic image optimization
- CSS/JS minification
- Gzip compression
- CDN support (production)
- Caching headers

### Performance Monitoring
```bash
make perf-test
make docker-lighthouse
```

## Contributing

### Content Contributors
1. Follow the content workflow in `CONTENT-WORKFLOW.md`
2. Use provided archetypes for new content
3. Test locally before submission
4. Follow style guide and brand guidelines

### Technical Contributors
1. Follow Git workflow with feature branches
2. Test changes in development environment
3. Ensure all tests pass
4. Update documentation as needed

## License and Support

This deployment system is designed specifically for the Spanish Water Dog Club of America website. For support or questions, contact the website committee or technical administrator.

---

**Last Updated**: December 2024
**Version**: 2.0
**Maintainer**: Website Committee