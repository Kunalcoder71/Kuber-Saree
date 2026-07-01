import { ContactMessage } from "../models/contactMessage.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getPagination } from "../utils/helpers.js";
import { sendEmail } from "../utils/sendEmail.js";

export const createContactMessage = async (data) => {
  const message = await ContactMessage.create(data);

  // Notify shop owner
  await sendEmail({
    to: process.env.SMTP_USER,
    subject: `New contact message from ${data.name}`,
    html: `<p><b>Name:</b> ${data.name}</p><p><b>Phone:</b> ${data.phone}</p><p><b>Message:</b> ${data.message}</p>`,
  });

  return message;
};

export const getAllContactMessages = async ({ page, limit, status }) => {
  const { pageNum, limitNum, skip } = getPagination(page, limit);
  const filter = {};
  if (status) filter.status = status;

  const [messages, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    ContactMessage.countDocuments(filter),
  ]);

  return { messages, total, page: pageNum, pages: Math.ceil(total / limitNum) || 1 };
};

export const updateContactMessageStatus = async (id, status) => {
  const message = await ContactMessage.findByIdAndUpdate(id, { status }, { new: true });
  if (!message) throw new ApiError(404, "Message not found");
  return message;
};

export const deleteContactMessage = async (id) => {
  const message = await ContactMessage.findByIdAndDelete(id);
  if (!message) throw new ApiError(404, "Message not found");
};
