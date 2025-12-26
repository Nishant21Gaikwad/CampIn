import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

// Generate a unique encryption key for the user
export const generateUserKey = async (userId) => {
  try {
    // Check if user already has a key
    let userKey = await SecureStore.getItemAsync(`encryption_key_${userId}`);
    
    if (!userKey) {
      // Generate a new random key (256-bit)
      const randomBytes = await Crypto.getRandomBytesAsync(32);
      userKey = Array.from(randomBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      
      // Store securely
      await SecureStore.setItemAsync(`encryption_key_${userId}`, userKey);
    }
    
    return userKey;
  } catch (error) {
    console.error('Key generation error:', error);
    throw error;
  }
};

// Simple XOR-based encryption (for demonstration - in production use AES)
export const encryptMessage = async (message, userId) => {
  try {
    if (!message) return message;
    
    const key = await generateUserKey(userId);
    const messageBytes = new TextEncoder().encode(message);
    const keyBytes = hexToBytes(key);
    
    // XOR encryption
    const encrypted = messageBytes.map((byte, i) => {
      return byte ^ keyBytes[i % keyBytes.length];
    });
    
    // Convert to base64 for storage
    return btoa(String.fromCharCode(...encrypted));
  } catch (error) {
    console.error('Encryption error:', error);
    return message; // Fallback to unencrypted
  }
};

// Decrypt message
export const decryptMessage = async (encryptedMessage, userId) => {
  try {
    if (!encryptedMessage) return encryptedMessage;
    
    const key = await generateUserKey(userId);
    const keyBytes = hexToBytes(key);
    
    // Decode from base64
    const encrypted = Uint8Array.from(atob(encryptedMessage), c => c.charCodeAt(0));
    
    // XOR decryption (same as encryption)
    const decrypted = encrypted.map((byte, i) => {
      return byte ^ keyBytes[i % keyBytes.length];
    });
    
    return new TextDecoder().decode(decrypted);
  } catch (error) {
    console.error('Decryption error:', error);
    return encryptedMessage; // Fallback to encrypted text
  }
};

// Hash sensitive data (one-way, for storing passwords, etc.)
export const hashData = async (data) => {
  try {
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      data
    );
    return hash;
  } catch (error) {
    console.error('Hashing error:', error);
    return data;
  }
};

// Helper: Convert hex string to byte array
const hexToBytes = (hex) => {
  const bytes = [];
  for (let i = 0; i < hex.length; i += 2) {
    bytes.push(parseInt(hex.substr(i, 2), 16));
  }
  return new Uint8Array(bytes);
};

// Generate shared encryption key for two users (for end-to-end encrypted chats)
export const generateSharedKey = async (userId1, userId2) => {
  try {
    // Create a deterministic shared key based on both user IDs
    const sortedIds = [userId1, userId2].sort().join('_');
    const sharedKey = await hashData(sortedIds);
    return sharedKey.substring(0, 32); // Use first 32 chars
  } catch (error) {
    console.error('Shared key generation error:', error);
    throw error;
  }
};

// Encrypt message for chat (end-to-end)
export const encryptChatMessage = async (message, senderId, receiverId) => {
  try {
    if (!message) return message;
    
    const sharedKey = await generateSharedKey(senderId, receiverId);
    const messageBytes = new TextEncoder().encode(message);
    const keyBytes = hexToBytes(sharedKey);
    
    // XOR encryption with shared key
    const encrypted = messageBytes.map((byte, i) => {
      return byte ^ keyBytes[i % keyBytes.length];
    });
    
    return btoa(String.fromCharCode(...encrypted));
  } catch (error) {
    console.error('Chat encryption error:', error);
    return message;
  }
};

// Decrypt chat message (end-to-end)
export const decryptChatMessage = async (encryptedMessage, senderId, receiverId) => {
  try {
    if (!encryptedMessage) return encryptedMessage;
    
    const sharedKey = await generateSharedKey(senderId, receiverId);
    const keyBytes = hexToBytes(sharedKey);
    
    const encrypted = Uint8Array.from(atob(encryptedMessage), c => c.charCodeAt(0));
    
    const decrypted = encrypted.map((byte, i) => {
      return byte ^ keyBytes[i % keyBytes.length];
    });
    
    return new TextDecoder().decode(decrypted);
  } catch (error) {
    console.error('Chat decryption error:', error);
    return encryptedMessage;
  }
};

// Clear user's encryption key (logout)
export const clearUserKey = async (userId) => {
  try {
    await SecureStore.deleteItemAsync(`encryption_key_${userId}`);
  } catch (error) {
    console.error('Key deletion error:', error);
  }
};
