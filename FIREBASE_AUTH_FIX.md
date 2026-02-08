# 🚨 URGENT: Fix Firebase Auth Error

## Current Error
```
Google Login Failed: Firebase: Error (auth/unauthorized-domain)
```

## ⚡ IMMEDIATE FIX (2 Minutes)

### Step 1: Open Firebase Console
1. Go to: https://console.firebase.google.com/
2. Click on **SurgiFlow** project (or surgiflow-8a716)

### Step 2: Navigate to Authentication Settings
1. Click **Authentication** in the left sidebar
2. Click the **Settings** tab at the top
3. Scroll down to **Authorized domains** section

### Step 3: Add Your Domains
Click **Add domain** button and add these domains **ONE BY ONE**:

```
localhost
```

Then click **Add domain** again and add:

```
127.0.0.1
```

### Step 4: Save and Wait
- Click **Save** or the domain will auto-save
- Wait **30 seconds to 2 minutes** for changes to propagate
- **Refresh your browser** (Cmd+R or Ctrl+R)
- Try Google login again

---

## 🎯 Alternative: Use Demo Login (Works Now)

While waiting for Firebase authorization, use these credentials:

```
Email: admin@surgiflow.com
Password: admin123
```

This bypasses Firebase and logs you in immediately with admin privileges.

---

## 📸 Visual Guide

### Where to Find Authorized Domains:

```
Firebase Console
└── Your Project (SurgiFlow)
    └── Authentication (left sidebar)
        └── Settings (top tab)
            └── Authorized domains (scroll down)
                └── [Add domain] button
```

### What You Should See:

After adding domains, your list should include:
- ✅ localhost
- ✅ 127.0.0.1
- ✅ surgiflow-8a716.firebaseapp.com (default)
- ✅ surgiflow-8a716.web.app (default)

---

## 🔍 Troubleshooting

### If Error Persists After Adding Domains:

1. **Clear Browser Cache**
   - Chrome: Cmd+Shift+Delete (Mac) or Ctrl+Shift+Delete (Windows)
   - Select "Cached images and files"
   - Click "Clear data"

2. **Hard Refresh**
   - Mac: Cmd+Shift+R
   - Windows: Ctrl+Shift+R

3. **Try Incognito/Private Mode**
   - This bypasses cache completely

4. **Restart Dev Server**
   ```bash
   # Stop the server (Ctrl+C)
   # Then restart
   npm run dev
   ```

5. **Check Firebase Console Again**
   - Verify domains are actually saved
   - Look for any error messages

---

## 🎓 Why This Happens

Firebase requires you to explicitly authorize which domains can use authentication. This is a security feature to prevent unauthorized websites from using your Firebase project.

By default, Firebase only authorizes:
- Your Firebase hosting domains
- localhost (sometimes)

You need to manually add:
- `localhost` for local development
- Your production domain when you deploy

---

## ✅ Verification Checklist

- [ ] Opened Firebase Console
- [ ] Selected SurgiFlow project
- [ ] Navigated to Authentication → Settings
- [ ] Found "Authorized domains" section
- [ ] Added `localhost`
- [ ] Added `127.0.0.1`
- [ ] Saved changes
- [ ] Waited 1-2 minutes
- [ ] Refreshed browser
- [ ] Tried Google login again

---

## 🆘 Still Not Working?

If you've followed all steps and it still doesn't work:

1. **Use Demo Login** (guaranteed to work):
   ```
   Email: admin@surgiflow.com
   Password: admin123
   ```

2. **Check Firebase Project**:
   - Make sure you're in the correct project (surgiflow-8a716)
   - Verify Google Sign-In is enabled in Authentication → Sign-in method

3. **Check Console Logs**:
   - Open browser DevTools (F12)
   - Look for any additional error messages
   - Share them if you need more help

---

## 📞 Quick Reference

**Firebase Console**: https://console.firebase.google.com/
**Your Project ID**: surgiflow-8a716
**Demo Email**: admin@surgiflow.com
**Demo Password**: admin123

---

**This is a one-time setup. Once you add the domains, you won't see this error again!** 🎉
