# 📋 Appointment Booking Integration Guide

## 🎯 Overview

This guide explains how to set up automated appointment booking using n8n workflows and Google Sheets integration. The system automatically processes appointment requests from the clinic management PWA and stores them in Google Sheets while sending confirmations via email and SMS.

## 🔧 Required Components

### 1. n8n Workflow Platform
- **Purpose**: Automation workflow engine
- **Role**: Processes appointment data and triggers actions
- **Required**: n8n instance (cloud or self-hosted)

### 2. Google Sheets
- **Purpose**: Data storage and management
- **Role**: Stores appointment records for easy access
- **Required**: Google account with Sheets access

### 3. Clinic Management PWA
- **Purpose**: Frontend appointment booking
- **Role**: Collects patient data and sends to n8n
- **Required**: This PWA system

## 📊 Google Sheets Template

### Sheet Structure: "Appointments"

| Column | Field Name | Description | Required | Example |
|--------|------------|-------------|----------|---------|
| A | Timestamp | Auto-generated timestamp | ✅ | 2024-01-15 10:30:00 |
| B | Reference Number | Unique appointment ID | ✅ | APT-20240115-001 |
| C | Patient Name | Full name of patient | ✅ | Ahmed Ali Khan |
| D | Patient Email | Email address | ✅ | ahmed@example.com |
| E | Patient Phone | Phone number | ✅ | +92-300-1234567 |
| F | Patient CNIC | CNIC number | ❌ | 12345-6789012-3 |
| G | Appointment Date | Date of appointment | ✅ | 2024-01-20 |
| H | Appointment Time | Time slot | ✅ | 14:30 |
| I | Doctor Name | Assigned doctor | ✅ | Dr. Sarah Ahmed |
| J | Service Type | Type of service | ✅ | General Consultation |
| K | Notes | Additional notes | ❌ | Follow-up visit |
| L | Source | Booking source | ✅ | web |
| M | Status | Appointment status | ✅ | pending |

### Setup Instructions:

1. **Create Google Sheet**
   ```
   1. Go to sheets.google.com
   2. Create new spreadsheet
   3. Name it "Clinic Appointments"
   4. Add headers in row 1 as shown above
   ```

2. **Share with Service Account**
   ```
   1. Click "Share" button
   2. Add your n8n service account email
   3. Give "Editor" permissions
   4. Copy spreadsheet ID from URL
   ```

3. **Get Spreadsheet ID**
   ```
   URL: https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit
   ID: 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms
   ```

## 🔄 n8n Workflow Template

### Workflow Name: "Clinic Appointment Booking"

### Node Configuration:

#### 1. Webhook Trigger
```json
{
  "node": "Webhook",
  "type": "webhook",
  "settings": {
    "httpMethod": "POST",
    "path": "appointment",
    "responseMode": "responseNode"
  }
}
```

#### 2. Data Validation
```javascript
// Function Node - Validate Data
const requiredFields = [
  'patientName', 'patientEmail', 'patientPhone',
  'appointmentDate', 'appointmentTime', 'doctorName', 'serviceType'
];

const data = $input.first().json;
const errors = [];

// Check required fields
requiredFields.forEach(field => {
  if (!data[field] || data[field].trim() === '') {
    errors.push(`${field} is required`);
  }
});

// Validate email
if (data.patientEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.patientEmail)) {
  errors.push('Invalid email format');
}

// Validate phone
if (data.patientPhone && !/^[\+]?[0-9\-\s\(\)]{10,}$/.test(data.patientPhone)) {
  errors.push('Invalid phone format');
}

if (errors.length > 0) {
  throw new Error(`Validation failed: ${errors.join(', ')}`);
}

// Add metadata
data.timestamp = new Date().toISOString();
data.status = 'pending';
data.referenceNumber = data.referenceNumber || `APT-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;

