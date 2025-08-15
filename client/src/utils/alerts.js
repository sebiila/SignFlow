import React from "react";

// Alert utility functions for consistent alert management

export const showAlert = (message, type = "info", duration = 5000) => {
  // Create a custom event to show alerts
  const event = new CustomEvent("showAlert", {
    detail: {
      message,
      type,
      duration,
    },
  });

  window.dispatchEvent(event);
};

export const showSuccessAlert = (message, duration = 5000) => {
  showAlert(message, "success", duration);
};

export const showErrorAlert = (message, duration = 5000) => {
  showAlert(message, "error", duration);
};

export const showWarningAlert = (message, duration = 5000) => {
  showAlert(message, "warning", duration);
};

export const showInfoAlert = (message, duration = 5000) => {
  showAlert(message, "info", duration);
};

// Hook for managing alerts in components
export const useAlert = () => {
  const [alert, setAlert] = React.useState({
    show: false,
    message: "",
    type: "info",
  });

  const showAlert = (message, type = "info") => {
    setAlert({ show: true, message, type });
  };

  const hideAlert = () => {
    setAlert({ show: false, message: "", type: "info" });
  };

  const showSuccess = (message) => showAlert(message, "success");
  const showError = (message) => showAlert(message, "error");
  const showWarning = (message) => showAlert(message, "warning");
  const showInfo = (message) => showAlert(message, "info");

  return {
    alert,
    showAlert,
    hideAlert,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
};
