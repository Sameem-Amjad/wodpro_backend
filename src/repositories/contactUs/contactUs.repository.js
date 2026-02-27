import ContactUs from "../../models/contactUs.model.js";

export const saveContactUs = (data) => {
  return ContactUs.create(data);
};
