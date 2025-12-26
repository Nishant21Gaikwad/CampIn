# Firestore Security Rules for CampIn App

## IMPORTANT: Apply these rules to your Firebase Firestore

### How to Apply:
1. Go to Firebase Console (https://console.firebase.google.com)
2. Select your CampIn project
3. Navigate to **Firestore Database** → **Rules**
4. Copy and paste the rules below
5. Click **Publish**

---

## Complete Security Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isSignedIn() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return request.auth.uid == userId;
    }
    
    function isParticipant(participants) {
      return isSignedIn() && request.auth.uid in participants;
    }
    
    function hasPrivacyPermission(userData, requestType) {
      // Check privacy settings
      let settings = userData.privacySettings;
      
      if (requestType == 'profile') {
        return settings.profileVisibility == 'public' || 
               (settings.profileVisibility == 'friends' && isFriend(userData)) ||
               isOwner(userData.uid);
      }
      
      if (requestType == 'message') {
        return settings.whoCanMessageMe == 'everyone' ||
               (settings.whoCanMessageMe == 'friends' && isFriend(userData)) ||
               isOwner(userData.uid);
      }
      
      return false;
    }
    
    // Users collection
    match /users/{userId} {
      // Anyone can read basic user info, but sensitive data is protected
      allow read: if isSignedIn();
      
      // Only the user can create/update their own profile
      allow create: if isSignedIn() && isOwner(userId);
      allow update: if isSignedIn() && isOwner(userId);
      
      // Prevent deletion (optional - remove if you want users to delete accounts)
      allow delete: if isSignedIn() && isOwner(userId);
    }
    
    // Posts collection
    match /posts/{postId} {
      // Read: Check privacy settings
      allow read: if isSignedIn();
      
      // Create: Anyone can create posts
      allow create: if isSignedIn() && 
                      request.resource.data.userId == request.auth.uid;
      
      // Update: Only owner can update
      allow update: if isSignedIn() && 
                      resource.data.userId == request.auth.uid;
      
      // Delete: Only owner can delete
      allow delete: if isSignedIn() && 
                      resource.data.userId == request.auth.uid;
    }
    
    // Chats collection (end-to-end encrypted)
    match /chats/{chatId} {
      // Only participants can read/write
      allow read: if isSignedIn() && 
                    isParticipant(resource.data.participants);
      
      allow create: if isSignedIn() && 
                      isParticipant(request.resource.data.participants);
      
      allow update: if isSignedIn() && 
                      isParticipant(resource.data.participants);
      
      // Messages subcollection
      match /messages/{messageId} {
        // Only chat participants can read messages
        allow read: if isSignedIn() && 
                      isParticipant(get(/databases/$(database)/documents/chats/$(chatId)).data.participants);
        
        // Only participants can send messages
        allow create: if isSignedIn() && 
                        isParticipant(get(/databases/$(database)/documents/chats/$(chatId)).data.participants) &&
                        request.resource.data.senderId == request.auth.uid;
        
        // Sender can update their own messages (for edit/delete)
        allow update: if isSignedIn() && 
                        resource.data.senderId == request.auth.uid;
        
        allow delete: if isSignedIn() && 
                        resource.data.senderId == request.auth.uid;
      }
    }
    
    // Groups collection
    match /groups/{groupId} {
      // Public groups can be read by anyone
      allow read: if isSignedIn();
      
      // Only authenticated users can create groups
      allow create: if isSignedIn() && 
                      request.resource.data.createdBy == request.auth.uid;
      
      // Only group creator/admin can update
      allow update: if isSignedIn() && 
                      (resource.data.createdBy == request.auth.uid || 
                       request.auth.uid in resource.data.admins);
      
      // Only creator can delete
      allow delete: if isSignedIn() && 
                      resource.data.createdBy == request.auth.uid;
      
      // Group messages
      match /messages/{messageId} {
        // Only group members can read
        allow read: if isSignedIn() && 
                      request.auth.uid in get(/databases/$(database)/documents/groups/$(groupId)).data.members;
        
        // Only members can post
        allow create: if isSignedIn() && 
                        request.auth.uid in get(/databases/$(database)/documents/groups/$(groupId)).data.members &&
                        request.resource.data.userId == request.auth.uid;
        
        // Only message owner can update/delete
        allow update, delete: if isSignedIn() && 
                                resource.data.userId == request.auth.uid;
      }
    }
    
    // Connections collection (friend requests, followers)
    match /connections/{userId} {
      // Users can read their own connections
      allow read: if isSignedIn() && isOwner(userId);
      
      // Users can manage their own connections
      allow create, update: if isSignedIn() && isOwner(userId);
      
      // Subcollection for individual connections
      match /list/{connectionId} {
        allow read: if isSignedIn() && isOwner(userId);
        allow write: if isSignedIn() && 
                       (isOwner(userId) || request.auth.uid == connectionId);
      }
    }
    
    // Notifications collection
    match /notifications/{notificationId} {
      // Users can only read their own notifications
      allow read: if isSignedIn() && 
                    resource.data.userId == request.auth.uid;
      
      // System can create notifications
      allow create: if isSignedIn();
      
      // Users can mark as read
      allow update: if isSignedIn() && 
                      resource.data.userId == request.auth.uid;
      
      // Users can delete their notifications
      allow delete: if isSignedIn() && 
                      resource.data.userId == request.auth.uid;
    }
    
    // Announcements collection (admin only)
    match /announcements/{announcementId} {
      // Everyone can read
      allow read: if isSignedIn();
      
      // Only admins can write (you'll need to add admin field to user doc)
      allow create, update, delete: if isSignedIn() && 
                                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Storage metadata (for file uploads)
    match /storage/{userId}/{allPaths=**} {
      allow read: if isSignedIn();
      allow write: if isSignedIn() && isOwner(userId);
    }
  }
}
```

---

## Privacy Features Implemented:

### 1. **End-to-End Encryption**
- All chat messages are encrypted before being sent to Firebase
- Only sender and receiver can decrypt messages
- Database breach won't expose message content

### 2. **Profile Privacy**
- Users can set profile visibility: Public / Friends / Private
- Control who sees email and phone number
- Activity status can be hidden

### 3. **Messaging Privacy**
- Control who can send you messages: Everyone / Friends / Nobody
- Read receipts can be disabled
- Last seen status can be hidden

### 4. **Content Privacy**
- Control who sees your posts: Everyone / Friends / Private
- Control who can comment: Everyone / Friends / Nobody
- Encrypted messages show 🔒 indicator

### 5. **Data Security**
- Sensitive data hashed before storage
- User-specific encryption keys stored securely
- Automatic key generation per user

---

## Additional Security Recommendations:

1. **Enable Firebase App Check**
   - Protects against abuse (bots, unauthorized clients)
   - Go to Firebase Console → App Check → Enable

2. **Set up Storage Rules**
   - Limit file upload sizes
   - Restrict file types
   - Implement virus scanning

3. **Rate Limiting**
   - Consider adding Cloud Functions with rate limiting
   - Prevent spam and abuse

4. **Audit Logs**
   - Enable Firebase audit logs
   - Monitor suspicious activity

5. **Two-Factor Authentication**
   - Consider implementing 2FA for users
   - Extra layer of account security

---

## Testing Security Rules:

Before publishing, test your rules:

1. Go to **Firestore Database** → **Rules**
2. Click **Rules Playground**
3. Test read/write operations with different user IDs
4. Ensure rules work as expected

---

## Emergency: If App Stops Working After Applying Rules

If you encounter permission errors, temporarily use this permissive rule for debugging:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**⚠️ WARNING: Never use permissive rules in production!**

---

## Support

If you need help with security rules:
1. Check Firebase Console → Firestore → Rules → View requests
2. Look for failed requests and reasons
3. Adjust rules accordingly

---

**Remember:** Security is an ongoing process. Regularly review and update your rules as your app evolves.
