# Makefile for Spanish Water Dog Club Website
# Provides convenient commands for development and deployment

.PHONY: help install dev build test deploy clean docker-dev docker-build docker-test

# Default target
help:
	@echo "Spanish Water Dog Club Website - Available Commands"
	@echo ""
	@echo "Development:"
	@echo "  make install     Install dependencies and set up environment"
	@echo "  make dev         Start development server"
	@echo "  make build       Build site for production"
	@echo "  make test        Run all tests"
	@echo ""
	@echo "Deployment:"
	@echo "  make deploy-dev  Deploy to development"
	@echo "  make deploy-staging  Deploy to staging"
	@echo "  make deploy-prod Deploy to production"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-dev  Start Docker development environment"
	@echo "  make docker-build Build site using Docker"
	@echo "  make docker-test Test built site using Docker"
	@echo ""
	@echo "Maintenance:"
	@echo "  make clean       Clean build files and caches"
	@echo "  make backup      Create backup of current state"
	@echo "  make validate    Validate content and configuration"
	@echo ""

# Variables
HUGO_ENV ?= development
NODE_ENV ?= development
HUGO_PORT ?= 1313

# Installation and setup
install:
	@echo "Setting up Spanish Water Dog Club website..."
	@./scripts/environment-setup.sh $(HUGO_ENV)
	@echo "Setup complete!"

# Development
dev:
	@echo "Starting development server..."
	@HUGO_ENV=development NODE_ENV=development hugo server -D --buildFuture --port $(HUGO_PORT)

# Build
build:
	@echo "Building site for $(HUGO_ENV) environment..."
	@node scripts/build-config.js build $(HUGO_ENV)

build-dev:
	@$(MAKE) build HUGO_ENV=development

build-staging:
	@$(MAKE) build HUGO_ENV=staging

build-prod:
	@$(MAKE) build HUGO_ENV=production

# Testing
test:
	@echo "Running all tests..."
	@node scripts/run-all-tests.js

test-content:
	@echo "Running content validation..."
	@node scripts/validate-content.js

test-links:
	@echo "Checking links..."
	@node scripts/check-links.js

test-images:
	@echo "Checking images..."
	@node scripts/check-images.js

# Deployment
deploy-dev:
	@echo "Deploying to development..."
	@./scripts/deployment-manager.sh deploy development

deploy-staging:
	@echo "Deploying to staging..."
	@./scripts/deployment-manager.sh deploy staging

deploy-prod:
	@echo "Deploying to production..."
	@./scripts/deployment-manager.sh deploy production

# Docker commands
docker-dev:
	@echo "Starting Docker development environment..."
	@docker-compose up hugo-dev

docker-build:
	@echo "Building site using Docker..."
	@docker-compose run --rm hugo-build

docker-test:
	@echo "Testing built site using Docker..."
	@docker-compose up -d nginx
	@echo "Site available at http://localhost:8080"
	@echo "Press Ctrl+C to stop..."
	@docker-compose logs -f nginx

docker-lighthouse:
	@echo "Running Lighthouse performance tests..."
	@docker-compose run --rm lighthouse lhci autorun

# Maintenance
clean:
	@echo "Cleaning build files and caches..."
	@rm -rf public/
	@rm -rf resources/
	@rm -rf .hugo_build.lock
	@rm -f hugo_stats.json
	@echo "Clean complete!"

backup:
	@echo "Creating backup..."
	@./scripts/deployment-manager.sh list-backups

validate:
	@echo "Validating configuration and content..."
	@./scripts/environment-setup.sh --validate
	@node scripts/validate-content.js

# Rollback
rollback-staging:
	@echo "Rolling back staging deployment..."
	@./scripts/deployment-manager.sh rollback staging

rollback-prod:
	@echo "Rolling back production deployment..."
	@./scripts/deployment-manager.sh rollback production

# Logs
logs:
	@echo "Showing recent deployment logs..."
	@tail -f logs/deployment.log

# Environment management
env-dev:
	@echo "Setting up development environment..."
	@./scripts/environment-setup.sh development

env-staging:
	@echo "Setting up staging environment..."
	@./scripts/environment-setup.sh staging

env-prod:
	@echo "Setting up production environment..."
	@./scripts/environment-setup.sh production

# Content management
new-page:
	@echo "Creating new page..."
	@read -p "Enter page name: " name; \
	read -p "Enter section (breed/health/training/etc): " section; \
	hugo new $$section/$$name.md

new-event:
	@echo "Creating new event..."
	@read -p "Enter event name: " name; \
	hugo new events/$$name.md

new-breeder:
	@echo "Creating new breeder listing..."
	@read -p "Enter breeder name: " name; \
	hugo new breeders/$$name.md

# Performance monitoring
perf-test:
	@echo "Running performance tests..."
	@node scripts/responsive-test.js
	@node scripts/functionality-test.js

# Security checks
security-check:
	@echo "Running security checks..."
	@echo "Checking for sensitive information in content..."
	@grep -r -i "password\|secret\|key\|token" content/ || echo "No sensitive information found"
	@echo "Checking file permissions..."
	@find . -type f -perm -002 -not -path "./.git/*" || echo "No world-writable files found"

# Update dependencies
update:
	@echo "Updating Hugo theme..."
	@git submodule update --remote themes/hugo-universal-theme
	@echo "Update complete!"

# Quick commands for common tasks
serve: dev
start: dev
stop:
	@pkill -f "hugo server" || echo "No Hugo server running"

# CI/CD helpers
ci-test:
	@$(MAKE) validate
	@$(MAKE) test
	@$(MAKE) build-prod

ci-deploy-staging:
	@$(MAKE) ci-test
	@$(MAKE) deploy-staging

ci-deploy-prod:
	@$(MAKE) ci-test
	@$(MAKE) deploy-prod