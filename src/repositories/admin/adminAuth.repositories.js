import Admin from "../../models/admin.model.js";

export const getAdminByEmail = async (email, flag = true) => {
  let admin = null;
  if (flag) {
    admin = await Admin.findOne({
      email,
    });
  } else {
    // Use .findOne without triggering the middleware
    const doc = await Admin.collection.findOne({ email });
    admin = doc && new Admin(doc); // turns it into a Mongoose document
  }
  return admin;
};

export const findAdminById = async (adminId) => {
  const admin = await Admin.findById(adminId);
  return admin;
};

export const createAdmin = async (adminData) => {
  const newAdmin = new Admin({
    ...adminData,
  });
  await newAdmin.save();
  return newAdmin;
};

export const getAllAdminsFromDB = async () => {
  const admins = await Admin.find({ role: "admin" });
  return admins.map((admin) => admin.getPublicData());
};

export const deleteAdminById = async (adminId) => {
  const admin = await Admin.findByIdAndUpdate(
    adminId,
    { deleted: true, deletedAt: new Date() },
    { new: true }
  );
  return admin;
};
