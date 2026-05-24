# AWS Cloud-Native Deployment Guide | Travel Tales Platform

This guide outlines the step-by-step deployment procedure for putting the **Travel Tales** platform into production on Amazon Web Services (AWS) using a production-ready, cloud-native architecture.

---

## 🏗️ Architecture Overview

*   **Frontend Client**: React build hosted on **AWS S3** (Static Web Hosting) cached and distributed globally via **AWS CloudFront** with SSL/TLS encryption.
*   **Backend Server**: Node.js Express API running on an **AWS EC2** instance, managed by **PM2** process manager, and fronted by an **Nginx** reverse proxy.
*   **Database**: Managed **AWS RDS PostgreSQL** instance, restricted by security groups to allow access only from the backend EC2 instance.
*   **Domain & DNS**: **AWS Route 53** mapping domains to CloudFront (frontend) and Nginx/EC2 (backend API).

---

## 📋 Step-by-Step Deployment Instructions

### Step 1: Push Source Code to GitHub
1.  Initialize a git repository in the workspace:
    ```bash
    git init
    git add .
    git commit -m "Initial commit - Travel Tales Platform"
    ```
2.  Create a repository on GitHub (e.g. `travel-tales`).
3.  Add the remote URL and push:
    ```bash
    git remote add origin https://github.com/your-username/travel-tales.git
    git branch -M main
    git push -u origin main
    ```

---

### Step 2: Create AWS RDS PostgreSQL Database
1.  Navigate to **AWS RDS Console** -> **Databases** -> **Create database**.
2.  Choose **Standard create** -> **PostgreSQL**.
3.  Templates: Choose **Free tier** (or Dev/Test for production).
4.  Settings:
    *   **DB Instance Identifier**: `traveltales-db`
    *   **Master Username**: `postgres`
    *   **Master Password**: Select a secure password (e.g. `Tr4velT4lesSecureDB2026`).
5.  Connectivity:
    *   **Virtual Private Cloud (VPC)**: Select your default VPC.
    *   **Public access**: Choose **No** (crucial for security).
    *   **VPC Security Group**: Create new -> Name it `traveltales-rds-sg`.
6.  Click **Create database**. Once created, copy the database **Endpoint**.

---

### Step 3: Launch AWS EC2 Instance for Backend
1.  Navigate to **AWS EC2 Console** -> **Instances** -> **Launch instances**.
2.  Name: `traveltales-backend`
3.  AMI: **Ubuntu Server 22.04 LTS** (or 24.04 LTS).
4.  Instance type: **t3.micro** (Free Tier eligible).
5.  Key pair: Create a new key pair (`traveltales-key.pem`) and download it.
6.  Network settings:
    *   **Auto-assign Public IP**: Enable.
    *   Create **Security Group** `traveltales-backend-sg`:
        *   Allow **SSH** (Port 22) from your IP.
        *   Allow **HTTP** (Port 80) from Anywhere.
        *   Allow **HTTPS** (Port 443) from Anywhere.
7.  Launch the instance and copy its **Public IP**.

---

### Step 4: Configure Security Groups (EC2 to RDS connection)
To allow the EC2 backend instance to connect securely to RDS:
1.  Navigate to the **RDS Console** -> **Databases** -> Select `traveltales-db`.
2.  Under **Connectivity & security**, click the security group `traveltales-rds-sg`.
3.  Edit **Inbound rules**:
    *   Add rule: **PostgreSQL** (Port 5432).
    *   Source: Select **Custom** and search for the backend EC2 security group `traveltales-backend-sg`.
    *   Delete any default rules that allow Port 5432 from anywhere (`0.0.0.0/0`).
4.  Save rules. This secures your DB so that only your backend EC2 instance can query it.

---

### Step 5: Configure Backend Server on EC2
1.  SSH into your EC2 instance:
    ```bash
    chmod 400 traveltales-key.pem
    ssh -i "traveltales-key.pem" ubuntu@your-ec2-public-ip
    ```
2.  Update Ubuntu packages and install Node.js:
    ```bash
    sudo apt update && sudo apt upgrade -y
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
    ```
3.  Clone the GitHub repository:
    ```bash
    git clone https://github.com/your-username/travel-tales.git
    cd travel-tales/server
    ```
4.  Install dependencies:
    ```bash
    npm install
    ```
5.  Configure the production environment variable file:
    ```bash
    nano .env
    ```
    Paste your production settings:
    ```env
    PORT=5000
    NODE_ENV=production
    DATABASE_URL="postgresql://postgres:Tr4velT4lesSecureDB2026@your-rds-endpoint:5432/postgres?schema=public"
    JWT_SECRET="your-production-jwt-secret-string"
    GEMINI_API_KEY="your-gemini-api-key"
    OPENWEATHER_API_KEY="your-openweather-api-key"
    ```
6.  Open `src/prisma/schema.prisma` and ensure `provider = "postgresql"` is set.
7.  Run Prisma migrations to deploy database schema to AWS RDS:
    ```bash
    npx prisma migrate deploy --schema=src/prisma/schema.prisma
    ```
