import PaymentMethod from "../../models/paymentMethod.model.js";

export const saveCardPaymentRequest = async (data, session) => {

    let existingCards = await PaymentMethod.find({ userId: data.userId });
    if (existingCards && existingCards.length >= 3) {
        throw new Error("Maximum 3 cards are allowed");
    }
    let existingCard = existingCards.find(card => {
        let decryptedCard = card.decryptCardDetails();
        if (decryptedCard.accountNumber === data.accountNumber) {
            return true;
        }
    })
    if (existingCard) {
        throw new Error("Card already exists");
    }
    const paymentMethod = new PaymentMethod(data);
    if (session) await paymentMethod.save({ session });
    else await paymentMethod.save();
    return paymentMethod;
};

export const getPaymentMethodsByUserIdFromDB = async (userId) => {
    const paymentMethod = await PaymentMethod.find({ userId }).select("accountNumber ibanNumber swiftCode createdAt ").sort({ createdAt: -1 });
    return paymentMethod;
}