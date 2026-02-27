import Payment from "../../models/payment.model.js";

export const savePaymentDetailsInDB = async (paymentDetails) => {
  let session = paymentDetails.session || null;
  if (session) {
    const payment = new Payment(paymentDetails);
    await payment.save({ session });
    return payment;
  }
  const payment = new Payment(paymentDetails);
  await payment.save();
  return payment;
};