8.  Install and configure **PM2** process manager to run the app continuously:
    ```bash
    sudo npm install -g pm2
    pm2 start src/index.js --name traveltales-api
    pm2 save
    pm2 startup
    ```

---

### Step 6: Install & Configure Nginx (Reverse Proxy & SSL)
1.  Install Nginx:
    ```bash
    sudo apt install nginx -y
    ```
2.  Configure Nginx to proxy traffic from port 80 (HTTP) to port 5000 (Node API):
    ```bash
    sudo nano /etc/nginx/sites-available/default
    ```
    Replace file contents with:
    ```nginx
    server {
        listen 80;
        server_name api.yourdomain.com; # Your API subdomain

        location / {
            proxy_pass http://localhost:5000;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }

        # Handle static uploads files
        location /uploads/ {
            alias /home/ubuntu/travel-tales/server/uploads/;
        }
    }
    ```
3.  Test Nginx and restart:
    ```bash
    sudo nginx -t
    sudo systemctl restart nginx
    ```
4.  Configure Certbot for Free SSL:
    ```bash
    sudo apt install certbot python3-certbot-nginx -y
    sudo certbot --nginx -d api.yourdomain.com
    ```
    Follow prompts to enable redirecting HTTP to HTTPS.

---

### Step 7: Build and Deploy Frontend to AWS S3 & CloudFront

#### 1. Configure Client Environment
Update `client/src` API calls to point to your backend domain:
In files like `client/src/context/AuthContext.jsx`, `client/src/components/TaleCard.jsx`, `client/src/pages/CreateTale.jsx`, etc., update the base URL:
`http://localhost:5000` -> `https://api.yourdomain.com`

#### 2. Compile Vite Build
Run the production build command inside the `client` directory locally:
```bash
npm run build
```
This generates a production-ready static site bundle in `client/dist/`.

#### 3. Create AWS S3 Bucket
1.  Navigate to **AWS S3 Console** -> **Create bucket**.
2.  Bucket name: `yourdomain.com` (must be unique).
3.  Object Ownership: ACLs disabled.
4.  Block Public Access: Uncheck "Block all public access" (required to make it a public static site) and check the acknowledgement.
5.  Create bucket.
6.  Enable Static Website Hosting:
    *   Go to **Properties** -> **Static website hosting** -> Enable.
    *   Index document: `index.html`
    *   Error document: `index.html` (important for React Router single-page apps).
    *   Save.
7.  Add S3 Bucket Policy (under **Permissions** -> **Bucket policy**):
    ```json
    {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "PublicReadGetObject",
                "Effect": "Allow",
                "Principal": "*",
                "Action": "s3:GetObject",
                "Resource": "arn:aws:s3:::yourdomain.com/*"
            }
        ]
    }
    ```
8.  Upload all files inside `client/dist/` into the S3 bucket root.

#### 4. Configure AWS CloudFront CDN
1.  Navigate to **CloudFront Console** -> **Create distribution**.
2.  **Origin domain**: Select your S3 bucket website endpoint (use the S3 website hosting endpoint, e.g., `yourdomain.com.s3-website.amazonaws.com` rather than the raw bucket S3 ARN to ensure React Routing error fallbacks work correctly).
3.  **Viewer Protocol Policy**: Redirect HTTP to HTTPS.
4.  **Alternate Domain Names (CNAME)**: Add `yourdomain.com` and `www.yourdomain.com`.
5.  **Custom SSL Certificate**: Select your SSL certificate from AWS Certificate Manager (ACM) created in US-East-1 (N. Virginia).
6.  **Default Root Object**: `index.html`
7.  Under **Error Pages** tab, create a Custom Error Response:
    *   HTTP Error Code: **404 Not Found**
    *   Customize Error Response: **Yes**
    *   Response Page Path: `/index.html`
    *   HTTP Response Code: **200 OK**
    This enables seamless React Router URL routing updates.
8.  Click **Create distribution**. Copy the generated CloudFront **Distribution Domain Name** (e.g. `d123456abcdef.cloudfront.net`).

---

### Step 8: Route Custom Domain Using AWS Route 53
1.  Navigate to **AWS Route 53 Console** -> **Hosted Zones** -> Select your domain `yourdomain.com` (or register one).
2.  **Create Record** for the Frontend Site:
    *   Record Name: Leave blank (root domain `yourdomain.com`) or `www`.
    *   Record Type: **A - Alias to CloudFront distribution**.
    *   Alias: Toggle on.
    *   Choose endpoint: **Alias to CloudFront distribution**.
    *   Select your CloudFront distribution from the list.
3.  **Create Record** for the Backend API:
    *   Record Name: `api`
    *   Record Type: **A - Alias to IPv4 address** (or non-alias Simple Routing).
    *   Value: Enter your backend EC2 instance **Public IP**.
4.  Click **Save records**. Within a few minutes, DNS changes will propagate, and your complete Travel Tales cloud platform will be live at `https://yourdomain.com` connecting to API requests at `https://api.yourdomain.com`!
