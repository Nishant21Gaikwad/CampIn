# Software Requirements Specification (SRS)
## CampIn - Campus Social Networking Application

---

**Document Version:** 1.0  
**Date:** December 26, 2025  
**Project Name:** CampIn  
**Project Version:** 1.0.0  
**Prepared By:** Development Team  
**Status:** Final

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Overall Description](#2-overall-description)
3. [System Features and Requirements](#3-system-features-and-requirements)
4. [External Interface Requirements](#4-external-interface-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [System Architecture](#6-system-architecture)
7. [Security Requirements](#7-security-requirements)
8. [Appendices](#8-appendices)

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) document provides a comprehensive description of the CampIn mobile application. It defines the functional and non-functional requirements, constraints, and specifications for developers, testers, and stakeholders.

### 1.2 Document Conventions
- **Shall/Must** - Mandatory requirement
- **Should** - Recommended requirement
- **May** - Optional requirement
- **FR** - Functional Requirement
- **NFR** - Non-Functional Requirement

### 1.3 Intended Audience
- Development Team
- QA/Testing Team
- Project Managers
- UI/UX Designers
- System Administrators
- End Users (Students, Faculty, Staff)

### 1.4 Project Scope

#### 1.4.1 Product Perspective
CampIn is a standalone mobile social networking application designed specifically for campus communities. It serves as a centralized platform for students, faculty, and staff to connect, communicate, and stay informed about campus activities.

#### 1.4.2 Product Functions
- User authentication and profile management
- Real-time messaging with end-to-end encryption
- Social feed with posts, likes, and comments
- Campus clubs and groups management
- Network discovery and connections
- Announcements and notifications
- Privacy and security controls

#### 1.4.3 User Classes and Characteristics
1. **Students** - Primary users, high tech literacy
2. **Faculty** - Moderate tech literacy, content creators
3. **Administrators** - System managers, full access
4. **Staff** - Various departments, moderate tech literacy

### 1.5 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|------|------------|
| API | Application Programming Interface |
| APK | Android Package Kit |
| E2E | End-to-End |
| FCM | Firebase Cloud Messaging |
| GDPR | General Data Protection Regulation |
| JSON | JavaScript Object Notation |
| JWT | JSON Web Token |
| REST | Representational State Transfer |
| SDK | Software Development Kit |
| SRS | Software Requirements Specification |
| UI/UX | User Interface/User Experience |

---

## 2. Overall Description

### 2.1 Product Perspective

CampIn operates as a mobile-first application built on the following technology stack:

**Frontend:**
- React Native 0.81.5
- Expo SDK 54.0.30
- Expo Router 6.0.21
- NativeWind (Tailwind CSS) 2.0.11

**Backend:**
- Firebase Authentication
- Cloud Firestore (NoSQL Database)
- Firebase Storage (File Storage)
- Firebase Cloud Messaging (Notifications)

**Security:**
- expo-crypto 15.0.8 (Encryption)
- expo-secure-store 15.0.8 (Secure Storage)
- Firebase Security Rules
- Firebase App Check

### 2.2 Product Features

#### 2.2.1 Core Features
1. **User Management**
   - Email/password authentication
   - Profile creation and editing
   - Photo upload and management
   - Account settings

2. **Social Networking**
   - Create and view posts
   - Like and comment functionality
   - Share posts
   - Follow/unfollow users
   - Connection requests

3. **Messaging System**
   - One-on-one encrypted chat
   - Real-time message delivery
   - Message status indicators
   - Media sharing capability

4. **Campus Features**
   - Clubs directory
   - Group discussions
   - Campus announcements
   - Event notifications

5. **Discovery**
   - User search and discovery
   - Network suggestions
   - Profile viewing

### 2.3 User Needs

| User Need | Description | Priority |
|-----------|-------------|----------|
| Communication | Instant messaging with peers | High |
| Information | Campus news and announcements | High |
| Networking | Connect with students/faculty | Medium |
| Privacy | Control over personal data | High |
| Security | Safe and encrypted communication | High |

### 2.4 Constraints

#### 2.4.1 Technical Constraints
- Requires Android 5.0+ or iOS 12.0+
- Minimum 2GB RAM recommended
- Internet connectivity required
- Firebase free tier limitations (quota-based)

#### 2.4.2 Business Constraints
- Must comply with educational institution policies
- GDPR and data privacy compliance required
- Budget constraints for cloud services

#### 2.4.3 Regulatory Constraints
- Data protection regulations (GDPR, CCPA)
- Educational data privacy laws (FERPA)
- Content moderation requirements

### 2.5 Assumptions and Dependencies

#### 2.5.1 Assumptions
- Users have access to smartphones
- Users have institutional email addresses
- Stable internet connectivity available on campus
- Firebase services remain operational

#### 2.5.2 Dependencies
- Firebase services (Authentication, Firestore, Storage)
- Expo development platform
- Google Play Store / Apple App Store
- Third-party libraries and SDKs

---

## 3. System Features and Requirements

### 3.1 User Authentication (FR-AUTH)

#### 3.1.1 Registration (FR-AUTH-001)
**Priority:** High  
**Description:** New users must be able to create an account

**Functional Requirements:**
- FR-AUTH-001-1: System shall accept email, name, department, and password
- FR-AUTH-001-2: System shall validate email format using regex
- FR-AUTH-001-3: System shall enforce minimum password length of 6 characters
- FR-AUTH-001-4: System shall confirm password entry
- FR-AUTH-001-5: System shall create Firebase Authentication account
- FR-AUTH-001-6: System shall create user profile in Firestore
- FR-AUTH-001-7: System shall generate encryption keys for the user

**Inputs:**
- Full name (string, 2-100 characters)
- Email address (string, valid email format)
- Department (string, required)
- Password (string, minimum 6 characters)
- Confirm password (string, must match password)

**Outputs:**
- Success: User account created, redirect to home screen
- Error: Validation error message displayed

**Business Rules:**
- Email must be unique
- Password cannot contain only whitespace
- Name must be at least 2 characters

#### 3.1.2 Login (FR-AUTH-002)
**Priority:** High  
**Description:** Registered users must be able to sign in

**Functional Requirements:**
- FR-AUTH-002-1: System shall accept email and password
- FR-AUTH-002-2: System shall validate credentials against Firebase
- FR-AUTH-002-3: System shall maintain user session
- FR-AUTH-002-4: System shall provide error messages for invalid credentials
- FR-AUTH-002-5: System shall redirect authenticated users to home screen

#### 3.1.3 Session Management (FR-AUTH-003)
**Priority:** High

**Functional Requirements:**
- FR-AUTH-003-1: System shall persist user session using AsyncStorage
- FR-AUTH-003-2: System shall automatically log in returning users
- FR-AUTH-003-3: System shall provide logout functionality
- FR-AUTH-003-4: System shall clear session data on logout

### 3.2 Profile Management (FR-PROFILE)

#### 3.2.1 View Profile (FR-PROFILE-001)
**Priority:** High

**Functional Requirements:**
- FR-PROFILE-001-1: Users shall view their own profile
- FR-PROFILE-001-2: Users shall view other users' profiles
- FR-PROFILE-001-3: System shall display profile photo, name, department, bio
- FR-PROFILE-001-4: System shall show connection status
- FR-PROFILE-001-5: System shall display user statistics (posts, connections)

#### 3.2.2 Edit Profile (FR-PROFILE-002)
**Priority:** High

**Functional Requirements:**
- FR-PROFILE-002-1: Users shall edit their profile information
- FR-PROFILE-002-2: System shall allow photo upload
- FR-PROFILE-002-3: System shall validate input fields
- FR-PROFILE-002-4: System shall save changes to Firestore
- FR-PROFILE-002-5: System shall provide success/error feedback

**Editable Fields:**
- Profile photo
- Full name
- Headline/title
- Bio (description)
- Department
- Year/grade
- Location
- Phone number
- Website URL
- Skills (array)
- Interests (array)

### 3.3 Social Feed (FR-FEED)

#### 3.3.1 Create Post (FR-FEED-001)
**Priority:** High

**Functional Requirements:**
- FR-FEED-001-1: Users shall create text posts
- FR-FEED-001-2: Users shall attach images to posts (optional)
- FR-FEED-001-3: Users shall select post category/topic
- FR-FEED-001-4: System shall timestamp posts
- FR-FEED-001-5: System shall store posts in Firestore
- FR-FEED-001-6: System shall display post in feed immediately

**Post Attributes:**
- Content (text, max 5000 characters)
- Images (array, max 4 images)
- Topic/category (enum: academic, sports, events, general)
- Timestamp (auto-generated)
- User ID (author)
- Likes count
- Comments count

#### 3.3.2 View Feed (FR-FEED-002)
**Priority:** High

**Functional Requirements:**
- FR-FEED-002-1: System shall display posts in reverse chronological order
- FR-FEED-002-2: System shall load posts with pagination (20 per page)
- FR-FEED-002-3: Users shall refresh feed with pull-to-refresh
- FR-FEED-002-4: System shall show post author information
- FR-FEED-002-5: System shall display like and comment counts

#### 3.3.3 Like Post (FR-FEED-003)
**Priority:** Medium

**Functional Requirements:**
- FR-FEED-003-1: Users shall like/unlike posts
- FR-FEED-003-2: System shall update like count immediately (optimistic UI)
- FR-FEED-003-3: System shall persist likes to Firestore
- FR-FEED-003-4: System shall prevent duplicate likes
- FR-FEED-003-5: System shall show liked state visually

#### 3.3.4 Comment on Post (FR-FEED-004)
**Priority:** Medium

**Functional Requirements:**
- FR-FEED-004-1: Users shall add comments to posts
- FR-FEED-004-2: System shall display comment modal
- FR-FEED-004-3: System shall store comments in post document
- FR-FEED-004-4: System shall update comment count
- FR-FEED-004-5: System shall display all comments with user info

#### 3.3.5 Share Post (FR-FEED-005)
**Priority:** Low

**Functional Requirements:**
- FR-FEED-005-1: Users shall share posts via native share dialog
- FR-FEED-005-2: System shall generate shareable link/text

### 3.4 Messaging System (FR-MESSAGE)

#### 3.4.1 Chat List (FR-MESSAGE-001)
**Priority:** High

**Functional Requirements:**
- FR-MESSAGE-001-1: System shall display list of active chats
- FR-MESSAGE-001-2: System shall show last message preview
- FR-MESSAGE-001-3: System shall show unread message indicators
- FR-MESSAGE-001-4: System shall sort chats by last message time
- FR-MESSAGE-001-5: System shall update list in real-time

#### 3.4.2 Send Message (FR-MESSAGE-002)
**Priority:** High

**Functional Requirements:**
- FR-MESSAGE-002-1: Users shall send text messages
- FR-MESSAGE-002-2: System shall encrypt messages before sending
- FR-MESSAGE-002-3: System shall store encrypted messages in Firestore
- FR-MESSAGE-002-4: System shall show message sending status
- FR-MESSAGE-002-5: System shall timestamp messages
- FR-MESSAGE-002-6: System shall support multiline messages

**Message Encryption:**
- FR-MESSAGE-002-7: System shall use XOR encryption (current implementation)
- FR-MESSAGE-002-8: System shall generate shared encryption keys
- FR-MESSAGE-002-9: System shall decrypt messages on recipient device
- FR-MESSAGE-002-10: System shall show encryption indicator (🔒 icon)

#### 3.4.3 Real-time Chat (FR-MESSAGE-003)
**Priority:** High

**Functional Requirements:**
- FR-MESSAGE-003-1: System shall display messages in real-time
- FR-MESSAGE-003-2: System shall use Firestore onSnapshot for updates
- FR-MESSAGE-003-3: System shall scroll to latest message automatically
- FR-MESSAGE-003-4: System shall prevent scroll during typing
- FR-MESSAGE-003-5: System shall group messages by date
- FR-MESSAGE-003-6: System shall show message timestamps

#### 3.4.4 Chat Interface (FR-MESSAGE-004)
**Priority:** High

**Functional Requirements:**
- FR-MESSAGE-004-1: System shall use FlatList for message rendering
- FR-MESSAGE-004-2: System shall implement keyboard avoiding behavior
- FR-MESSAGE-004-3: System shall show user avatars
- FR-MESSAGE-004-4: System shall differentiate sent/received messages visually
- FR-MESSAGE-004-5: System shall allow profile viewing from chat header

### 3.5 Network/Discovery (FR-NETWORK)

#### 3.5.1 User Discovery (FR-NETWORK-001)
**Priority:** Medium

**Functional Requirements:**
- FR-NETWORK-001-1: Users shall browse list of other users
- FR-NETWORK-001-2: System shall display user cards with basic info
- FR-NETWORK-001-3: Users shall view any user's profile (public profiles)
- FR-NETWORK-001-4: System shall show connection status
- FR-NETWORK-001-5: System shall allow searching users

#### 3.5.2 Connection Management (FR-NETWORK-002)
**Priority:** Medium

**Functional Requirements:**
- FR-NETWORK-002-1: Users shall send connection requests
- FR-NETWORK-002-2: Users shall accept/reject requests
- FR-NETWORK-002-3: System shall update connection status
- FR-NETWORK-002-4: System shall notify users of new requests
- FR-NETWORK-002-5: Users shall remove connections

### 3.6 Clubs and Groups (FR-CLUBS)

#### 3.6.1 View Clubs (FR-CLUBS-001)
**Priority:** Medium

**Functional Requirements:**
- FR-CLUBS-001-1: System shall display list of campus clubs
- FR-CLUBS-001-2: System shall categorize clubs (Academic, Sports, Arts, etc.)
- FR-CLUBS-001-3: System shall show club details (name, description, members)
- FR-CLUBS-001-4: Users shall view club profiles

#### 3.6.2 Join Clubs (FR-CLUBS-002)
**Priority:** Medium

**Functional Requirements:**
- FR-CLUBS-002-1: Users shall join clubs
- FR-CLUBS-002-2: System shall update member count
- FR-CLUBS-002-3: Users shall leave clubs
- FR-CLUBS-002-4: System shall show joined status

### 3.7 Announcements (FR-ANNOUNCE)

#### 3.7.1 View Announcements (FR-ANNOUNCE-001)
**Priority:** Medium

**Functional Requirements:**
- FR-ANNOUNCE-001-1: Users shall view campus announcements
- FR-ANNOUNCE-001-2: System shall display announcements by date
- FR-ANNOUNCE-001-3: System shall support rich text content
- FR-ANNOUNCE-001-4: System shall show announcement author

#### 3.7.2 Create Announcements (FR-ANNOUNCE-002)
**Priority:** Low

**Functional Requirements:**
- FR-ANNOUNCE-002-1: Admin users shall create announcements
- FR-ANNOUNCE-002-2: System shall verify admin role
- FR-ANNOUNCE-002-3: System shall timestamp announcements

### 3.8 Privacy Settings (FR-PRIVACY)

#### 3.8.1 Encryption Settings (FR-PRIVACY-001)
**Priority:** High

**Functional Requirements:**
- FR-PRIVACY-001-1: Users shall toggle end-to-end encryption
- FR-PRIVACY-001-2: System shall store privacy preferences
- FR-PRIVACY-001-3: System shall apply encryption based on settings
- FR-PRIVACY-001-4: System shall show encryption status

---

## 4. External Interface Requirements

### 4.1 User Interfaces

#### 4.1.1 General UI Requirements
- UI-001: Application shall follow Material Design principles
- UI-002: Application shall use consistent color scheme (Teal primary)
- UI-003: Application shall be responsive to different screen sizes
- UI-004: Application shall support light mode
- UI-005: Application shall use native navigation components

#### 4.1.2 Screen Requirements

**Authentication Screens:**
- Login screen with email/password inputs
- Registration screen with user details form
- Password visibility toggle
- Input validation feedback

**Main Screens:**
- Home feed with infinite scroll
- Messages list with chat previews
- Create post modal
- Profile view with tabs
- Edit profile form
- Network discovery grid
- Clubs directory list
- Announcements timeline

**Navigation:**
- Bottom tab navigation (5 tabs: Home, Create, Messages, Network, Profile)
- Stack navigation for detail screens
- Modal presentation for create/edit forms

### 4.2 Hardware Interfaces

#### 4.2.1 Camera
- HW-001: Application shall access device camera for photo capture
- HW-002: Application shall request camera permissions

#### 4.2.2 Photo Library
- HW-003: Application shall access device photo library
- HW-004: Application shall request storage permissions

#### 4.2.3 Network
- HW-005: Application shall require internet connectivity
- HW-006: Application shall detect network status

### 4.3 Software Interfaces

#### 4.3.1 Firebase Authentication
- SW-001: Interface with Firebase Auth SDK v12.7.0
- SW-002: Support email/password authentication
- SW-003: Maintain authentication state

#### 4.3.2 Cloud Firestore
- SW-004: Interface with Firestore SDK v12.7.0
- SW-005: Real-time data synchronization
- SW-006: Offline data persistence
- SW-007: Collections: users, posts, chats, groups, clubs, announcements

#### 4.3.3 Firebase Storage
- SW-008: Interface with Storage SDK v12.7.0
- SW-009: Upload/download files
- SW-010: URL generation for stored files

#### 4.3.4 Expo Services
- SW-011: Expo SDK 54.0.30
- SW-012: expo-image-picker for media selection
- SW-013: expo-crypto for encryption
- SW-014: expo-secure-store for key storage

### 4.4 Communication Interfaces

#### 4.4.1 Network Protocols
- COM-001: HTTPS for all network communication
- COM-002: WebSocket for real-time updates (Firestore)
- COM-003: REST API for Firebase services

#### 4.4.2 Data Formats
- COM-004: JSON for data exchange
- COM-005: Base64 encoding for encrypted data
- COM-006: UTF-8 text encoding

---

## 5. Non-Functional Requirements

### 5.1 Performance Requirements (NFR-PERF)

#### 5.1.1 Response Time
- PERF-001: Login shall complete within 3 seconds
- PERF-002: Feed shall load within 2 seconds
- PERF-003: Messages shall appear within 1 second of sending
- PERF-004: Image upload shall show progress indicator
- PERF-005: Profile updates shall complete within 2 seconds

#### 5.1.2 Throughput
- PERF-006: System shall support 1000 concurrent users (per institution)
- PERF-007: System shall handle 100 messages per second
- PERF-008: System shall load 20 posts per page

#### 5.1.3 Resource Usage
- PERF-009: App size shall be under 50MB
- PERF-010: Memory usage shall not exceed 250MB
- PERF-011: Battery drain shall be minimal (background restrictions)

### 5.2 Security Requirements (NFR-SEC)

#### 5.2.1 Authentication
- SEC-001: Passwords shall be hashed using Firebase Auth
- SEC-002: Sessions shall expire after 30 days of inactivity
- SEC-003: Failed login attempts shall be rate-limited

#### 5.2.2 Data Protection
- SEC-004: Messages shall be encrypted end-to-end
- SEC-005: Encryption keys shall be stored in secure storage
- SEC-006: User data shall comply with GDPR
- SEC-007: API keys shall not be exposed in client code

#### 5.2.3 Authorization
- SEC-008: Users shall only access their own data
- SEC-009: Firestore rules shall enforce data access policies
- SEC-010: Admin functions shall require role verification

#### 5.2.4 Network Security
- SEC-011: All API calls shall use HTTPS
- SEC-012: Firebase App Check shall verify client authenticity
- SEC-013: Rate limiting shall prevent abuse

### 5.3 Reliability Requirements (NFR-REL)

#### 5.3.1 Availability
- REL-001: System shall have 99.5% uptime
- REL-002: Firebase services shall handle outages gracefully
- REL-003: Offline mode shall cache recent data

#### 5.3.2 Error Handling
- REL-004: All errors shall be caught and logged
- REL-005: User-friendly error messages shall be displayed
- REL-006: App shall not crash on network errors
- REL-007: Failed operations shall be retryable

#### 5.3.3 Data Integrity
- REL-008: Data writes shall be atomic
- REL-009: Message order shall be preserved
- REL-010: No data loss during network failures

### 5.4 Usability Requirements (NFR-USE)

#### 5.4.1 Learnability
- USE-001: New users shall complete onboarding within 5 minutes
- USE-002: UI shall follow platform conventions
- USE-003: Navigation shall be intuitive

#### 5.4.2 Accessibility
- USE-004: Text shall be readable (minimum 12pt)
- USE-005: Touch targets shall be at least 44x44 pixels
- USE-006: Color contrast shall meet WCAG AA standards

#### 5.4.3 User Experience
- USE-007: Loading states shall show indicators
- USE-008: Success/error feedback shall be provided
- USE-009: Forms shall validate input in real-time
- USE-010: Animations shall be smooth (60fps)

### 5.5 Maintainability Requirements (NFR-MAINT)

#### 5.5.1 Code Quality
- MAINT-001: Code shall follow React best practices
- MAINT-002: Components shall be reusable
- MAINT-003: Functions shall have single responsibility
- MAINT-004: Code shall include comments for complex logic

#### 5.5.2 Modularity
- MAINT-005: Features shall be loosely coupled
- MAINT-006: Business logic shall be separated from UI
- MAINT-007: Configuration shall be externalized

#### 5.5.3 Documentation
- MAINT-008: API documentation shall be maintained
- MAINT-009: User guides shall be provided
- MAINT-010: Technical documentation shall be updated

### 5.6 Portability Requirements (NFR-PORT)

#### 5.6.1 Platform Support
- PORT-001: Application shall run on Android 5.0+
- PORT-002: Application shall run on iOS 12.0+
- PORT-003: Application shall adapt to different screen sizes
- PORT-004: Application shall support tablets (optional)

#### 5.6.2 Browser Support (Web - Future)
- PORT-005: Web version shall support Chrome, Safari, Firefox
- PORT-006: Web version shall be responsive

### 5.7 Scalability Requirements (NFR-SCALE)

#### 5.7.1 Data Growth
- SCALE-001: System shall support 10,000 users per institution
- SCALE-002: System shall handle 1 million posts
- SCALE-003: System shall store 100,000 messages per day

#### 5.7.2 Feature Growth
- SCALE-004: Architecture shall allow adding new features
- SCALE-005: Database schema shall be extensible

---

## 6. System Architecture

### 6.1 Architecture Style
**Client-Server Architecture with Real-time Synchronization**

### 6.2 Component Diagram

```
┌─────────────────────────────────────────────────┐
│           React Native Mobile App               │
│                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │   UI     │  │ Business │  │  Crypto  │    │
│  │  Layer   │──│  Logic   │──│  Utils   │    │
│  └──────────┘  └──────────┘  └──────────┘    │
│                      │                         │
│               ┌──────▼──────┐                 │
│               │   Firebase  │                 │
│               │     SDK     │                 │
│               └──────┬──────┘                 │
└────────────────────┬─┘─────────────────────────┘
                     │
          ┌──────────▼──────────┐
          │   Firebase Cloud    │
          │                     │
          │  ┌──────────────┐  │
          │  │     Auth     │  │
          │  └──────────────┘  │
          │  ┌──────────────┐  │
          │  │  Firestore   │  │
          │  └──────────────┘  │
          │  ┌──────────────┐  │
          │  │   Storage    │  │
          │  └──────────────┘  │
          │  ┌──────────────┐  │
          │  │     FCM      │  │
          │  └──────────────┘  │
          └─────────────────────┘
```

### 6.3 Data Flow

#### 6.3.1 User Authentication Flow
1. User enters credentials
2. App validates input
3. Firebase Auth verifies credentials
4. Session token stored in AsyncStorage
5. User redirected to home screen

#### 6.3.2 Message Sending Flow
1. User types message
2. Message encrypted with shared key
3. Encrypted text sent to Firestore
4. Real-time listener notifies recipient
5. Recipient decrypts message
6. Message displayed in chat

#### 6.3.3 Post Creation Flow
1. User creates post content
2. Images uploaded to Storage (if any)
3. Post document created in Firestore
4. Feed listeners receive update
5. Post appears in all users' feeds

### 6.4 Database Schema

#### 6.4.1 Users Collection
```javascript
users/{userId}
{
  uid: string,
  email: string,
  name: string,
  fullName: string,
  department: string,
  headline: string,
  bio: string,
  profilePhoto: string (URL),
  year: string,
  location: string,
  phone: string,
  website: string,
  skills: array<string>,
  interests: array<string>,
  connections: array<userId>,
  role: string (default: 'user', 'admin'),
  privacySettings: {
    endToEndEncryption: boolean
  },
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### 6.4.2 Posts Collection
```javascript
posts/{postId}
{
  id: string,
  userId: string,
  content: string,
  images: array<string> (URLs),
  topic: string (academic|sports|events|general),
  likes: array<userId>,
  likesCount: number,
  comments: array<{
    id: string,
    userId: string,
    userName: string,
    userAvatar: string,
    text: string,
    createdAt: timestamp
  }>,
  commentsCount: number,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### 6.4.3 Chats Collection
```javascript
chats/{chatId}
{
  participants: array<userId> (2 users),
  lastMessage: string,
  lastMessageTime: timestamp,
  lastSenderId: string,
  createdAt: timestamp
}

chats/{chatId}/messages/{messageId}
{
  text: string (encrypted),
  senderId: string,
  senderName: string,
  createdAt: timestamp,
  read: boolean,
  encrypted: boolean
}
```

#### 6.4.4 Groups Collection
```javascript
groups/{groupId}
{
  name: string,
  description: string,
  category: string,
  coverImage: string (URL),
  createdBy: string (userId),
  admins: array<userId>,
  members: array<userId>,
  memberCount: number,
  createdAt: timestamp
}
```

#### 6.4.5 Clubs Collection
```javascript
clubs/{clubId}
{
  name: string,
  description: string,
  category: string (Academic|Sports|Arts|Tech|Other),
  icon: string,
  coverImage: string (URL),
  members: array<userId>,
  memberCount: number,
  createdAt: timestamp
}
```

#### 6.4.6 Announcements Collection
```javascript
announcements/{announcementId}
{
  title: string,
  content: string,
  authorId: string,
  authorName: string,
  category: string,
  priority: string (high|medium|low),
  createdAt: timestamp,
  expiresAt: timestamp
}
```

---

## 7. Security Requirements

### 7.1 Authentication Security
- Use Firebase Authentication for identity management
- Store session tokens securely
- Implement automatic session expiration
- Support password reset functionality

### 7.2 Data Encryption
- Encrypt messages using shared key algorithm
- Store encryption keys in expo-secure-store
- Generate unique keys per user
- Implement key rotation policy

### 7.3 Network Security
- Use HTTPS for all communications
- Implement Firebase App Check
- Validate SSL certificates
- Prevent man-in-the-middle attacks

### 7.4 Access Control
- Implement role-based access (user, admin)
- Enforce Firestore security rules
- Validate user permissions server-side
- Prevent unauthorized data access

### 7.5 Privacy Protection
- Comply with GDPR requirements
- Implement data deletion requests
- Allow users to export their data
- Provide privacy policy and terms

---

## 8. Appendices

### 8.1 Technology Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | React Native | 0.81.5 |
| Platform | Expo | 54.0.30 |
| Navigation | Expo Router | 6.0.21 |
| Styling | NativeWind | 2.0.11 |
| Backend | Firebase | 12.7.0 |
| Auth | Firebase Auth | 12.7.0 |
| Database | Cloud Firestore | 12.7.0 |
| Storage | Firebase Storage | 12.7.0 |
| Encryption | expo-crypto | 15.0.8 |
| Secure Storage | expo-secure-store | 15.0.8 |
| UI Icons | @expo/vector-icons | 15.0.3 |

### 8.2 Glossary

- **End-to-End Encryption:** Encryption where only sender and receiver can decrypt messages
- **Firebase:** Google's mobile and web development platform
- **Firestore:** NoSQL cloud database by Google
- **Expo:** Development framework for React Native
- **NativeWind:** Tailwind CSS implementation for React Native
- **Optimistic UI:** UI updates before server confirmation for better UX

### 8.3 References

1. React Native Documentation: https://reactnative.dev/
2. Expo Documentation: https://docs.expo.dev/
3. Firebase Documentation: https://firebase.google.com/docs
4. Material Design Guidelines: https://material.io/design
5. GDPR Guidelines: https://gdpr.eu/

### 8.4 Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Dec 26, 2025 | Dev Team | Initial SRS document |

---

**Document Approval**

This Software Requirements Specification has been reviewed and approved by:

- Development Team Lead: _________________
- Project Manager: _________________
- QA Lead: _________________
- Date: December 26, 2025

---

**End of Document**
