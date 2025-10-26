# Clinic Management System - Cloud Integration Guide

## Complete Setup Guide for n8n and Google Sheets Integration

This guide provides step-by-step instructions for setting up automated data processing, cloud synchronization, and export automation for your clinic management system.

## Table of Contents

1. [Overview](#overview)
2. [n8n Setup](#n8n-setup)
3. [Google Sheets Setup](#google-sheets-setup)
4. [Clinic System Configuration](#clinic-system-configuration)
5. [Data Cleaning Options](#data-cleaning-options)
6. [Automation Scheduling](#automation-scheduling)
7. [Troubleshooting](#troubleshooting)

## Overview

The cloud integration system provides:

- **Automated appointment processing** via n8n webhooks
- **Real-time data sync** to Google Sheets
- **Automated email notifications** to patients
- **Scheduled data exports** with cleaning options
- **Offline queue management** with retry mechanisms
- **Comprehensive monitoring** and logging

## n8n Setup

### 1. Install n8n

Choose one of the following options:

#### Option A: n8n Cloud (Recommended for beginners)
1. Visit [n8n.cloud](https://n8n.cloud)
2. Sign up for an account
3. Create a new workflow

#### Option B: Self-hosted n8n
```bash
# Using npm
npm install n8n -g
n8n start

# Using Docker
docker run -it --rm --name n8n -p 5678:5678 n8nio/n8n

# Using Docker Compose
version: '3.1'
services:
  n8n:
    image: n8nio/n8n
    ports:
      - "5678:5678"
    environment:
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=admin
      - N8N_BASIC_AUTH_PASSWORD=your_password
    volumes:
      - ~/.n8n:/home/node/.n8n
```

### 2. Create Workflow

1. **Create New Workflow**
   - Click "New Workflow" in n8n interface
   - Name it "Clinic Appointment Processing"

2. **Import Workflow Template**
   - Copy the workflow JSON from the Templates tab in Cloud Settings
   - In n8n, click "Import from JSON"
   - Paste the workflow code

### 3. Configure Nodes

#### Webhook Trigger Node
```javascript
// Configuration
HTTP Method: POST
Path: clinic-appointment
Response Mode: Response Node
```

#### Data Validation & Cleaning Node
```javascript
// Function Code
const appointmentData = $json;

// Validate required fields
const requiredFields = ['patientName', 'patientEmail', 'patientPhone', 'appointmentDate', 'appointmentTime', 'doctorName', 'serviceType'];
const missingFields = requiredFields.filter(field => !appointmentData[field]);

if (missingFields.length > 0) {
  throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
}

// Clean and format data
const cleanedData = {
  ...appointmentData,
  patientEmail: appointmentData.patientEmail.toLowerCase().trim(),
  patientPhone: appointmentData.patientPhone.replace(/[^\d+\-\s()]/g, ''),
  patientName: appointmentData.patientName.replace(/\b\w/g, l => l.toUpperCase()),
  timestamp: new Date().toISOString(),
  status: 'confirmed'
};

return cleanedData;
```

#### Google Sheets Node
```javascript
// Configuration
Authentication: Service Account
Resource: Sheet
Operation: Append or Update
Document ID: [Your Spreadsheet ID]
Sheet Name: Appointments
Column to Match On: B (Reference Number)
Value to Match On: ={{$json.referenceNumber}}
```

#### Email Notification Node
```javascript
// Configuration
From Email: noreply@clinic.com
To Email: ={{$json.patientEmail}}
Subject: Appointment Confirmation - {{$json.referenceNumber}}
Text: Dear {{$json.patientName}},

Your appointment has been confirmed:

Date: {{$json.appointmentDate}}
Time: {{$json.appointmentTime}}
Doctor: {{$json.doctorName}}
Service: {{$json.serviceType}}
Reference: {{$json.referenceNumber}}

Please arrive 15 minutes early.

Best regards,
Clinic Team
```

### 4. Set Up Credentials

#### Google Sheets Service Account
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google Sheets API
4. Create Service Account credentials
5. Download JSON key file
6. In n8n, add Google Sheets credentials using the JSON key

#### Email Service (SMTP)
```javascript
// SMTP Configuration
Host: smtp.gmail.com (or your email provider)
Port: 587
Security: STARTTLS
Username: your-email@gmail.com
Password: your-app-password
```

### 5. Test Workflow

1. **Activate Workflow**
   - Click "Active" toggle in n8n
   - Copy the webhook URL

2. **Test with Sample Data**
```json
{
  "patientName": "John Doe",
  "patientEmail": "john@example.com",
  "patientPhone": "+1234567890",
  "appointmentDate": "2024-01-15",
  "appointmentTime": "10:00",
  "doctorName": "Dr. Smith",
  "serviceType": "Consultation",
  "referenceNumber": "APT-20240115-001"
}
```

## Google Sheets Setup

### 1. Create Spreadsheet

1. **Create New Sheet**
   - Go to [Google Sheets](https://sheets.google.com)
   - Click "Create" → "Blank spreadsheet"
   - Name it "Clinic Appointments"

2. **Add Column Headers**
   Copy and paste these headers in row 1:
   ```
   Timestamp	Reference Number	Patient Name	Patient Email	Patient Phone	Patient CNIC	Appointment Date	Appointment Time	Doctor Name	Service Type	Notes	Source	Status
   ```

### 2. Configure Permissions

1. **Share with Service Account**
   - Click "Share" button
   - Add your service account email
   - Give "Editor" permissions

2. **Get Spreadsheet ID**
   - Copy ID from URL: `https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit`

### 3. Create Multiple Sheets (Optional)

Create additional sheets for different data types:

#### Patients Sheet
```
Patient ID	Name	Email	Phone	CNIC	Date of Birth	Address	Emergency Contact	Registration Date	Last Visit
```

#### Prescriptions Sheet
```
Prescription ID	Patient Name	Doctor Name	Date	Diagnosis	Medications	Notes	Reference Number
```

#### Analytics Sheet
```
Date	Total Appointments	New Patients	Revenue	Doctor	Service Type	Status
```

## Clinic System Configuration

### 1. Basic Configuration

1. **Navigate to Cloud Settings**
   - Go to Admin → Cloud Settings
   - Click on "n8n Integration" tab

2. **Enter Webhook URL**
   - Paste your n8n webhook URL
   - Format: `https://your-n8n-instance.com/webhook/clinic-appointment`

3. **Configure API Key (Optional)**
   - Add API key for additional security
   - This will be sent as Authorization header

### 2. Google Sheets Configuration

1. **Enter Spreadsheet ID**
   - Paste the ID from your Google Sheets URL

2. **Set Sheet Name**
   - Default: "Appointments"
   - Change if you named your sheet differently

### 3. Sync Settings

```javascript
// Recommended Settings
Auto Sync: Enabled
Retry Attempts: 3
Retry Delay: 5000ms (5 seconds)
```

### 4. Test Connection

1. Click "Test Connection" button
2. Verify successful response
3. Check Google Sheets for test data

## Data Cleaning Options

The system provides comprehensive data cleaning features:

### 1. Phone Number Cleaning
```javascript
// Before: +92-321-1234567, (321) 123-4567, 03211234567
// After: +92-321-1234567, (321) 123-4567, 03211234567
phone = phone.replace(/[^\d+\-\s()]/g, '');
```

### 2. Email Validation
```javascript
// Converts to lowercase and trims whitespace
// Validates email format
email = email.toLowerCase().trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error('Invalid email format');
}
```

### 3. Name Formatting
```javascript
// Converts to proper case
// "john doe" → "John Doe"
name = name.replace(/\b\w/g, l => l.toUpperCase());
```

### 4. CNIC Formatting
```javascript
// Removes invalid characters, keeps only digits and hyphens
// "12345-6789012-3" → "12345-6789012-3"
cnic = cnic.replace(/[^\d-]/g, '');
```

### 5. Date Standardization
```javascript
// Converts to ISO format
// "15/01/2024" → "2024-01-15"
date = new Date(date).toISOString().split('T')[0];
```

### 6. Duplicate Removal
```javascript
// Removes duplicate entries based on:
// - Patient email + appointment date
// - Reference number
// - Phone number + appointment time
```

## Automation Scheduling

### 1. Export Automation

Configure automated exports in the Automation tab:

#### Schedule Options
- **Daily**: Export every day at specified time
- **Weekly**: Export every week on specified day
- **Monthly**: Export on specified date each month

#### Data Types
- ✅ Appointments
- ✅ Patients  
- ✅ Prescriptions
- ✅ Analytics

#### Export Formats
- **CSV**: Compatible with Excel, easy to import
- **Excel**: Native Excel format with formatting
- **JSON**: For developers and API integration

### 2. Email Notifications

```javascript
// Configuration
Recipients: admin@clinic.com, manager@clinic.com
Subject: Automated Export - [Date]
Body: 
Dear Team,

The automated export has been completed successfully.

Export Details:
- Date: [Date]
- Data Types: [Types]
- Format: [Format]
- Records: [Count]

The files are ready for download from the system.

Best regards,
Clinic Management System
```

### 3. Cloud Sync Automation

```javascript
// Automatic sync triggers
- New appointment created
- Appointment updated
- Patient information changed
- Prescription added

// Retry mechanism
- Failed syncs added to offline queue
- Automatic retry with exponential backoff
- Manual queue processing available
```

## Troubleshooting

### Common Issues

#### 1. Webhook Connection Failed
```
Error: Connection test failed
Solution:
- Check webhook URL format
- Verify n8n workflow is active
- Test with curl command:
  curl -X POST https://your-webhook-url \
    -H "Content-Type: application/json" \
    -d '{"test": true}'
```

#### 2. Google Sheets Permission Denied
```
Error: Permission denied
Solution:
- Verify service account email is shared with sheet
- Check service account has Editor permissions
- Ensure Google Sheets API is enabled
```

#### 3. Email Notifications Not Sending
```
Error: Email send failed
Solution:
- Check SMTP credentials
- Verify email provider settings
- Enable "Less secure app access" for Gmail
- Use App Passwords for Gmail
```

#### 4. Data Validation Errors
```
Error: Missing required fields
Solution:
- Check required fields in clinic system
- Verify data mapping in n8n workflow
- Review validation function code
```

### Debug Steps

#### 1. Check n8n Execution Log
1. Go to n8n workflow
2. Click "Executions" tab
3. Review failed executions
4. Check error messages and data

#### 2. Verify Google Sheets Data
1. Open your Google Sheet
2. Check if data is being added
3. Verify column mapping
4. Look for error rows

#### 3. Monitor Sync Logs
1. Go to Cloud Settings → Monitoring
2. Review recent sync operations
3. Check success/failure rates
4. Process offline queue if needed

#### 4. Test Individual Components
```javascript
// Test webhook only
curl -X POST https://your-webhook-url \
  -H "Content-Type: application/json" \
  -d '{"patientName": "Test Patient"}'

// Test Google Sheets API
// Use Google Sheets API Explorer

// Test email sending
// Send test email from n8n
```

### Performance Optimization

#### 1. Batch Processing
```javascript
// Process multiple appointments together
// Reduce API calls to Google Sheets
// Implement bulk email sending
```

#### 2. Caching
```javascript
// Cache Google Sheets data
// Store frequently accessed data locally
// Implement smart refresh mechanisms
```

#### 3. Error Handling
```javascript
// Implement comprehensive error handling
// Log all errors for debugging
// Provide meaningful error messages
```

## Security Best Practices

### 1. API Security
- Use HTTPS for all webhook URLs
- Implement API key authentication
- Validate all incoming data
- Sanitize user inputs

### 2. Data Protection
- Encrypt sensitive data in transit
- Use service accounts for Google Sheets
- Implement access controls
- Regular security audits

### 3. Backup Strategy
- Regular data backups
- Multiple backup locations
- Test restore procedures
- Document recovery processes

## Support and Resources

### Documentation Links
- [n8n Documentation](https://docs.n8n.io)
- [Google Sheets API](https://developers.google.com/sheets/api)
- [Clinic System API](./api-documentation.md)

### Community Support
- [n8n Community](https://community.n8n.io)
- [Clinic System Discord](https://discord.com/invite/clinic-system)

### Professional Support
- Email: support@clinic-system.com
- Phone: +1-800-CLINIC-1
- Live Chat: Available 24/7

---

**Last Updated**: January 2024  
**Version**: 2.0  
**Author**: Clinic Management System Team