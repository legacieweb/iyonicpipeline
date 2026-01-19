# Render Deployment Guide

This guide will help you deploy the IyoniCorp Pipeline Management application on Render.com.

## Overview

The application consists of two main components:
1. **Backend API** - Node.js/Express server with MongoDB database
2. **Frontend** - React application

## Prerequisites

1. Create a Render.com account: https://render.com/
2. Connect your GitHub/GitLab account to Render
3. Make sure your code is pushed to a remote repository

## Deployment Steps

### 1. Deploy using render.yaml (Recommended)

Render supports automatic deployment using a `render.yaml` file. This file describes the entire infrastructure needed.

1. Go to your Render dashboard: https://dashboard.render.com/
2. Click "New" → "Blueprint"
3. Connect to your repository containing the application
4. Render will automatically detect the `render.yaml` file
5. Review the configuration and click "Deploy"

### 2. Manual Deployment (Alternative)

If you prefer to deploy manually:

#### Backend Deployment

1. Create a new "Web Service" on Render
2. Select your repository and branch
3. Configure:
   - **Name**: `iyonicorp-backend`
   - **Environment**: Node
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
4. Add Environment Variables (under "Advanced" → "Environment Variables"):
   - `MONGODB_URI`: Your MongoDB connection string
   - `JWT_SECRET`: A secure random string
   - `PORT`: 5000
   - `CLIENT_URL`: The URL of your frontend (will be available after frontend deployment)
   - `EMAIL_SERVICE`: gmail
   - `EMAIL_USER`: iyonicorp@gmail.com
   - `EMAIL_PASSWORD`: dikfirjarvijwskx
5. Click "Deploy"

#### Frontend Deployment

1. Create a new "Static Site" on Render
2. Select your repository and branch
3. Configure:
   - **Name**: `iyonicorp-frontend`
   - **Environment**: Static
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Publish Directory**: `./frontend/build`
4. Add Environment Variable:
   - `REACT_APP_API_URL`: The URL of your backend (from backend deployment)
5. Click "Deploy"

#### Database Deployment

1. Create a new "MongoDB" service on Render
2. Select the free plan
3. Name it `iyonicorp-db`
4. Click "Create"

## Environment Variables

### Backend Variables

| Variable | Description | Example |
|----------|-------------|---------|
| MONGODB_URI | MongoDB connection string | `mongodb+srv://...` |
| JWT_SECRET | Secret key for JWT tokens | `your-secret-key` |
| PORT | Server port | 5000 |
| CLIENT_URL | Frontend URL for CORS | `https://your-frontend.onrender.com` |
| EMAIL_SERVICE | Email provider | gmail |
| EMAIL_USER | Email address | iyonicorp@gmail.com |
| EMAIL_PASSWORD | Email password/app password | dikfirjarvijwskx |

### Frontend Variables

| Variable | Description | Example |
|----------|-------------|---------|
| REACT_APP_API_URL | Backend API URL | `https://your-backend.onrender.com` |

## Verification

After deployment:

1. **Backend Health Check**: Visit `https://your-backend.onrender.com/api/health` - should return `{"status": "Backend is running"}`
2. **Frontend Access**: Visit `https://your-frontend.onrender.com`
3. **Test Functionality**:
   - Sign up for a new account
   - Create a pipeline
   - Check the dashboard
   - View leads

## Troubleshooting

### Common Issues

1. **API Connection Errors**: Verify the `REACT_APP_API_URL` in frontend matches the backend URL
2. **CORS Errors**: Check that `CLIENT_URL` in backend matches the frontend URL
3. **Database Connection**: Verify the `MONGODB_URI` is correct and the database is accessible
4. **Build Failures**: Check the build logs for errors (npm install or build issues)

### Logs

- **Backend Logs**: Available in Render dashboard → iyonicorp-backend → Logs
- **Frontend Logs**: Available in Render dashboard → iyonicorp-frontend → Logs
- **Database Logs**: Available in Render dashboard → iyonicorp-db → Logs

## Performance Optimization

- The free plan has limitations. Consider upgrading for production use
- Enable CDN for the frontend
- Add custom domain
- Set up monitoring and alerting

## Updates

To update the application:
1. Push changes to your repository
2. Render will automatically detect and deploy updates
3. Check deployment status in the Render dashboard

## Security Considerations

- Keep all secrets and API keys secure
- Enable HTTPS (Render provides this by default)
- Regularly update dependencies
- Monitor application logs for suspicious activity
