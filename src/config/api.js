export const API_BASE_URLS = {
  URL_DETECTOR: "https://phishing-detector.skysoft-erb.com",
  AUTH: "https://authtest.skysoft-erb.com",
  CHATBOT: "https://chatbot.skysoft-erb.com/api/chat",
  SPAM_DETECTOR: "https://spam-detector.skysoft-erb.com",
  PASSWORD_CHECKER: "https://password-checker.skysoft-erb.com",
  FACE_DETECTOR: "https://face-detector.skysoft-erb.com",
};

export const API_ENDPOINTS = {
  // URL Detector (phishing detector v2): POST { url } -> { verdict: "safe" | "suspicious" | "phishing", score, ... }
  URL_CHECK: `${API_BASE_URLS.URL_DETECTOR}/check`,

  // Authentication
  AUTH_LOGIN: `${API_BASE_URLS.AUTH}/api/auth/login`,
  AUTH_REGISTER: `${API_BASE_URLS.AUTH}/api/auth/register`,

  // Network Analyzer
  NETWORK_ANALYSER: "https://network-analyser.skysoft-erb.com/predict/",

  // Spam Detector
  SPAM_SCAN: `${API_BASE_URLS.SPAM_DETECTOR}/scan`,

  // Chatbot
  CHATBOT_ANSWER: "https://chatbot.skysoft-erb.com/api/chat",

  // Password Checker
  PASSWORD_CHECK: `${API_BASE_URLS.PASSWORD_CHECKER}/predict`,

  // Face Detector (real / fake faces)
  FACE_PREDICT: `${API_BASE_URLS.FACE_DETECTOR}/predict`,
};