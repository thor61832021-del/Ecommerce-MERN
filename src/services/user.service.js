// src/services/user.service.js
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";

export const addAddressService = async (userId, addressData) => {
  const { fullName, phone, street, city, postalCode, country, isDefault } = addressData;
  if (!fullName || !phone || !street || !city || !postalCode) {
    throw new ApiError(400, "fullName, phone, street, city, and postalCode are required");
  }

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const makeDefault = user.addresses.length === 0 || Boolean(isDefault);
  if (makeDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  user.addresses.push({
    fullName,
    phone,
    street,
    city,
    postalCode,
    country: country || "Pakistan",
    isDefault: makeDefault,
  });

  await user.save();
  return user.addresses;
};

export const deleteAddressService = async (userId, addressId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const addr = user.addresses.id(addressId);
  if (!addr) throw new ApiError(404, "Address not found");

  const wasDefault = addr.isDefault;
  addr.deleteOne();

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  return user.addresses;
};