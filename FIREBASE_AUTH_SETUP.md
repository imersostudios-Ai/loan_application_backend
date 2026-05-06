# Firebase Authentication Setup Required

## Current Issue

You're seeing this error:
```
auth/configuration-not-found
There is no configuration corresponding to the provided identifier.
```

This means **Firebase Authentication is not enabled** in your Firebase project.

## How to Enable Firebase Authentication

### Step 1: Go to Firebase Console
1. Open [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **loan-tracking-a46ac**

### Step 2: Enable Authentication
1. In the left sidebar, click **"Build"** → **"Authentication"**
2. Click **"Get Started"** button
3. Go to **"Sign-in method"** tab
4. Enable **"Email/Password"** provider:
   - Click on "Email/Password"
   - Toggle **"Enable"** to ON
   - Click **"Save"**

### Step 3: (Optional) Enable Other Providers
You can also enable:
- Google Sign-In
- Phone Authentication
- Anonymous Authentication

### Step 4: Restart Your Server
After enabling authentication:
```bash
# Stop the server (Ctrl+C in terminal)
# Then restart
npm run dev
```

## Testing After Setup

Once Firebase Authentication is enabled, test the signup endpoint:

```bash
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123",
    "displayName": "Admin User"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "uid": "...",
    "email": "admin@example.com",
    "displayName": "Admin User"
  }
}
```

## Quick Checklist

- [ ] Open Firebase Console
- [ ] Navigate to Authentication
- [ ] Click "Get Started"
- [ ] Enable Email/Password sign-in method
- [ ] Save changes
- [ ] Restart your server
- [ ] Test signup API

## Direct Link

Go directly to your Firebase Authentication settings:
```
https://console.firebase.google.com/project/loan-tracking-a46ac/authentication/users
```

## Why This Happens

Firebase Authentication is a separate service that needs to be explicitly enabled. The service account credentials you have only provide access to Firestore (database), but Authentication requires its own configuration in the Firebase Console.

## Need Help?

If you encounter any issues:
1. Make sure you're logged into the correct Google account
2. Verify you have owner/editor permissions on the Firebase project
3. Check that the project ID matches: `loan-tracking-a46ac`
