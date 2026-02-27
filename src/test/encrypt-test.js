import { encrypt } from "../utils/crypto/crypto.js";


let payload = {
    amount: 0,
    // paymentMethodId: "68c2b64316314f70a1a04982", // Example ObjectId
    accountNumber: "4111111131111111",
    ibanNumber: "DE89370400440532013000",
    swiftCode: "4111111111111111",
    accountHolderName: "John Doe"
};
payload = encrypt(JSON.stringify(payload));

