import axios from "axios";
import { API_ENDPOINTS } from "../config/api";

export const getChatbotAnswer = async (question) => {
  try {
    const response = await axios.post(
      API_ENDPOINTS.CHATBOT_ANSWER,
      {
        message: question,
      }
    );

    return response;
  } catch (error) {
    console.error("Chatbot API Error:", error);
    throw error;
  }
};