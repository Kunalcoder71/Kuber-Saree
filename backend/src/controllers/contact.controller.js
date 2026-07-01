import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as contactService from "../services/contact.service.js";

export const createContactMessageController = asyncHandler(async (req, res) => {
  const message = await contactService.createContactMessage(req.body);
  return res.status(201).json(new ApiResponse(201, message, "Message sent successfully. We'll get back to you soon!"));
});

// ---------- Admin ----------

export const getAllContactMessagesController = asyncHandler(async (req, res) => {
  const result = await contactService.getAllContactMessages(req.query);
  return res.status(200).json(new ApiResponse(200, result, "Messages fetched"));
});

export const updateContactMessageStatusController = asyncHandler(async (req, res) => {
  const message = await contactService.updateContactMessageStatus(req.params.id, req.body.status);
  return res.status(200).json(new ApiResponse(200, message, "Message status updated"));
});

export const deleteContactMessageController = asyncHandler(async (req, res) => {
  await contactService.deleteContactMessage(req.params.id);
  return res.status(200).json(new ApiResponse(200, null, "Message deleted"));
});
