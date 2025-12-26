# CampIn - Campus Social Networking App 🎓

[![React Native](https://img.shields.io/badge/React%20Native-0.81.5-blue.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-54.0.30-black.svg)](https://expo.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-12.7.0-orange.svg)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

> A modern, secure, and feature-rich social networking platform designed specifically for campus communities. Built with React Native, Expo, and Firebase.

## 📱 About The Project

CampIn is a mobile-first social networking application that connects students, faculty, and staff within campus communities. It provides a secure platform for communication, networking, and staying informed about campus activities.

### Key Features

✨ **Core Features:**
- 🔐 **Secure Authentication** - Email/password with Firebase Auth
- 💬 **Encrypted Messaging** - End-to-end encrypted one-on-one chat
- 📰 **Social Feed** - Share posts, photos, like & comment
- 👥 **Network Discovery** - Connect with campus community
- 🎯 **Clubs & Groups** - Join and manage campus organizations
- 📢 **Announcements** - Stay updated with campus news
- 🔒 **Privacy Controls** - Manage data security preferences

### Screenshots

| Home Feed | Messages | Profile |
|-----------|----------|---------|
| ![Home](screenshots/home.png) | ![Messages](screenshots/messages.png) | ![Profile](screenshots/profile.png) |

## 🏗️ Built With

### Frontend
- **[React Native](https://reactnative.dev/)** - v0.81.5 - Mobile framework
- **[Expo](https://expo.dev/)** - v54.0.30 - Development platform
- **[Expo Router](https://docs.expo.dev/router/introduction/)** - v6.0.21 - File-based routing
- **[NativeWind](https://www.nativewind.dev/)** - v2.0.11 - Tailwind CSS for React Native

### Backend & Services
- **[Firebase](https://firebase.google.com/)** - v12.7.0
  - Authentication - User management
  - Cloud Firestore - Real-time database
  - Cloud Storage - File storage
  - Cloud Messaging - Push notifications
- **[expo-crypto](https://docs.expo.dev/versions/latest/sdk/crypto/)** - Message encryption
- **[expo-secure-store](https://docs.expo.dev/versions/latest/sdk/securestore/)** - Secure key storage

### UI & Icons
- **[@expo/vector-icons](https://icons.expo.fyi/)** - Icon library (Ionicons)
- **[expo-linear-gradient](https://docs.expo.dev/versions/latest/sdk/linear-gradient/)** - Gradient components

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** - Comes with Node.js
- **Expo CLI** - Install globally: `npm install -g expo-cli`
- **EAS CLI** - For building: `npm install -g eas-cli`
- **Android Studio** (for Android emulator) or **Xcode** (for iOS simulator)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/CampIn.git
   cd CampIn
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
   - Enable Authentication (Email/Password)
   - Create a Firestore database
   - Enable Firebase Storage
   - Copy your Firebase config

4. **Configure Environment Variables**
   
   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your Firebase credentials:
   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key_here
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```
   
   **⚠️ IMPORTANT:** Never commit `.env` to version control!

5. **Apply Firestore Security Rules**
   
   Copy rules from `FIRESTORE_SECURITY_RULES.md` to Firebase Console:
   - Go to Firestore Database → Rules
   - Paste the rules
   - Click Publish

6. **Start the development server**
   ```bash
   npm start
   # or
   expo start
   ```

7. **Run on device/emulator**
   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Scan QR code with Expo Go app on your phone

## 📁 Project Structure

```
CampIn/
├── app/                          # Application screens
│   ├── (tabs)/                   # Bottom tab navigation
│   │   ├── home.js              # Main feed
│   │   ├── create.js            # Create post
│   │   ├── messages.js          # Chat list
│   │   ├── network.js           # User discovery
│   │   └── profile.js           # User profile
│   ├── chat.js                  # Chat screen
│   ├── view-profile.js          # View user profile
│   ├── edit-profile.js          # Edit profile
│   ├── privacy-settings.js      # Privacy controls
│   ├── login.js                 # Login screen
│   └── register.js              # Registration
├── config/
│   └── firebase.js              # Firebase configuration
├── utils/
│   └── encryption.js            # Encryption utilities
├── assets/                       # Images, icons, fonts
├── app.json                     # Expo configuration
├── eas.json                     # EAS Build configuration
├── package.json                 # Dependencies
└── README.md                    # This file
```

## 🔐 Security Features

### End-to-End Encryption
- Messages encrypted before sending to database
- XOR cipher with shared key generation
- Keys stored securely using expo-secure-store
- Encryption indicator (🔒) on encrypted messages

### Firebase Security
- Firestore Security Rules enforce data access
- Firebase App Check protection (recommended)
- User authentication required for all operations
- Role-based access control (user/admin)

### Privacy Controls
- End-to-end encryption toggle
- Secure key management
- Privacy settings per user

## 📱 Building the App

### Development Build
```bash
eas build --profile development --platform android
```

### Preview Build (APK)
```bash
eas build --profile preview --platform android
```

### Production Build
```bash
eas build --profile production --platform android
```

## 🧪 Testing

### Manual Testing
The app has been rigorously tested for:
- ✅ Functional testing (all features working)
- ✅ Performance testing (optimized rendering)
- ✅ Security testing (encryption, access control)
- ✅ Usability testing (intuitive UI/UX)

See `TEST_REPORT.md` for comprehensive test results.

### Test User Accounts
For demo purposes, you can create test accounts or use:
- Email: `test@university.edu`
- Password: `test123` (min 6 characters)

## 📚 Documentation

- **[Software Requirements Specification](SOFTWARE_REQUIREMENTS_SPECIFICATION.md)** - Complete technical requirements
- **[Functional Specification Document](FUNCTIONAL_SPECIFICATION_DOCUMENT.md)** - Detailed feature specifications
- **[Test Report](TEST_REPORT.md)** - Comprehensive testing results
- **[Firestore Security Rules](FIRESTORE_SECURITY_RULES.md)** - Database security configuration

## 🎯 Roadmap

- [x] User authentication
- [x] Real-time messaging with encryption
- [x] Social feed with posts/likes/comments
- [x] User profiles and connections
- [x] Privacy settings
- [ ] Push notifications
- [ ] Group chats
- [ ] Video/audio calls
- [ ] Event management
- [ ] Advanced search and filters
- [ ] Analytics dashboard (admin)

## 🤝 Contributing

This project was developed for a hackathon. If you'd like to contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **Developer** - [Nishant Gaikwad](https://github.com/Nishant21Gaikwad)

## 🙏 Acknowledgments

- [Expo Team](https://expo.dev/) - Amazing development platform
- [Firebase](https://firebase.google.com/) - Backend infrastructure
- [React Native Community](https://reactnative.dev/) - Excellent documentation
- [NativeWind](https://www.nativewind.dev/) - Tailwind for React Native
- Campus community for feedback and testing

## 📧 Contact

**Project Link:** [https://github.com/Nishant21Gaikwad/CampIn](https://github.com/Nishant21Gaikwad/CampIn)

**Expo Build:** [Download APK](https://expo.dev/accounts/nishantgaikwad/projects/CampIn/builds/dce34099-1781-42e4-a2d5-00d37b87fb2c)

**Developer:** [Nishant Gaikwad](https://github.com/Nishant21Gaikwad)

---

**⭐ If you found this project helpful, please give it a star!**

## 📱 Download

### Android APK
[Download Latest APK](https://expo.dev/accounts/nishantgaikwad/projects/CampIn/builds/dce34099-1781-42e4-a2d5-00d37b87fb2c)

### GitHub Repository
[View Source Code](https://github.com/Nishant21Gaikwad/CampIn)

---

Made with ❤️ for campus communities