return { json: data };
```

#### 3. Google Sheets Integration
```json
{
  "node": "Google Sheets",
  "type": "googleSheets",
  "settings": {
    "operation": "append",
    "spreadsheetId": "YOUR_SPREADSHEET_ID",
    "sheetName": "Appointments",
    "range": "A:M",
    "valueInputOption": "USER_ENTERED"
  },
  "values": [
    "={{$json.timestamp}}",
    "={{$json.referenceNumber}}",
    "={{$json.patientName}}",
    "={{$json.patientEmail}}",
    "={{$json.patientPhone}}",
    "={{$json.patientCNIC || ''}}",
    "={{$json.appointmentDate}}",
    "={{$json.appointmentTime}}",
    "={{$json.doctorName}}",
    "={{$json.serviceType}}",
    "={{$json.notes || ''}}",
    "={{$json.source}}",
    "={{$json.status}}"
  ]
}
```

#### 4. Email Notification
```json
{
  "node": "Email",
  "type": "email",
  "settings": {
    "fromEmail": "noreply@yourclinic.com",
    "toEmail": "={{$json.patientEmail}}",
    "subject": "Appointment Confirmation - {{$json.referenceNumber}}",
    "emailFormat": "html"
  },
  "html": `
    <h2>Appointment Confirmation</h2>
    <p>Dear {{$json.patientName}},</p>
    <p>Your appointment has been successfully booked:</p>
    <ul>
      <li><strong>Reference:</strong> {{$json.referenceNumber}}</li>
      <li><strong>Date:</strong> {{$json.appointmentDate}}</li>
      <li><strong>Time:</strong> {{$json.appointmentTime}}</li>
      <li><strong>Doctor:</strong> {{$json.doctorName}}</li>
      <li><strong>Service:</strong> {{$json.serviceType}}</li>
    </ul>
    <p>Please arrive 15 minutes before your appointment time.</p>
    <p>Best regards,<br>Your Clinic Team</p>
  `
}
```

#### 5. WhatsApp Notification (Optional)
```json
{
  "node": "WhatsApp Business",
  "type": "whatsapp",
  "settings": {
    "operation": "sendMessage",
    "phoneNumber": "={{$json.patientPhone}}",
    "messageType": "text"
  },
  "message": "🏥 Appointment Confirmed!\n\nDear {{$json.patientName}},\n\nYour appointment is booked:\n📅 {{$json.appointmentDate}} at {{$json.appointmentTime}}\n👨‍⚕️ {{$json.doctorName}}\n🔖 Ref: {{$json.referenceNumber}}\n\nPlease arrive 15 minutes early.\n\nThank you!"
}
```

#### 6. Response Node
```json
{
  "node": "Respond to Webhook",
  "type": "response",
  "settings": {
    "responseCode": 200,
    "responseData": {
      "success": true,
      "message": "Appointment booked successfully",
      "referenceNumber": "={{$json.referenceNumber}}",
      "timestamp": "={{$json.timestamp}}"
    }
  }
}
```

## 🔑 Required Credentials

### 1. Google Sheets API
```
1. Go to Google Cloud Console
2. Enable Google Sheets API
3. Create service account
4. Download JSON key file
5. Add credentials to n8n
```

### 2. Email Service (SMTP)
```
Provider: Gmail, Outlook, or custom SMTP
Settings:
- SMTP Host: smtp.gmail.com
- Port: 587
- Username: your-email@gmail.com
- Password: app-specific password
- TLS: Enabled
```

### 3. WhatsApp Business API (Optional)
```
Provider: Twilio, WhatsApp Business API
Settings:
- Account SID
- Auth Token
- WhatsApp Number
```

## 📱 PWA Configuration

### 1. Cloud Settings Page
Navigate to: `/admin/cloud-settings`

**n8n Configuration:**
- Webhook URL: `https://your-n8n-instance.com/webhook/appointment`
- API Key: (optional for authentication)
- Enable n8n: ✅

**Google Sheets Configuration:**
- Spreadsheet ID: `1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms`
- Sheet Name: `Appointments`
- Enable Google Sheets: ✅

