import CryptoJS from 'crypto-js';
import ENV from '../../constants/ENV.js';

export const encrypt = (text) => {
    const secretKey = ENV.BankEncryption.Key;
    const ivString = ENV.BankEncryption.Iv;
    // const secretKey = "***REMOVED***";
    // const ivString = "b6d406gd63894839";

    const key = CryptoJS.enc.Utf8.parse(secretKey);
    const iv = CryptoJS.enc.Utf8.parse(ivString);

    const encrypted = CryptoJS.AES.encrypt(text, key, { iv: iv });
    return encrypted.toString();  // <-- return full base64 string
};

export const decrypt = (ciphertext) => {
    const secretKey = ENV.BankEncryption.Key;
    const ivString = ENV.BankEncryption.Iv;
    const key = CryptoJS.enc.Utf8.parse(secretKey);
    const iv = CryptoJS.enc.Utf8.parse(ivString);

    const decrypted = CryptoJS.AES.decrypt(ciphertext, key, { iv: iv });
    return decrypted.toString(CryptoJS.enc.Utf8);
};