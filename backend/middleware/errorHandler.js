import multer from "multer";

export const globalErrorHandler = (err, req, res, next) => {
  //1. σφάλαματ που προέρχονται από το multer
  if (err instanceof multer.MulterError) {
    switch (err.code) {
      case "LIMIT_FILE_SIZE":
        return res.status(413).json({
          success: false,
          message: "Το αρχείο υπερβαίνει το επιτρεπόμενο μέγεθος των 10MB",
        });
      case "INVALID_FILE_TYPE":
        return res.status(400).json({
          success: false,
          message: "Μη αποδεχτός τύπος αρχείου",
        });
      case "LIMIT_FILE_COUNT":
        return res.status(400).json({
          success: false,
          message: "Υπέρβαση του επιτρεπόμενου ορίου αρχείων",
        });
      default:
        return res.status(400).json({
          success: false,
          message: "Σφάλμα κατά το ανέβασμα του αρχείου",
        });
    }
  }

  //2. Custom errors
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
    });
  }

  //3. Άγνωστα errors
  console.error(err);

  return res.status(500).json({
    success: false,
    message: "Εσωτερικό σφάλμα διακομιστή",
  });
};
