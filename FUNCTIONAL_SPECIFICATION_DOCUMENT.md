# Functional Specification Document (FSD)
## CampIn - Campus Social Networking Application

---

**Document Version:** 1.0  
**Date:** December 26, 2025  
**Project Name:** CampIn  
**Application Version:** 1.0.0  
**Platform:** Android & iOS  
**Prepared By:** Development Team  
**Status:** Final

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Application Overview](#2-application-overview)
3. [User Roles and Personas](#3-user-roles-and-personas)
4. [Functional Modules](#4-functional-modules)
5. [Screen Specifications](#5-screen-specifications)
6. [Use Cases](#6-use-cases)
7. [Business Rules](#7-business-rules)
8. [Data Dictionary](#8-data-dictionary)
9. [Error Handling](#9-error-handling)
10. [Integration Points](#10-integration-points)

---

## 1. Introduction

### 1.1 Purpose
This Functional Specification Document (FSD) provides a detailed description of the functional behavior of the CampIn mobile application. It defines how each feature works, user interactions, screen layouts, and expected system behavior.

### 1.2 Scope
This document covers all functional aspects of CampIn v1.0.0 including:
- User authentication and authorization
- Profile management
- Social feed interactions
- Real-time messaging with encryption
- Network discovery and connections
- Clubs and groups
- Announcements
- Privacy and security settings

### 1.3 Intended Audience
- UI/UX Designers
- Frontend Developers
- QA Engineers
- Product Managers
- Stakeholders

### 1.4 Document Conventions
- **[Click]** - User taps on an element
- **[Input]** - User enters text
- **[Swipe]** - User swipes gesture
- **[Navigate]** - Screen transition occurs
- **[Display]** - System shows information

---

## 2. Application Overview

### 2.1 Application Identity

| Attribute | Value |
|-----------|-------|
| Application Name | CampIn |
| Package ID (Android) | com.campin.app |
| Bundle ID (iOS) | com.campin.app |
| Primary Color | Teal (#0D9488) |
| Secondary Color | Dark Teal (#0F766E) |
| Accent Color | Light Teal (#5EEAD4) |

### 2.2 Navigation Structure

```
┌─────────────────────────────────────────────────────────┐
│                    CampIn App                           │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Authentication Flow (Unauthenticated Users)            │
│  ├── Splash Screen (index.js)                           │
│  ├── Login Screen (login.js)                            │
│  └── Registration Screen (register.js)                  │
│                                                         │
│  Main App Flow (Authenticated Users)                    │
│  ├── Bottom Tab Navigator                               │
│  │   ├── Home Tab (home.js)                             │
│  │   ├── Create Tab (create.js)                         │
│  │   ├── Messages Tab (messages.js)                     │
│  │   ├── Network Tab (network.js)                       │
│  │   └── Profile Tab (profile.js)                       │
│  │                                                      │
│  └── Stack Screens                                      │
│      ├── Chat Screen (chat.js)                          │
│      ├── View Profile (view-profile.js)                 │
│      ├── Edit Profile (edit-profile.js)                 │
│      ├── Privacy Settings (privacy-settings.js)         │
│      ├── Clubs Screen (clubs.js)                        │
│      ├── Groups Screen (groups.js)                      │
│      ├── Announcements (announcements.js)               │
│      └── Feed Detail (feed.js)                          │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 2.3 Application States

| State | Description | Screens Available |
|-------|-------------|-------------------|
| Unauthenticated | User not logged in | Login, Register |
| Authenticated | User logged in | All main screens |
| Loading | Data being fetched | Loading indicators shown |
| Error | Operation failed | Error messages displayed |
| Offline | No internet | Cached data only |

---

## 3. User Roles and Personas

### 3.1 User Roles

#### 3.1.1 Standard User
- **Role ID:** USER
- **Description:** Regular campus community member
- **Permissions:**
  - Create and manage own profile
  - Create, edit, delete own posts
  - Like and comment on posts
  - Send and receive messages
  - Join clubs and groups
  - View announcements
  - Connect with other users

#### 3.1.2 Administrator
- **Role ID:** ADMIN
- **Description:** Campus administration/moderator
- **Permissions:**
  - All standard user permissions
  - Create and manage announcements
  - Manage clubs and groups
  - Access moderation tools
  - View analytics (future)

### 3.2 User Personas

#### Persona 1: New Student (Priya)
- **Age:** 18
- **Tech Literacy:** High
- **Goals:** 
  - Find and connect with classmates
  - Join relevant clubs
  - Stay updated on campus events
- **Pain Points:**
  - Doesn't know anyone on campus
  - Misses important announcements
- **Usage Pattern:** Daily, primarily messaging and feed

#### Persona 2: Senior Student (Rahul)
- **Age:** 22
- **Tech Literacy:** High
- **Goals:**
  - Network for career opportunities
  - Share knowledge with juniors
  - Manage club activities
- **Pain Points:**
  - Organizing group communications
  - Reaching target audience for events
- **Usage Pattern:** Daily, posting and group management

#### Persona 3: Faculty Member (Dr. Sharma)
- **Age:** 45
- **Tech Literacy:** Moderate
- **Goals:**
  - Communicate with students
  - Share academic updates
  - Build professional network
- **Pain Points:**
  - Limited time
  - Need simple interface
- **Usage Pattern:** Weekly, announcements and messaging

---

## 4. Functional Modules

### 4.1 Authentication Module

#### 4.1.1 Module Overview
Handles user registration, login, session management, and logout.

#### 4.1.2 Functions

| Function ID | Function Name | Description |
|-------------|---------------|-------------|
| AUTH-001 | Register | Create new user account |
| AUTH-002 | Login | Authenticate existing user |
| AUTH-003 | Logout | End user session |
| AUTH-004 | Session Check | Verify active session |
| AUTH-005 | Password Reset | Reset forgotten password |

#### 4.1.3 Registration Function (AUTH-001)

**Trigger:** User taps "Create Account" on login screen

**Input Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| Full Name | Text | Yes | Min 2 characters |
| Email | Email | Yes | Valid email format |
| Department | Text | Yes | Non-empty |
| Password | Password | Yes | Min 6 characters |
| Confirm Password | Password | Yes | Must match password |

**Process Flow:**
```
1. User fills all fields
2. [Click] "Create Account" button
3. System validates all inputs
4. If validation fails:
   - Display error message under invalid field
   - Highlight field with red border
5. If validation passes:
   - Show loading indicator
   - Call Firebase createUserWithEmailAndPassword()
   - Create user document in Firestore
   - Generate encryption key for user
   - Sign out user (force fresh login)
   - Show success message
   - Navigate to Login screen
6. If Firebase error:
   - Parse error code
   - Display user-friendly message
```

**Output:**
- Success: User account created, redirect to login
- Error: Error message displayed

**Error Messages:**

| Error Code | User Message |
|------------|--------------|
| auth/email-already-in-use | This email is already registered |
| auth/invalid-email | Please enter a valid email address |
| auth/weak-password | Password should be at least 6 characters |
| auth/network-request-failed | Network error. Please check connection |

#### 4.1.4 Login Function (AUTH-002)

**Trigger:** User taps "Sign In" on login screen

**Input Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| Email | Email | Yes | Valid email format |
| Password | Password | Yes | Min 6 characters |

**Process Flow:**
```
1. User enters email and password
2. [Click] "Sign In" button
3. System validates inputs
4. If validation fails:
   - Display error message
5. If validation passes:
   - Show loading indicator
   - Call Firebase signInWithEmailAndPassword()
   - Store session in AsyncStorage
6. On success:
   - Navigate to Home screen
7. On error:
   - Display appropriate error message
```

**Error Messages:**

| Error Code | User Message |
|------------|--------------|
| auth/user-not-found | No account found with this email |
| auth/wrong-password | Incorrect password. Please try again |
| auth/invalid-credential | Invalid email or password |
| auth/too-many-requests | Too many failed attempts. Try later |

---

### 4.2 Profile Module

#### 4.2.1 Module Overview
Manages user profile viewing and editing capabilities.

#### 4.2.2 Functions

| Function ID | Function Name | Description |
|-------------|---------------|-------------|
| PROF-001 | View Own Profile | Display current user's profile |
| PROF-002 | View Other Profile | Display another user's profile |
| PROF-003 | Edit Profile | Update profile information |
| PROF-004 | Upload Photo | Upload profile picture |
| PROF-005 | Add Skills | Add skill tags |
| PROF-006 | Remove Skills | Remove skill tags |

#### 4.2.3 View Profile Function (PROF-001/002)

**Screen Layout:**

```
┌─────────────────────────────────────────┐
│ ←  Profile                    [⚙️]     │  Header
├─────────────────────────────────────────┤
│                                         │
│         ┌─────────────┐                 │
│         │   Photo     │                 │  Profile Photo
│         │   (120px)   │                 │  (circular)
│         └─────────────┘                 │
│                                         │
│         John Doe                        │  Name
│         Computer Science • 3rd Year     │  Headline
│         📍 Campus Building A            │  Location
│                                         │
│  ┌────────┬────────┬────────┐          │
│  │  24    │   156  │   12   │          │  Stats
│  │ Posts  │ Conn.  │ Clubs  │          │
│  └────────┴────────┴────────┘          │
│                                         │
│  [Message]        [Connect]             │  Action Buttons
│                                         │  (shown on other profiles)
├─────────────────────────────────────────┤
│  About                                  │
│  "Passionate about technology..."       │  Bio Section
│                                         │
├─────────────────────────────────────────┤
│  Skills                                 │
│  ┌─────┐ ┌──────┐ ┌─────────┐         │
│  │React│ │Python│ │Firebase │         │  Skills Tags
│  └─────┘ └──────┘ └─────────┘         │
│                                         │
├─────────────────────────────────────────┤
│  Contact                                │
│  📧 john@university.edu                 │  Contact Info
│  📞 +1 234 567 890                      │
│  🌐 portfolio.com                       │
│                                         │
└─────────────────────────────────────────┘
```

**Data Displayed:**

| Field | Source | Format |
|-------|--------|--------|
| Profile Photo | Firestore/Storage | Image URL or Initials |
| Full Name | users.fullName | Text |
| Headline | users.headline | Text |
| Department | users.department | Text |
| Year | users.year | Text |
| Location | users.location | Text with 📍 icon |
| Bio | users.bio | Multi-line text |
| Skills | users.skills | Tag chips |
| Email | users.email | Text with 📧 icon |
| Phone | users.phone | Text with 📞 icon |
| Website | users.website | Clickable link |
| Post Count | Query posts collection | Number |
| Connection Count | users.connections.length | Number |

**Actions Available:**

| Action | Visibility | Behavior |
|--------|------------|----------|
| Edit Profile | Own profile only | Navigate to edit-profile.js |
| Settings | Own profile only | Navigate to settings |
| Message | Other profiles | Navigate to chat.js |
| Connect | Other profiles (not connected) | Send connection request |
| Disconnect | Other profiles (connected) | Remove connection |

#### 4.2.4 Edit Profile Function (PROF-003)

**Editable Fields:**

| Field | Input Type | Max Length | Validation |
|-------|------------|------------|------------|
| Profile Photo | Image Picker | 5MB | Image file only |
| Full Name | TextInput | 100 | Required, min 2 chars |
| Headline | TextInput | 150 | Optional |
| Bio | TextArea | 500 | Optional |
| Department | TextInput | 100 | Optional |
| Year | TextInput | 20 | Optional |
| Location | TextInput | 100 | Optional |
| Phone | TextInput | 20 | Optional |
| Website | TextInput | 200 | Valid URL format |
| Skills | Tag Input | 20 per skill | Max 10 skills |

**Process Flow:**
```
1. Load current profile data
2. Display in editable form
3. User modifies fields
4. hasChanges flag set to true
5. [Click] "Save Changes"
6. Validate required fields
7. If photo changed:
   - Upload to Firebase Storage
   - Get download URL
8. Update Firestore document
9. Show success message
10. Navigate back to profile
```

**Unsaved Changes Handling:**
```
If hasChanges && user tries to leave:
  Show Alert: "You have unsaved changes"
  Options: [Discard] [Keep Editing]
  [Discard]: Navigate away, lose changes
  [Keep Editing]: Stay on screen
```

---

### 4.3 Social Feed Module

#### 4.3.1 Module Overview
Manages the main content feed including posts, likes, comments, and sharing.

#### 4.3.2 Functions

| Function ID | Function Name | Description |
|-------------|---------------|-------------|
| FEED-001 | Load Feed | Fetch and display posts |
| FEED-002 | Create Post | Create new post |
| FEED-003 | Like Post | Toggle like on post |
| FEED-004 | Comment on Post | Add comment to post |
| FEED-005 | Share Post | Share post externally |
| FEED-006 | Refresh Feed | Pull-to-refresh |
| FEED-007 | View Story | View story/highlight |

#### 4.3.3 Feed Screen Layout

```
┌─────────────────────────────────────────┐
│  CampIn                      [🔔] [📤] │  Header
├─────────────────────────────────────────┤
│                                         │
│  Stories Bar (horizontal scroll)        │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐   │
│  │ +  │ │ 📸 │ │ 📸 │ │ 📸 │ │ 📸 │   │
│  │You │ │    │ │    │ │    │ │    │   │
│  └────┘ └────┘ └────┘ └────┘ └────┘   │
│                                         │
├─────────────────────────────────────────┤
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ ┌───┐ John Doe      • 2h       │   │  Post Card
│  │ │ 📷│ CS • 3rd Year    [...]   │   │
│  │ └───┘                           │   │
│  │                                 │   │
│  │ Just finished my project! 🎉    │   │  Post Content
│  │ Really excited about...         │   │
│  │                                 │   │
│  │ ┌─────────────────────────────┐│   │
│  │ │       [Image]               ││   │  Post Image
│  │ └─────────────────────────────┘│   │
│  │                                 │   │
│  │ ❤️ 24 likes   💬 5 comments    │   │  Engagement
│  │                                 │   │
│  │ [❤️ Like] [💬 Comment] [📤 Share]│   │  Action Bar
│  └─────────────────────────────────┘   │
│                                         │
│  [Next Post...]                         │
│                                         │
└─────────────────────────────────────────┘
```

#### 4.3.4 Create Post Function (FEED-002)

**Screen:** Create Tab (create.js)

**Input Fields:**

| Field | Type | Required | Max Length |
|-------|------|----------|------------|
| Content | TextArea | Yes | 5000 chars |
| Images | Image Picker | No | Max 4, 5MB each |
| Topic | Selector | No | Enum values |
| Mood | Selector | No | Emoji + label |

**Topic Options:**
- Academic
- Sports  
- Events
- General
- Help
- Clubs

**Mood Options:**
- 🎉 Excited
- 😊 Happy
- 🤔 Thoughtful
- 🏆 Proud
- 🙏 Grateful
- 💪 Motivated

**Process Flow:**
```
1. User navigates to Create tab
2. Focus on text input
3. User types post content
4. Optional: Tap image icon to add photos
   - Opens image picker
   - Select up to 4 images
   - Display thumbnails with X to remove
5. Optional: Select topic and mood
6. [Click] "Post" button
7. Validate content is not empty
8. Show posting indicator
9. Upload images to Storage (if any)
10. Create post document in Firestore
11. Show success message
12. Clear form
13. Navigate to Home tab
```

**Post Document Created:**
```javascript
{
  id: auto-generated,
  userId: currentUser.uid,
  userName: currentUser.displayName,
  userAvatar: currentUser.photoURL,
  content: "Post content text",
  images: ["url1", "url2"],
  topic: "academic",
  mood: { emoji: "🎉", label: "Excited" },
  likes: [],
  likesCount: 0,
  comments: [],
  commentsCount: 0,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
}
```

#### 4.3.5 Like Post Function (FEED-003)

**Trigger:** User taps heart icon on post

**Process Flow (Optimistic UI):**
```
1. User taps like button
2. Immediately update UI:
   - Toggle heart fill state
   - Update like count (+1 or -1)
3. Check if user already liked:
   - If liked: Remove user from likes array
   - If not liked: Add user to likes array
4. Update Firestore in background
5. If Firestore fails:
   - Revert UI changes
   - Log error (silent failure)
```

**Visual States:**

| State | Icon | Color | Count |
|-------|------|-------|-------|
| Not Liked | heart-outline | Gray | n |
| Liked | heart | Red (#EF4444) | n+1 |
| Processing | heart | Gray (disabled) | n |

#### 4.3.6 Comment Function (FEED-004)

**Trigger:** User taps comment icon on post

**Modal Layout:**
```
┌─────────────────────────────────────────┐
│  Comments                          [X]  │
├─────────────────────────────────────────┤
│                                         │
│  ┌───┐ Alex Chen         • 2h ago      │
│  │ 📷│ Great post! 👏                   │
│  └───┘                                  │
│                                         │
│  ┌───┐ Jordan Lee        • 1h ago      │
│  │ 📷│ Congratulations!                 │
│  └───┘                                  │
│                                         │
│  [More comments...]                     │
│                                         │
├─────────────────────────────────────────┤
│  ┌─────────────────────────┐  [Send]   │
│  │ Add a comment...        │           │
│  └─────────────────────────┘           │
└─────────────────────────────────────────┘
```

**Process Flow:**
```
1. User taps comment icon
2. Display comment modal
3. Load existing comments from post
4. Display comments in chronological order
5. User types in comment input
6. [Click] Send button
7. Validate comment not empty
8. Create comment object:
   {
     id: generated,
     userId: currentUser.uid,
     userName: displayName,
     userAvatar: photoURL,
     text: comment text,
     createdAt: timestamp
   }
9. Update post document:
   - Add to comments array
   - Increment commentsCount
10. Show new comment in list
11. Clear input
```

---

### 4.4 Messaging Module

#### 4.4.1 Module Overview
Real-time one-on-one messaging with end-to-end encryption.

#### 4.4.2 Functions

| Function ID | Function Name | Description |
|-------------|---------------|-------------|
| MSG-001 | Load Chats | Fetch list of conversations |
| MSG-002 | Open Chat | Open specific conversation |
| MSG-003 | Send Message | Send encrypted message |
| MSG-004 | Receive Message | Receive and decrypt message |
| MSG-005 | Encrypt Message | Encrypt before sending |
| MSG-006 | Decrypt Message | Decrypt on receive |

#### 4.4.3 Chat List Screen Layout

```
┌─────────────────────────────────────────┐
│  Messages                    [Search]   │
├─────────────────────────────────────────┤
│                                         │
│  ┌───────────────────────────────────┐ │
│  │ ┌───┐ Sarah Mitchell    • 2m ago  │ │
│  │ │ 📷│ 🔒 Encrypted message        │ │  Chat Preview
│  │ └───┘ ● unread                    │ │
│  └───────────────────────────────────┘ │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │ ┌───┐ Alex Chen         • 1h ago  │ │
│  │ │ 📷│ 🔒 Encrypted message        │ │
│  │ └───┘                             │ │
│  └───────────────────────────────────┘ │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │ ┌───┐ Jordan Lee        • 3h ago  │ │
│  │ │ 📷│ 🔒 Encrypted message        │ │
│  │ └───┘                             │ │
│  └───────────────────────────────────┘ │
│                                         │
│  [Empty state if no chats]              │
│                                         │
└─────────────────────────────────────────┘
```

#### 4.4.4 Chat Screen Layout

```
┌─────────────────────────────────────────┐
│ ← Sarah Mitchell   🟢 Online   [📞][📹]│  Header
├─────────────────────────────────────────┤
│                                         │
│              Today                      │  Date Separator
│                                         │
│  ┌────────────────────┐                │
│  │ Hey! How are you?  │                │  Received Bubble
│  │ 🔒          10:30am │                │  (white, left)
│  └────────────────────┘                │
│                                         │
│                 ┌────────────────────┐ │
│                 │ I'm great, thanks! │ │  Sent Bubble
│                 │ 🔒          10:32am │ │  (teal, right)
│                 └────────────────────┘ │
│                                         │
│  ┌────────────────────┐                │
│  │ Want to meet up    │                │
│  │ for the project?   │                │
│  │ 🔒          10:35am │                │
│  └────────────────────┘                │
│                                         │
├─────────────────────────────────────────┤
│ [+] [Type a message...      😊] [Send] │  Input Area
└─────────────────────────────────────────┘
```

#### 4.4.5 Send Message Function (MSG-003)

**Trigger:** User taps send button or presses enter

**Process Flow:**
```
1. User types message in input
2. User taps send button
3. Validate message is not empty
4. Clear input immediately (optimistic)
5. Set sending = true (disable button)
6. Generate encryption:
   - Get shared key for sender + receiver
   - Encrypt message text using XOR cipher
   - Encode as Base64 string
7. Create message document:
   {
     text: encryptedText,
     senderId: currentUser.uid,
     senderName: displayName,
     createdAt: Timestamp.now(),
     read: false,
     encrypted: true
   }
8. Add to chats/{chatId}/messages collection
9. Update chat metadata:
   {
     lastMessage: "🔒 Encrypted message",
     lastMessageTime: serverTimestamp(),
     lastSenderId: currentUser.uid
   }
10. Set sending = false
11. Scroll to bottom (if not typing)
```

#### 4.4.6 Message Encryption (MSG-005/006)

**Encryption Process:**
```
Input: plaintext message, senderId, receiverId

1. Generate shared key:
   - Sort user IDs: [senderId, receiverId].sort()
   - Concatenate: "userId1_userId2"
   - Hash using SHA-256
   - Take first 32 characters

2. Encrypt message:
   - Convert message to byte array (UTF-8)
   - Convert key to byte array (hex)
   - XOR each message byte with key byte (cycling)
   - Convert result to Base64 string

Output: Base64 encoded encrypted string
```

**Decryption Process:**
```
Input: encrypted Base64 string, senderId, receiverId

1. Generate same shared key (deterministic)
2. Decode Base64 to byte array
3. XOR each byte with key byte (cycling)
4. Convert bytes to UTF-8 string

Output: Original plaintext message
```

**Visual Indicators:**

| Element | Purpose |
|---------|---------|
| 🔒 Shield icon | Indicates encrypted message |
| "🔒 Encrypted message" | Preview text in chat list |
| Green shield | Encryption badge on sent messages |

---

### 4.5 Network Module

#### 4.5.1 Module Overview
User discovery, search, and connection management.

#### 4.5.2 Functions

| Function ID | Function Name | Description |
|-------------|---------------|-------------|
| NET-001 | Browse Users | View list of campus users |
| NET-002 | Search Users | Search by name/department |
| NET-003 | View Profile | Open user's profile |
| NET-004 | Send Connection | Request to connect |
| NET-005 | Accept Connection | Accept request |
| NET-006 | Remove Connection | Disconnect from user |

#### 4.5.3 Network Screen Layout

```
┌─────────────────────────────────────────┐
│  Discover                    [Filter]   │
├─────────────────────────────────────────┤
│                                         │
│  [🔍 Search people...]                  │  Search Bar
│                                         │
├─────────────────────────────────────────┤
│  Suggested Connections                  │
│                                         │
│  ┌─────────────────┐ ┌─────────────────┐│
│  │      ┌───┐      │ │      ┌───┐      ││
│  │      │ 📷│      │ │      │ 📷│      ││  User Cards
│  │      └───┘      │ │      └───┘      ││  (Grid Layout)
│  │   John Doe      │ │   Jane Smith    ││
│  │   CS • 3rd Year │ │   EE • 2nd Year ││
│  │                 │ │                 ││
│  │    [Connect]    │ │   [Connected]   ││
│  └─────────────────┘ └─────────────────┘│
│                                         │
│  ┌─────────────────┐ ┌─────────────────┐│
│  │      ┌───┐      │ │      ┌───┐      ││
│  │      │ 📷│      │ │      │ 📷│      ││
│  │      └───┘      │ │      └───┘      ││
│  │   Alex Chen     │ │   Sarah Lee     ││
│  │   ME • 4th Year │ │   Bio • 1st Year││
│  │                 │ │                 ││
│  │    [Connect]    │ │    [Connect]    ││
│  └─────────────────┘ └─────────────────┘│
│                                         │
└─────────────────────────────────────────┘
```

#### 4.5.4 View Profile Function (NET-003)

**Trigger:** User taps on user card

**Process Flow:**
```
1. User taps on user card in grid
2. Navigate to view-profile.js
3. Pass userId as route parameter
4. Load profile data from Firestore
5. Check connection status
6. Display profile with action buttons
```

**Action Buttons by Status:**

| Connection Status | Button 1 | Button 2 |
|-------------------|----------|----------|
| Not Connected | [Connect] | [Message] |
| Connected | [Connected ✓] | [Message] |
| Pending (sent) | [Pending...] | [Message] |
| Pending (received) | [Accept] | [Decline] |

---

### 4.6 Privacy Module

#### 4.6.1 Module Overview
User privacy and security settings management.

#### 4.6.2 Functions

| Function ID | Function Name | Description |
|-------------|---------------|-------------|
| PRIV-001 | View Settings | Display privacy options |
| PRIV-002 | Toggle Encryption | Enable/disable E2E encryption |
| PRIV-003 | Save Settings | Persist settings to Firestore |

#### 4.6.3 Privacy Screen Layout

```
┌─────────────────────────────────────────┐
│ ← Privacy Settings                      │
├─────────────────────────────────────────┤
│                                         │
│  Control who sees your information      │
│  and how your data is used              │
│                                         │
├─────────────────────────────────────────┤
│                                         │
│  DATA & SECURITY                        │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 🛡️ Encryption & Security        │   │
│  │    Protect your private         │   │
│  │    conversations                │   │
│  │                                 │   │
│  │    End-to-end encryption  [🔘] │   │  Toggle Switch
│  │                                 │   │
│  │  ┌─────────────────────────┐   │   │
│  │  │ 🔒 When enabled, only   │   │   │  Info Box
│  │  │    you and the recipient│   │   │
│  │  │    can read messages    │   │   │
│  │  └─────────────────────────┘   │   │
│  └─────────────────────────────────┘   │
│                                         │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │          Save Changes           │   │  Save Button
│  └─────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

#### 4.6.4 Privacy Settings Data

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| endToEndEncryption | boolean | true | Enable message encryption |

---

## 5. Screen Specifications

### 5.1 Screen Inventory

| Screen ID | Screen Name | File | Access |
|-----------|-------------|------|--------|
| SCR-001 | Splash | index.js | All |
| SCR-002 | Login | login.js | Unauthenticated |
| SCR-003 | Register | register.js | Unauthenticated |
| SCR-004 | Home Feed | home.js | Authenticated |
| SCR-005 | Create Post | create.js | Authenticated |
| SCR-006 | Messages List | messages.js | Authenticated |
| SCR-007 | Chat | chat.js | Authenticated |
| SCR-008 | Network | network.js | Authenticated |
| SCR-009 | Profile (Own) | profile.js | Authenticated |
| SCR-010 | View Profile | view-profile.js | Authenticated |
| SCR-011 | Edit Profile | edit-profile.js | Authenticated |
| SCR-012 | Privacy Settings | privacy-settings.js | Authenticated |
| SCR-013 | Clubs | clubs.js | Authenticated |
| SCR-014 | Groups | groups.js | Authenticated |
| SCR-015 | Announcements | announcements.js | Authenticated |

### 5.2 Navigation Flow

#### 5.2.1 Authentication Flow
```
App Launch
    │
    ▼
[Check Auth State]
    │
    ├── Not Authenticated ──► Login Screen
    │                              │
    │                         [Create Account]
    │                              │
    │                              ▼
    │                        Register Screen
    │                              │
    │                         [Register Success]
    │                              │
    │                              ▼
    │                        Login Screen
    │                              │
    │                         [Login Success]
    │                              │
    └── Authenticated ────────────►│
                                   │
                                   ▼
                             Home Screen
```

#### 5.2.2 Main App Flow
```
                    ┌─────────────────────┐
                    │    Tab Navigator    │
                    └─────────────────────┘
                              │
      ┌───────────┬───────────┼───────────┬───────────┐
      │           │           │           │           │
      ▼           ▼           ▼           ▼           ▼
   [Home]     [Create]    [Messages]  [Network]  [Profile]
      │           │           │           │           │
      ▼           │           ▼           ▼           ▼
  Story Modal     │        Chat ◄───► View Profile
      │           │                       ▲
  Comment Modal   │                       │
      │           │                       │
  Share Sheet     │               Edit Profile
                  │                       │
                  │               Privacy Settings
                  │                       │
                  │                    Logout
                  │
                  ▼
           [Post Created]
                  │
                  ▼
            Home Screen
```

### 5.3 Screen Transitions

| From | To | Trigger | Animation |
|------|-----|---------|-----------|
| Splash | Login | Not authenticated | Fade |
| Splash | Home | Authenticated | Fade |
| Login | Register | Tap "Create Account" | Push Right |
| Login | Home | Login success | Replace |
| Register | Login | Register success | Pop |
| Home | Story Modal | Tap story | Modal Slide Up |
| Home | Comments Modal | Tap comment icon | Modal Slide Up |
| Messages | Chat | Tap conversation | Push Right |
| Network | View Profile | Tap user card | Push Right |
| Profile | Edit Profile | Tap edit button | Push Right |
| Profile | Privacy Settings | Tap privacy link | Push Right |
| Any Tab | Logout | Confirm logout | Replace to Login |

---

## 6. Use Cases

### 6.1 Use Case: New User Registration

**Use Case ID:** UC-001  
**Actor:** New User  
**Precondition:** User has the app installed  
**Trigger:** User taps "Create Account"

**Main Flow:**
1. User opens the app
2. User taps "Create Account" on login screen
3. System displays registration form
4. User enters full name
5. User enters email address
6. User enters department
7. User enters password
8. User confirms password
9. User taps "Create Account" button
10. System validates all inputs
11. System creates Firebase Auth account
12. System creates Firestore user document
13. System generates encryption key
14. System shows success message
15. System navigates to login screen
16. User logs in with new credentials

**Alternative Flows:**
- **A1:** Email already exists
  - 10a. System shows "Email already registered" error
  - 10b. User modifies email or taps login link
  
- **A2:** Validation error
  - 10a. System shows specific validation error
  - 10b. User corrects the field
  - 10c. Return to step 9

**Postcondition:** User account created and ready to use

---

### 6.2 Use Case: Send Encrypted Message

**Use Case ID:** UC-002  
**Actor:** Authenticated User  
**Precondition:** User is logged in, has chat open  
**Trigger:** User taps send button

**Main Flow:**
1. User opens Messages tab
2. User taps on existing conversation (or initiates new from profile)
3. System loads and decrypts message history
4. User types message in input field
5. User taps send button
6. System clears input immediately
7. System generates shared encryption key
8. System encrypts message text
9. System stores encrypted message in Firestore
10. System updates chat metadata
11. Recipient's app receives real-time update
12. Recipient's app decrypts message
13. Message displays with 🔒 icon

**Alternative Flows:**
- **A1:** No internet connection
  - 7a. System shows error message
  - 7b. Message reverts to input field
  
- **A2:** Encryption fails
  - 8a. System sends unencrypted (fallback)
  - 8b. Message shows without 🔒 icon

**Postcondition:** Message delivered and encrypted

---

### 6.3 Use Case: Create Post with Image

**Use Case ID:** UC-003  
**Actor:** Authenticated User  
**Precondition:** User is logged in  
**Trigger:** User navigates to Create tab

**Main Flow:**
1. User taps Create tab in bottom navigation
2. System displays post creation screen
3. User types post content
4. User taps camera/gallery icon
5. System requests media permissions (if needed)
6. System opens image picker
7. User selects image(s) (max 4)
8. System displays image thumbnails
9. User optionally selects topic and mood
10. User taps "Post" button
11. System validates content is not empty
12. System uploads images to Firebase Storage
13. System creates post document with image URLs
14. System shows success message
15. System navigates to Home tab
16. New post appears at top of feed

**Alternative Flows:**
- **A1:** User removes image before posting
  - 8a. User taps X on image thumbnail
  - 8b. Image removed from selection
  
- **A2:** Image upload fails
  - 12a. System shows upload error
  - 12b. User can retry or remove image

**Postcondition:** Post created with attached images

---

### 6.4 Use Case: View and Connect with User

**Use Case ID:** UC-004  
**Actor:** Authenticated User  
**Precondition:** User is logged in  
**Trigger:** User browses Network tab

**Main Flow:**
1. User taps Network tab
2. System displays list of campus users
3. User scrolls through user cards
4. User taps on a user card
5. System navigates to profile view
6. System loads user's profile data
7. System displays profile with "Connect" button
8. User reviews profile information
9. User taps "Connect" button
10. System sends connection request
11. Button changes to "Pending..."
12. Target user receives notification

**Alternative Flows:**
- **A1:** Users are already connected
  - 7a. Button shows "Connected ✓"
  - 9a. User taps to disconnect
  - 9b. Confirmation dialog appears
  
- **A2:** User wants to message instead
  - 8a. User taps "Message" button
  - 8b. System navigates to chat screen

**Postcondition:** Connection request sent

---

### 6.5 Use Case: Like and Comment on Post

**Use Case ID:** UC-005  
**Actor:** Authenticated User  
**Precondition:** User is viewing feed  
**Trigger:** User interacts with post

**Main Flow (Like):**
1. User scrolls through feed
2. User sees a post they want to like
3. User taps heart icon
4. System immediately fills heart with red
5. System increments like count (+1)
6. System updates Firestore in background
7. Heart remains filled

**Main Flow (Comment):**
1. User sees a post they want to comment on
2. User taps comment icon
3. System opens comment modal
4. System displays existing comments
5. User types comment in input
6. User taps send button
7. System adds comment to post
8. System increments comment count
9. New comment appears in list
10. User closes modal

**Alternative Flows:**
- **A1:** Unlike post
  - 3a. User taps filled heart
  - 4a. Heart unfills
  - 5a. Count decrements (-1)

**Postcondition:** Post engagement recorded

---

## 7. Business Rules

### 7.1 Authentication Rules

| Rule ID | Rule | Validation |
|---------|------|------------|
| BR-001 | Email must be unique | Firebase Auth check |
| BR-002 | Password minimum 6 characters | Client-side check |
| BR-003 | Name minimum 2 characters | Client-side check |
| BR-004 | Session expires after 30 days | Firebase Auth setting |
| BR-005 | 5 failed logins triggers rate limit | Firebase Auth setting |

### 7.2 Content Rules

| Rule ID | Rule | Validation |
|---------|------|------------|
| BR-010 | Posts cannot be empty | Content.trim().length > 0 |
| BR-011 | Maximum 4 images per post | Array length check |
| BR-012 | Image max size 5MB | File size check |
| BR-013 | Comments cannot be empty | Text.trim().length > 0 |
| BR-014 | Users can only edit own posts | userId === auth.uid |
| BR-015 | Users can only delete own posts | userId === auth.uid |

### 7.3 Messaging Rules

| Rule ID | Rule | Validation |
|---------|------|------------|
| BR-020 | Messages encrypted by default | Privacy setting |
| BR-021 | Only participants read messages | Firestore rules |
| BR-022 | Chat requires 2 participants | participants.length === 2 |
| BR-023 | Last message preview encrypted | Show "🔒 Encrypted" |

### 7.4 Connection Rules

| Rule ID | Rule | Validation |
|---------|------|------------|
| BR-030 | Users cannot connect with self | userId !== auth.uid |
| BR-031 | Duplicate connections prevented | Array includes check |
| BR-032 | Both users updated on connect | Batch write |

### 7.5 Profile Rules

| Rule ID | Rule | Validation |
|---------|------|------------|
| BR-040 | Users can only edit own profile | isOwner check |
| BR-041 | All profiles are public | No visibility setting |
| BR-042 | Maximum 10 skills per user | Array length check |
| BR-043 | Profile photo max 5MB | File size check |

---

## 8. Data Dictionary

### 8.1 User Object

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| uid | string | Yes | Firebase Auth UID | "abc123xyz" |
| email | string | Yes | User email | "john@univ.edu" |
| name | string | Yes | Display name | "John" |
| fullName | string | Yes | Full name | "John Doe" |
| department | string | Yes | Academic department | "Computer Science" |
| headline | string | No | Profile headline | "Developer & Designer" |
| bio | string | No | Biography | "I love coding..." |
| profilePhoto | string | No | Photo URL | "https://..." |
| year | string | No | Academic year | "3rd Year" |
| location | string | No | Campus location | "Building A" |
| phone | string | No | Phone number | "+1234567890" |
| website | string | No | Personal website | "https://john.dev" |
| skills | array | No | Skill tags | ["React", "Python"] |
| interests | array | No | Interest tags | ["AI", "Music"] |
| connections | array | No | Connected user IDs | ["uid1", "uid2"] |
| role | string | No | User role | "user" or "admin" |
| privacySettings | object | No | Privacy preferences | {endToEndEncryption: true} |
| createdAt | timestamp | Yes | Account creation | Timestamp |
| updatedAt | timestamp | Yes | Last update | Timestamp |

### 8.2 Post Object

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| id | string | Yes | Post ID | "post123" |
| userId | string | Yes | Author UID | "user123" |
| userName | string | Yes | Author name | "John Doe" |
| userAvatar | string | No | Author photo | "https://..." |
| userTitle | string | No | Author title | "CS • 3rd Year" |
| content | string | Yes | Post text | "Hello world!" |
| images | array | No | Image URLs | ["url1", "url2"] |
| topic | string | No | Category | "academic" |
| mood | object | No | Mood indicator | {emoji: "🎉", label: "Excited"} |
| likes | array | Yes | User IDs who liked | ["uid1", "uid2"] |
| likesCount | number | Yes | Total likes | 24 |
| comments | array | Yes | Comment objects | [{...}, {...}] |
| commentsCount | number | Yes | Total comments | 5 |
| isVerified | boolean | No | Verified author | true |
| createdAt | timestamp | Yes | Post creation | Timestamp |
| updatedAt | timestamp | Yes | Last update | Timestamp |

### 8.3 Message Object

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| id | string | Yes | Message ID | "msg123" |
| text | string | Yes | Message content (encrypted) | "Base64string==" |
| senderId | string | Yes | Sender UID | "user123" |
| senderName | string | Yes | Sender name | "John Doe" |
| createdAt | timestamp | Yes | Send time | Timestamp |
| read | boolean | Yes | Read status | false |
| encrypted | boolean | Yes | Encryption flag | true |

### 8.4 Chat Object

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| id | string | Yes | Chat ID (sorted UIDs) | "uid1_uid2" |
| participants | array | Yes | User IDs (2) | ["uid1", "uid2"] |
| lastMessage | string | Yes | Preview text | "🔒 Encrypted" |
| lastMessageTime | timestamp | Yes | Last activity | Timestamp |
| lastSenderId | string | Yes | Last sender | "uid1" |
| createdAt | timestamp | Yes | Chat creation | Timestamp |

### 8.5 Comment Object

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| id | string | Yes | Comment ID | "cmt123" |
| userId | string | Yes | Commenter UID | "user123" |
| userName | string | Yes | Commenter name | "John Doe" |
| userAvatar | string | No | Commenter photo | "https://..." |
| text | string | Yes | Comment text | "Great post!" |
| createdAt | timestamp | Yes | Comment time | Timestamp |

---

## 9. Error Handling

### 9.1 Error Categories

| Category | Description | User Action |
|----------|-------------|-------------|
| Validation | Input validation failed | Correct input |
| Authentication | Login/register failed | Retry with correct credentials |
| Authorization | Permission denied | Contact admin |
| Network | No internet connection | Check connection |
| Server | Firebase error | Retry later |
| Unknown | Unexpected error | Report issue |

### 9.2 Error Messages

#### 9.2.1 Authentication Errors

| Error Code | Message | Action |
|------------|---------|--------|
| auth/email-already-in-use | This email is already registered | Use different email or login |
| auth/invalid-email | Please enter a valid email address | Correct email format |
| auth/user-not-found | No account found with this email | Register or check email |
| auth/wrong-password | Incorrect password. Please try again | Enter correct password |
| auth/weak-password | Password should be at least 6 characters | Use stronger password |
| auth/too-many-requests | Too many failed attempts. Try later | Wait and retry |
| auth/network-request-failed | Network error. Check connection | Check internet |

#### 9.2.2 Firestore Errors

| Error Code | Message | Action |
|------------|---------|--------|
| permission-denied | You don't have access | Login or contact admin |
| not-found | Content not found | Refresh or go back |
| unavailable | Service temporarily unavailable | Retry later |
| cancelled | Operation cancelled | Retry action |

#### 9.2.3 Storage Errors

| Error Code | Message | Action |
|------------|---------|--------|
| storage/unauthorized | Upload not authorized | Login again |
| storage/quota-exceeded | Storage quota exceeded | Contact admin |
| storage/invalid-format | Invalid file format | Use supported format |
| storage/retry-limit-exceeded | Upload failed. Try again | Retry upload |

### 9.3 Error Display Patterns

#### 9.3.1 Inline Errors (Forms)
```
┌─────────────────────────────────┐
│ ┌─────────────────────────────┐ │
│ │ Email                       │ │ ← Red border
│ │ invalid@email               │ │
│ └─────────────────────────────┘ │
│ ⚠️ Please enter a valid email   │ ← Error message
└─────────────────────────────────┘
```

#### 9.3.2 Alert Dialogs (Critical)
```
┌─────────────────────────────────┐
│           Error                 │
├─────────────────────────────────┤
│                                 │
│   Login failed. Please check   │
│   your credentials and try     │
│   again.                       │
│                                 │
│            [OK]                 │
└─────────────────────────────────┘
```

#### 9.3.3 Toast Messages (Non-blocking)
```
┌─────────────────────────────────┐
│ ✓ Post created successfully    │ ← Success toast
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ ⚠️ Failed to load. Pull to     │ ← Error toast
│   refresh.                      │
└─────────────────────────────────┘
```

---

## 10. Integration Points

### 10.1 Firebase Authentication

**Service:** Firebase Auth SDK v12.7.0  
**Functions Used:**
- `createUserWithEmailAndPassword()` - Registration
- `signInWithEmailAndPassword()` - Login
- `signOut()` - Logout
- `onAuthStateChanged()` - Session monitoring
- `getAuth()` - Get current user

**Configuration:**
```javascript
// config/firebase.js
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});
```

### 10.2 Cloud Firestore

**Service:** Firestore SDK v12.7.0  
**Functions Used:**
- `collection()`, `doc()` - References
- `getDoc()`, `getDocs()` - Read data
- `addDoc()`, `setDoc()` - Create data
- `updateDoc()` - Update data
- `deleteDoc()` - Delete data
- `onSnapshot()` - Real-time listeners
- `query()`, `where()`, `orderBy()`, `limit()` - Queries

**Collections:**
- `/users/{userId}` - User profiles
- `/posts/{postId}` - Feed posts
- `/chats/{chatId}` - Chat metadata
- `/chats/{chatId}/messages/{messageId}` - Messages
- `/groups/{groupId}` - Groups
- `/clubs/{clubId}` - Clubs
- `/announcements/{announcementId}` - Announcements

### 10.3 Firebase Storage

**Service:** Storage SDK v12.7.0  
**Functions Used:**
- `ref()` - Storage reference
- `uploadBytes()` - Upload file
- `getDownloadURL()` - Get file URL
- `deleteObject()` - Delete file

**Storage Structure:**
```
/users/{userId}/
  ├── profile.jpg
  └── posts/
      ├── image1.jpg
      └── image2.jpg
```

### 10.4 Expo Services

**Image Picker:**
```javascript
import * as ImagePicker from 'expo-image-picker';

const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsEditing: true,
  aspect: [4, 3],
  quality: 0.8,
});
```

**Secure Store:**
```javascript
import * as SecureStore from 'expo-secure-store';

await SecureStore.setItemAsync('key', 'value');
const value = await SecureStore.getItemAsync('key');
```

**Crypto:**
```javascript
import * as Crypto from 'expo-crypto';

const hash = await Crypto.digestStringAsync(
  Crypto.CryptoDigestAlgorithm.SHA256,
  data
);

const randomBytes = await Crypto.getRandomBytesAsync(32);
```

### 10.5 Native Share

**Share API:**
```javascript
import { Share } from 'react-native';

await Share.share({
  message: 'Check out this post!',
  url: 'https://campin.app/post/123',
});
```

---

## Appendix A: Screen Mockups Reference

Refer to the UI designs in the Figma/Sketch files for detailed visual specifications.

## Appendix B: API Endpoints Reference

CampIn uses Firebase SDK directly without REST API endpoints. All data operations are performed through the Firebase JavaScript SDK.

## Appendix C: Change Log

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 1.0 | Dec 26, 2025 | Dev Team | Initial FSD document |

---

**Document Approval**

This Functional Specification Document has been reviewed and approved by:

- Product Manager: _________________
- UI/UX Lead: _________________
- Development Lead: _________________
- QA Lead: _________________
- Date: December 26, 2025

---

**End of Document**