**Sync Settings:**
- Auto Sync: ✅
- Retry Attempts: 3
- Retry Delay: 5000ms

### 2. Required Fields Validation

The system validates these fields before sending to n8n:

**Required Fields:**
- ✅ Patient Name
- ✅ Patient Email
- ✅ Patient Phone
- ✅ Appointment Date
- ✅ Appointment Time
- ✅ Doctor Name
- ✅ Service Type

**Optional Fields:**
- ❌ Patient CNIC
- ❌ Notes
- ❌ Source (auto-detected as 'web')

## 🔄 Data Flow

```
1. Patient fills appointment form in PWA
2. PWA validates required fields
3. PWA sends data to n8n webhook
4. n8n validates data again
5. n8n adds to Google Sheets
6. n8n sends email confirmation
7. n8n sends WhatsApp message (optional)
8. n8n responds with success/error
9. PWA shows confirmation to patient
```

## 🛠️ Testing the Integration

### 1. Test n8n Connection
```javascript
// Test payload
{
  "test": true,
  "timestamp": "2024-01-15T10:30:00Z",
  "message": "Test connection from clinic system"
}
```

### 2. Test Appointment Booking
```javascript
// Sample appointment data
{
  "patientName": "Ahmed Ali Khan",
  "patientEmail": "ahmed@example.com",
  "patientPhone": "+92-300-1234567",
  "patientCNIC": "12345-6789012-3",
  "appointmentDate": "2024-01-20",
  "appointmentTime": "14:30",
  "doctorName": "Dr. Sarah Ahmed",
  "serviceType": "General Consultation",
  "notes": "Follow-up visit",
  "source": "web"
}
```

## 🚨 Error Handling

### Common Issues:

1. **Webhook URL not accessible**
   - Check n8n instance is running
   - Verify webhook URL is correct
   - Check firewall settings

2. **Google Sheets permission denied**
   - Verify service account has access
   - Check spreadsheet ID is correct
   - Ensure sheet name matches

3. **Email delivery failed**
   - Check SMTP credentials
   - Verify email address format
   - Check spam folder

4. **Data validation errors**
   - Ensure all required fields are provided
   - Check email and phone format
   - Verify date is not in the past

## 📊 Monitoring & Analytics

### Sync Statistics
- Success Rate: Monitor successful vs failed syncs
- Total Syncs: Track total number of operations
- Pending Items: Items waiting in offline queue
- Failed Syncs: Operations that need attention

### Offline Queue
- Automatic retry mechanism
- Configurable retry attempts
- Manual queue processing
- Error logging and tracking

## 🔐 Security Considerations

1. **API Authentication**
   - Use API keys for webhook authentication
   - Implement rate limiting
   - Validate all incoming data

2. **Data Privacy**
   - Encrypt sensitive patient data
   - Use HTTPS for all communications
   - Implement access controls

3. **Backup & Recovery**
   - Regular Google Sheets backups
   - Local data storage as fallback
   - Disaster recovery procedures

## 📞 Support & Troubleshooting

### Debug Mode
Enable debug logging in n8n to track:
- Incoming webhook requests
- Data validation results
- Google Sheets operations
- Email/SMS delivery status

### Log Analysis
Monitor these logs:
- PWA sync logs
- n8n execution logs
- Google Sheets API logs
- Email delivery logs

### Common Solutions
1. **Connection timeout**: Increase timeout settings
2. **Rate limiting**: Implement request queuing
3. **Data corruption**: Add data validation layers
4. **Service downtime**: Enable offline mode

---

## 🎉 Success Metrics

Once properly configured, you should see:
- ✅ 95%+ sync success rate
- ✅ Real-time appointment confirmations
- ✅ Automated Google Sheets updates
- ✅ Email/SMS notifications working
- ✅ Offline queue processing smoothly

This integration provides a robust, automated appointment booking system that scales with your clinic's needs while maintaining data integrity and patient communication.