# TMPay Installation Guide

This document provides a comprehensive guide for installing and setting up the TMPay Transaction Manager system in various environments.

## System Requirements

### Minimum Requirements

- **Node.js**: v18.0.0 or higher
- **PostgreSQL**: v14.0 or higher
- **Operating System**: Linux (recommended), macOS, or Windows
- **Memory**: 4GB RAM minimum, 8GB recommended
- **Disk Space**: 20GB minimum for application and database
- **CPU**: 2 cores minimum, 4 cores recommended

### Recommended Production Environment

- **Node.js**: v20.x LTS
- **PostgreSQL**: v15.x
- **Operating System**: Ubuntu 22.04 LTS
- **Memory**: 16GB RAM
- **Disk Space**: 100GB SSD
- **CPU**: 4+ cores
- **Network**: 100Mbps+ stable connection

## Installation Methods

TMPay can be installed using several methods:

1. [Local Development Installation](#local-development-installation)
2. [Production Server Installation](#production-server-installation)
3. [Docker Installation](#docker-installation)
4. [Cloud Deployment](#cloud-deployment)

## Local Development Installation

### Prerequisites

- Node.js (v18+)
- npm (v9+)
- PostgreSQL (v14+)
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-organization/tmpay.git
cd tmpay
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Set Up Environment Variables

Create a `.env` file in the root directory:

```
# Database Connection
DATABASE_URL=postgresql://username:password@localhost:5432/tmpay
PGUSER=username
PGPASSWORD=password
PGHOST=localhost
PGPORT=5432
PGDATABASE=tmpay

# Session Secret
SESSION_SECRET=your-secure-session-secret

# Casino API Credentials
CITY_MANAGER_TOKEN=your-city-manager-token
REGIONAL_MANAGER_TOKEN=your-regional-manager-token
COUNTRY_MANAGER_TOKEN=your-country-manager-token

# Server Configuration
PORT=5000
NODE_ENV=development
```

### Step 4: Set Up the Database

1. Create a PostgreSQL database:

```bash
createdb tmpay
```

2. Push the schema to the database:

```bash
npm run db:push
```

### Step 5: Create Initial Admin User

```bash
npm run create-admin
```

Follow the prompts to create the initial admin user (owner).

### Step 6: Start the Development Server

```bash
npm run dev
```

The server should now be running at http://localhost:5000.

## Production Server Installation

### Prerequisites

- Node.js (v18+)
- npm (v9+)
- PostgreSQL (v14+)
- Nginx (recommended)
- PM2 or similar process manager
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-organization/tmpay.git
cd tmpay
```

### Step 2: Install Dependencies

```bash
npm install --production
```

### Step 3: Set Up Environment Variables

Create a `.env` file in the root directory with production settings:

```
# Database Connection
DATABASE_URL=postgresql://username:password@localhost:5432/tmpay
PGUSER=username
PGPASSWORD=password
PGHOST=localhost
PGPORT=5432
PGDATABASE=tmpay

# Session Secret
SESSION_SECRET=your-very-secure-session-secret

# Casino API Credentials
CITY_MANAGER_TOKEN=your-city-manager-token
REGIONAL_MANAGER_TOKEN=your-regional-manager-token
COUNTRY_MANAGER_TOKEN=your-country-manager-token

# Server Configuration
PORT=5000
NODE_ENV=production
```

### Step 4: Set Up the Database

1. Create a PostgreSQL database:

```bash
createdb tmpay
```

2. Push the schema to the database:

```bash
npm run db:push
```

### Step 5: Build the Application

```bash
npm run build
```

### Step 6: Create Initial Admin User

```bash
npm run create-admin
```

### Step 7: Set Up Process Manager (PM2)

1. Install PM2 globally:

```bash
npm install -g pm2
```

2. Create a PM2 ecosystem file (`ecosystem.config.js`):

```javascript
module.exports = {
  apps: [{
    name: 'tmpay',
    script: 'server/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
    }
  }]
};
```

3. Start the application with PM2:

```bash
pm2 start ecosystem.config.js
```

4. Set up PM2 to start on system boot:

```bash
pm2 startup
pm2 save
```

### Step 8: Set Up Nginx Reverse Proxy

1. Install Nginx:

```bash
sudo apt update
sudo apt install nginx
```

2. Create an Nginx configuration file:

```bash
sudo nano /etc/nginx/sites-available/tmpay
```

3. Add the following configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # For uploads directory
    location /uploads {
        alias /path/to/tmpay/uploads;
        expires 1d;
        add_header Cache-Control "public, max-age=86400";
    }
}
```

4. Enable the site and restart Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/tmpay /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 9: Set Up SSL with Let's Encrypt

1. Install Certbot:

```bash
sudo apt install certbot python3-certbot-nginx
```

2. Obtain and install SSL certificate:

```bash
sudo certbot --nginx -d your-domain.com
```

3. Follow the prompts to complete the SSL setup.

## Docker Installation

### Prerequisites

- Docker
- Docker Compose
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-organization/tmpay.git
cd tmpay
```

### Step 2: Create Docker Environment File

Create a `.env` file for Docker:

```
# Database Connection
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your-secure-password
POSTGRES_DB=tmpay

# Application Environment
NODE_ENV=production
SESSION_SECRET=your-secure-session-secret

# Casino API Credentials
CITY_MANAGER_TOKEN=your-city-manager-token
REGIONAL_MANAGER_TOKEN=your-regional-manager-token
COUNTRY_MANAGER_TOKEN=your-country-manager-token
```

### Step 3: Build and Start Docker Containers

```bash
docker-compose up -d
```

This will start the application and PostgreSQL database in containers.

### Step 4: Create Initial Admin User

```bash
docker-compose exec app npm run create-admin
```

Follow the prompts to create the initial admin user.

## Cloud Deployment

TMPay can be deployed to various cloud platforms:

### Deployment to Heroku

1. Install Heroku CLI:

```bash
npm install -g heroku
```

2. Login to Heroku:

```bash
heroku login
```

3. Create a Heroku app:

```bash
heroku create tmpay-app
```

4. Add PostgreSQL add-on:

```bash
heroku addons:create heroku-postgresql:hobby-dev
```

5. Set environment variables:

```bash
heroku config:set NODE_ENV=production
heroku config:set SESSION_SECRET=your-secure-session-secret
heroku config:set CITY_MANAGER_TOKEN=your-city-manager-token
heroku config:set REGIONAL_MANAGER_TOKEN=your-regional-manager-token
heroku config:set COUNTRY_MANAGER_TOKEN=your-country-manager-token
```

6. Deploy the application:

```bash
git push heroku main
```

7. Create initial admin user:

```bash
heroku run npm run create-admin
```

### Deployment to AWS

For detailed instructions on deploying to AWS, please refer to the [AWS Deployment Guide](aws-deployment-guide.md).

## Post-Installation Steps

After installing TMPay, complete these additional steps:

### 1. Configure File Upload Storage

By default, TMPay stores uploaded files (receipts) in the local filesystem. For production:

1. Create an uploads directory:

```bash
mkdir -p uploads/receipts
chmod -R 755 uploads
```

2. Ensure the application has write permissions to this directory.

### 2. Set Up Regular Backups

For production environments, set up regular database backups:

1. Create a backup script:

```bash
#!/bin/bash
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
pg_dump -U username -d tmpay -F c -f /path/to/backups/tmpay_$TIMESTAMP.dump
```

2. Set up a cron job to run daily:

```
0 2 * * * /path/to/backup_script.sh
```

### 3. Test the Installation

1. Access the application at `http://localhost:5000` or your domain
2. Log in with the admin user created during installation
3. Create a test transaction to verify functionality
4. Upload a test receipt to verify file uploads work

## Troubleshooting

### Database Connection Issues

If you encounter database connection issues:

1. Verify PostgreSQL is running:
```bash
sudo systemctl status postgresql
```

2. Check connection parameters in `.env` file
3. Ensure the database user has proper permissions:
```bash
psql -c "ALTER USER username WITH SUPERUSER;"
```

### File Upload Issues

If file uploads are not working:

1. Check directory permissions:
```bash
ls -la uploads/
```

2. Ensure the application has write access:
```bash
sudo chown -R app-user:app-user uploads/
```

3. Verify the upload directory exists

### Node.js/npm Issues

If you encounter Node.js or npm issues:

1. Verify Node.js version:
```bash
node -v
```

2. Clear npm cache:
```bash
npm cache clean --force
```

3. Reinstall dependencies:
```bash
rm -rf node_modules
npm install
```

## System Configuration

### Security Configuration

For production environments, enhance security with:

1. Set up a firewall:
```bash
sudo ufw allow ssh
sudo ufw allow http
sudo ufw allow https
sudo ufw enable
```

2. Secure PostgreSQL:
```bash
sudo nano /etc/postgresql/14/main/pg_hba.conf
# Restrict access to localhost
```

3. Regularly update system and dependencies:
```bash
sudo apt update && sudo apt upgrade
npm audit fix
```

### Performance Tuning

For better performance:

1. Optimize PostgreSQL settings in `postgresql.conf`:
```
shared_buffers = 1GB
work_mem = 32MB
maintenance_work_mem = 256MB
effective_cache_size = 4GB
```

2. Increase Node.js memory limit if needed:
```bash
NODE_OPTIONS=--max_old_space_size=4096 pm2 start ecosystem.config.js
```

## Upgrading

To upgrade TMPay to a newer version:

1. Backup the database:
```bash
pg_dump -U username -d tmpay -F c -f tmpay_backup.dump
```

2. Pull the latest code:
```bash
git pull origin main
```

3. Install dependencies:
```bash
npm install
```

4. Apply database migrations:
```bash
npm run db:push
```

5. Rebuild the application:
```bash
npm run build
```

6. Restart the application:
```bash
pm2 restart tmpay
```

## Support and Resources

For additional support and resources:

- **Documentation**: Visit the [documentation directory](./README.md)
- **GitHub Issues**: Report issues on the GitHub repository
- **Support Email**: Contact support@tmpay.example.com